import { alive } from "../lib/alive.mjs";
import { vote, votes } from "../lib/votes.mjs";
import { getStore } from "@netlify/blobs";
// Trip Companion server relay.
// Keeps API keys on Netlify (environment variables) so visitors never need one.
//   GET  /api/config                    → which keys are configured (+ the public NAVER client id)
//   GET  /api/tour/<service>/<op>?...   → apis.data.go.kr/B551011/<service>/<op> with serviceKey added
//   POST /api/tmap/<path>               → apis.openapi.sk.com/<path> with appKey header added
//   GET  /api/place?name=&lat=&lng=     → where Kakao Map puts this sight (KTO often pins the street address), or {}
//   GET  /api/alive?q=[[name,lat,lng],…] → per restaurant "ok" | "gone" (Kakao no longer lists it there) | "unknown"
//   POST /api/vote {id,v,r,vid,at,p}     → 👍/👎 for a restaurant or stay, only near it (netlify/lib/votes.mjs)
//   GET  /api/votes?ids=a,b,…            → counts for places with ≥ 5 votes, and places visitors marked closed
const TOUR_SERVICES = new Set(["EngService2", "KorService2", "JpnService2", "ChsService2", "ChtService2", "Odii"]);
const TMAP_PATHS = [/^\/transit\/routes\/?$/, /^\/tmap\/routes\/pedestrian\/?$/];

const env = (k) => (globalThis.Netlify?.env?.get?.(k) ?? process.env[k] ?? "").replace(/[^\x21-\x7E]/g, "");
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

