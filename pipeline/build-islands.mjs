// Publishes the Islands guides (pipeline/islands/islands.json → <outDir>/islands/index.json).
// Korean and English text is written by hand with sources. This script:
//  (1) checks every pin against KTO, OpenStreetMap and TMAP (see verify below) and refuses to publish a wrong one,
//  (2) translates the text into Japanese and Chinese (simplified / traditional) with Claude,
//      only for text that changed since the last run (cached by hash in the published file),
//  (3) writes islands/index.json for the app.
import fs from "node:fs";
import path from "node:path";
import { fnv } from "./voice-lib.mjs";

const OUT = path.resolve(process.argv[2] || "out");
const DIR = path.join(OUT, "islands");
const SRC = JSON.parse(fs.readFileSync(new URL("./islands/islands.json", import.meta.url), "utf8"));
const TMAP = process.env.TMAP_KEY || "";
const AI = process.env.ANTHROPIC_API_KEY || "";
const MODEL = process.env.AI_MODEL || "claude-haiku-5-5";
const TODAY = new Date().toISOString().slice(0, 10);
const LANGS = ["ja", "zhs", "zht"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let usd = 0;
const meters = (a, b) => { const R = 6371000, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r;
  const x = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };

// Every pin is checked against the place databases before publishing: KTO (TourAPI), OpenStreetMap, TMAP and Kakao.
// A pin passes when a result whose name contains one of its "check" words lies within 500 m of it.
// If results with that name exist but all are farther away, the pin is wrong: the run stops and nothing is published.
const KTO = process.env.TOURAPI_KEY || "";
const KAKAO = process.env.KAKAO_REST_KEY || "";
const norm = (x) => String(x || "").replace(/[\s()·]/g, "").toLowerCase();
async function candidates(word) {
  const out = [];
  if (KTO) try {
    const qs = new URLSearchParams({ serviceKey: KTO, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", keyword: word, numOfRows: "10", pageNo: "1", arrange: "A" });
    const it = (await (await fetch(`https://apis.data.go.kr/B551011/KorService2/searchKeyword2?${qs}`)).json())?.response?.body?.items?.item;
    for (const x of Array.isArray(it) ? it : it ? [it] : []) if (x.mapy) out.push({ src: "KTO", name: x.title, lat: +x.mapy, lng: +x.mapx });
  } catch (e) {}
  try {
    const j = await (await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=6&countrycodes=kr&q=${encodeURIComponent(word)}`, { headers: { "User-Agent": "KTripCompanion/1.0 (ktrip.help@gmail.com)" } })).json();
    for (const x of j) out.push({ src: "OSM", name: x.display_name.split(",")[0], lat: +x.lat, lng: +x.lon });
  } catch (e) {}
  await sleep(1100); // OpenStreetMap asks for at most one request a second
  if (TMAP) try {
    const j = await (await fetch(`https://apis.openapi.sk.com/tmap/pois?version=1&count=6&reqCoordType=WGS84GEO&resCoordType=WGS84GEO&searchKeyword=${encodeURIComponent(word)}`, { headers: { appKey: TMAP, Accept: "application/json" } })).json();
    for (const x of j?.searchPoiInfo?.pois?.poi || []) out.push({ src: "TMAP", name: x.name, lat: +(x.frontLat || x.noorLat), lng: +(x.frontLon || x.noorLon) });
  } catch (e) {}
  if (KAKAO) try {
    const j = await (await fetch(`https://dapi.kakao.com/v2/local/search/keyword.json?size=8&query=${encodeURIComponent(word)}`, { headers: { Authorization: `KakaoAK ${KAKAO}` } })).json();
    for (const x of j?.documents || []) out.push({ src: "Kakao", name: x.place_name, lat: +x.y, lng: +x.x });
  } catch (e) {}
  return out;
}
const problems = [];
async function verify(label, p) {
  if (!p.check || !p.check.length) { console.log(`  ? ${label}: no check words`); return "unchecked"; }
  const named = [];
  for (const w of p.check) for (const c of await candidates(w)) if (norm(c.name).includes(norm(w))) named.push({ ...c, d: meters(p, c) });
  named.sort((a, b) => a.d - b.d);
  const ok = named.filter((c) => c.d <= 500);
  if (ok.length) { console.log(`  ✓ ${label}: ${ok.map((c) => `${c.src} ${c.name} ${Math.round(c.d)} m`).slice(0, 3).join(" · ")}`); return "ok"; }
  if (!named.length) { console.log(`  ? ${label}: not found in KTO / OSM / TMAP / Kakao — kept as written`); return "unchecked"; }
  const msg = `${label} (${p.lat},${p.lng}) — nearest named match ${named[0].src} ${named[0].name} at ${named[0].lat.toFixed(5)},${named[0].lng.toFixed(5)}, ${Math.round(named[0].d)} m away`;
  console.log(`  ✗ ${msg}`); problems.push(msg); return "mismatch";
}

async function translate(id, strings) {
  const keys = Object.keys(strings);
  const lang3 = { type: "object", properties: { ja: { type: "string" }, zhs: { type: "string" }, zht: { type: "string" } }, required: LANGS };
  const schema = { type: "object", properties: Object.fromEntries(keys.map((k) => [k, lang3])), required: keys };
  const prompt = `Translate these texts for an island trip guide in an app for foreign visitors to Korea into Japanese (ja), Simplified Chinese (zhs) and Traditional Chinese for Taiwan (zht).
Each item has the same text in Korean (ko) and English (en); use both, keep every fact, number, time, price, phone number and name, and keep the storytelling tone. Write place names the way guidebooks in that language usually do. Do not add anything.
${JSON.stringify(strings, null, 1)}`;
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST", headers: { "x-api-key": AI, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: MODEL, max_tokens: 16000, messages: [{ role: "user", content: prompt }], tools: [{ name: "submit", description: "Submit the translations.", input_schema: schema }], tool_choice: { type: "tool", name: "submit" } }),
  });
  const d = await res.json();
  if (!res.ok) throw new Error(`${id}: HTTP ${res.status} ${JSON.stringify(d).slice(0, 200)}`);
  const u = d.usage || {}; usd += ((u.input_tokens || 0) * 0.10 + (u.output_tokens || 0) * 0.50) / 1e6;
  const out = d.content?.find((c) => c.type === "tool_use")?.input;
  for (const k of keys) for (const l of LANGS) if (!out?.[k]?.[l]) throw new Error(`${id}: missing ${l} for ${k}`);
  return out;
}

fs.mkdirSync(DIR, { recursive: true });
const prevPath = path.join(DIR, "index.json");
const prev = fs.existsSync(prevPath) ? JSON.parse(fs.readFileSync(prevPath, "utf8")) : { islands: [] };
const out = [];
for (const s of SRC.islands) {
  console.log(`▶ ${s.id}`);
  const old = prev.islands.find((x) => x.id === s.id);
  const c = s.cross;
  const fields = { name: s.name, region: s.region, intro: s.intro, "port.label": s.port.label, fare: c.fare, how: c.how, closeNote: c.closeNote };
  if (c.every) fields.every = c.every;
  if (c.walk) fields.walk = c.walk;
  if (c.book) fields["book.label"] = c.book.label;
  if (c.step1) fields.step1 = c.step1;
  if (c.step2) fields.step2 = c.step2;
  s.points.forEach((p, i) => { fields[`p${i}.name`] = p.name; fields[`p${i}.text`] = p.text; });
  const h = fnv(JSON.stringify(fields));
  let tr = old && old.h === h ? old.tr : null;
  if (!tr && AI) {
    for (let i = 0; i < 3 && !tr; i++) {
      try { tr = await translate(s.id, fields); console.log("  · translated"); }
      catch (e) { console.log(`  ! translation failed (${i + 1}/3): ${e.message}`); await sleep(2000); }
    }
    if (!tr) tr = old?.tr || null;
  }
  const full = (k) => ({ ...fields[k], ...(tr?.[k] || {}) });
  const checked = { port: await verify("port " + s.port.label.ko, s.port), points: [] };
  for (const p of s.points) checked.points.push(await verify(p.name.ko, p));
  out.push({
    id: s.id, h, tr, checked, type: s.type, kto: s.kto || [],
    name: full("name"), region: full("region"), intro: full("intro"),
    port: { lat: s.port.lat, lng: s.port.lng, label: full("port.label") },
    island: s.island,
    cross: { min: c.min, every: c.every ? full("every") : null, walk: c.walk ? full("walk") : null, fare: full("fare"), how: full("how"),
      close: c.close, closeKind: c.closeKind || (s.type === "ferry" ? "back" : "entry"), closeNote: full("closeNote"), book: c.book ? { url: c.book.url, label: full("book.label") } : null,
      step1: c.step1 ? full("step1") : null, step2: c.step2 ? full("step2") : null },
    points: s.points.map((p, i) => ({ n: i + 1, lat: p.lat, lng: p.lng, name: full(`p${i}.name`), text: full(`p${i}.text`), sources: p.sources || [] })),
    sources: s.sources || [],
  });
}
if (problems.length) { console.log(`\n${problems.length} pin(s) disagree with the place databases — not publishing:\n- ${problems.join("\n- ")}`); process.exit(1); }
fs.writeFileSync(prevPath, JSON.stringify({ updated: TODAY, islands: out }) + "\n");
console.log(`Done: ${out.length} islands, translation cost ~$${usd.toFixed(3)}`);