export default async (req) => {
  const url = new URL(req.url);
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== url.host) return json({ error: "forbidden origin" }, 403);

  const path = url.pathname.replace(/^\/api\/?/, "");

  if (path === "config") {
    return json({ ok: true, tour: !!env("TOURAPI_KEY"), tmap: !!env("TMAP_KEY"), kakao: !!env("KAKAO_REST_KEY"), naver: env("NAVER_CLIENT_ID") });
  }

  if (path.startsWith("tour/")) {
    if (req.method !== "GET") return json({ error: "method" }, 405);
    const [, service, op] = path.split("/");
    if (!TOUR_SERVICES.has(service) || !/^[A-Za-z0-9]+$/.test(op || "")) return json({ error: "not allowed" }, 404);
    const qs = new URLSearchParams(url.search);
    const clientKey = (qs.get("serviceKey") || "").replace(/[^\x21-\x7E]/g, "");
    qs.delete("serviceKey");
    const key = env("TOURAPI_KEY") || clientKey;
    if (!key) return json({ error: "TourAPI key is not configured" }, 500);
    const enc = key.includes("%") ? key : encodeURIComponent(key);
    const r = await fetch(`https://apis.data.go.kr/B551011/${service}/${op}?serviceKey=${enc}&${qs}`);
    return new Response(await r.text(), {
      status: r.status,
      headers: { "content-type": r.headers.get("content-type") || "application/json", "cache-control": r.ok ? "public, max-age=300" : "no-store" },
    });
  }

  if (path.startsWith("tmap/")) {
    if (req.method !== "POST") return json({ error: "method" }, 405);
    const sub = "/" + path.slice(5);
    if (!TMAP_PATHS.some((re) => re.test(sub))) return json({ error: "not allowed" }, 404);
    const key = env("TMAP_KEY") || (req.headers.get("appKey") || "").replace(/[^\x21-\x7E]/g, "");
    if (!key) return json({ error: { message: "TMAP key is not configured" } }, 500);
    const r = await fetch("https://apis.openapi.sk.com" + sub + url.search, {
      method: "POST",
      headers: { appKey: key, "Content-Type": "application/json", Accept: "application/json" },
      body: await req.text(),
    });
    return new Response(await r.text(), { status: r.status, headers: { "content-type": r.headers.get("content-type") || "application/json", "cache-control": "no-store" } });
  }

  if (path === "place") return place(url);
  if (path === "alive") return aliveMany(url);
  if (path === "vote" || path === "votes") {
    let store;
    try { const st = getStore({ name: "votes", consistency: "strong" }); store = { get: (k) => st.get(k, { type: "json" }), set: (k, v) => st.setJSON(k, v) }; }
    catch (e) { return json({ error: "store unavailable" }, 503); }
    try {
      if (path === "vote") {
        if (req.method !== "POST") return json({ error: "method" }, 405);
        const raw = await req.text(); if (raw.length > 600) return json({ error: "too large" }, 413);
        let b = null; try { b = JSON.parse(raw); } catch (e) {}
        const r = await vote(store, b); return json(r, r.status || 200);
      }
      return new Response(JSON.stringify({ v: await votes(store, url.searchParams.get("ids")) }),
        { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=120" } });
    } catch (e) { return json({ error: "store error" }, 503); }
  }

  return json({ error: "not found" }, 404);
};

// Restaurants KTO still lists but Kakao Map no longer does (closed): see netlify/lib/alive.mjs
async function aliveMany(url) {
  const head = { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=86400" };
  let q = [];
  try { q = JSON.parse(url.searchParams.get("q") || "[]"); } catch (e) {}
  if (!env("KAKAO_REST_KEY") || !Array.isArray(q)) return new Response(JSON.stringify({ r: [] }), { headers: head });
  q = q.slice(0, 15).filter((x) => Array.isArray(x) && x[0] && +x[1] > 32 && +x[1] < 39 && +x[2] > 124 && +x[2] < 132);
  const r = await Promise.all(q.map(([n, lat, lng]) => alive(String(n).slice(0, 60), { lat: +lat, lng: +lng }, env("KAKAO_REST_KEY")).then((x) => x.s)));
  // an answer with "unknown" (Kakao not reached) is kept only 5 minutes, so it is asked again soon
  if (r.includes("unknown")) head["cache-control"] = "public, max-age=300";
  return new Response(JSON.stringify({ r }), { headers: head });
}

// Representative point of a sight. Palaces get their main gate (where visitors enter and routes should end);
// other sights get Kakao's point when Kakao has a sight with the same name within 3 km of KTO's point.
const MAIN_GATE = { 화성행궁: "신풍루", 경복궁: "광화문", 창덕궁: "돈화문", 창경궁: "홍화문", 덕수궁: "대한문", 경희궁: "흥화문", 종묘: "종묘 외대문" };
const NOT_SIGHT = /^(음식점|카페|숙박|교통,수송 > 교통시설 > 주차장|가정,생활|부동산|금융|의료|서비스,산업 > 관리,운영 > 매표소)/;
const norm = (x) => String(x || "").replace(/[\s·()\[\]]/g, "").toLowerCase();
const dist = (a, b) => { const R = 6371000, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r;
  const x = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
async function kakao(q, at) {
  const r = await fetch(`https://dapi.kakao.com/v2/local/search/keyword.json?size=10&sort=accuracy&x=${at.lng}&y=${at.lat}&radius=5000&query=${encodeURIComponent(q)}`,
    { headers: { Authorization: `KakaoAK ${env("KAKAO_REST_KEY")}` }, signal: AbortSignal.timeout(5000) });
  if (!r.ok) return [];
  return ((await r.json()).documents || []).map((d) => ({ name: d.place_name, cat: d.category_name || "", lat: +d.y, lng: +d.x }));
}
async function place(url) {
  const cache = { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=86400" };
  const ok = (o) => new Response(JSON.stringify(o), { headers: cache });
  if (!env("KAKAO_REST_KEY")) return ok({});
  const name = String(url.searchParams.get("name") || "").slice(0, 60).trim();
  const at = { lat: +url.searchParams.get("lat"), lng: +url.searchParams.get("lng") };
  if (!name || !(at.lat > 32 && at.lat < 39 && at.lng > 124 && at.lng < 132)) return ok({});
  try {
    // 1) palaces: the main gate
    const words = name.split(/\s+/), core = words[words.length - 1];
    const gate = MAIN_GATE[norm(name)] || MAIN_GATE[core];
    if (gate) {
      for (const d of await kakao((MAIN_GATE[core] ? core : name) + " " + gate, at)) {
        if (norm(d.name).includes(norm(gate).replace(/^종묘/, "")) && dist(at, d) < 3000) return ok({ lat: d.lat, lng: d.lng, name: d.name, kind: "gate", off: Math.round(dist(at, d)) });
      }
    }
    // 2) a sight with the same name (or the name without its city prefix)
    const keys = new Set([norm(name), norm(core)].filter((k) => k.length >= 2));
    let best = null;
    for (const d of await kakao(name, at)) {
      if (NOT_SIGHT.test(d.cat)) continue;
      const n = norm(d.name);
      if (!(keys.has(n) || [...keys].some((k) => n === k || (k.length >= 3 && n.endsWith(k) && n.length - k.length <= 3)))) continue;
      const m = dist(at, d);
      if (m < 3000 && (!best || m < best.off)) best = { lat: d.lat, lng: d.lng, name: d.name, kind: "kakao", off: Math.round(m) };
    }
    return ok(best && best.off > 80 ? best : {});
  } catch (e) { return ok({}); }
}

export const config = { path: "/api/*" };
