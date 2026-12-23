// Check "Choose a place": for every place in the app's list (AREAS) and the popular list, run the app's own featureMatch
// on live KTO data (same search the app makes: 30 nearest within 3 km, Korean and English; English "All" also merged with
// the Korean restaurant/lodging lists like the app) and report what the visitor would see as "the chosen place".
import fs from "node:fs";
const KEY = process.env.TOURAPI_KEY;
const html = fs.readFileSync("index.html", "utf8");
const src = html.slice(html.indexOf("/* FEATURE-MATCH-START"), html.indexOf("/* FEATURE-MATCH-END"));
const featureMatch = new Function(src + "\nreturn featureMatch;")();
// 12/23: places pinned to a KTO entry per language in the app (KTO_PIN) count as matched
const pinSrc = html.slice(html.indexOf("const KTO_PIN="), html.indexOf("};", html.indexOf("const KTO_PIN=")) + 2);
const KTO_PIN = new Function(pinSrc.replace(/\/\/[^\n]*/g, "") + "\nreturn KTO_PIN;")();
const areas = [...html.matchAll(/\{g:"([a-z]+)",id:"([^"]+)",([^}]*?)lat:([\d.]+),lng:([\d.]+)\}/g)].map((m) => {
  const o = { g: m[1], id: m[2], lat: +m[4], lng: +m[5] };
  for (const f of m[3].matchAll(/(\w+):"([^"]*)"/g)) o[f[1]] = f[2];
  return o;
});
let popular = [];
try { popular = (await (await fetch("https://raw.githubusercontent.com/jay70park-cyber/trip-companion/data/popular/index.json")).json()).items.map((p) => ({ ...p, g: "popular" })); } catch (e) {}
const norm = (x) => String(x || "").toLowerCase().replace(/[\s·・.,'’()（）\-]/g, "");
const keysFor = (a, lang) => { const k = [a[lang], a.en, a.ko, a.name].filter(Boolean).map((n) => norm(String(n).split(/[,，(（]/)[0])).filter((x) => x.length >= 2);
  if (a.ko) { const w = String(a.ko).split(/[,，(（]/)[0].trim().split(/\s+/).pop(); if (w && w.length >= 3) k.push(norm(w)); } return k; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function list(svc, a, extra = {}) {
  const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", numOfRows: "30", pageNo: "1", arrange: "E", mapX: String(a.lng), mapY: String(a.lat), radius: "3000", ...extra });
  for (let i = 0; i < 6; i++) {
    try { const b = (await (await fetch(`https://apis.data.go.kr/B551011/${svc}/locationBasedList2?${qs}`, { signal: AbortSignal.timeout(20000) })).json())?.response?.body;
      const it = b?.items?.item || []; return Array.isArray(it) ? it : [it]; } catch (e) { await sleep(2000 * (i + 1)); }
  }
  return null;
}
const out = [], tiers = ["exact", "name+", "contains"], info = [];
async function api(svc, op, p) {
  const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", numOfRows: "10", pageNo: "1", ...p });
  for (let i = 0; i < 5; i++) { try { const b = (await (await fetch(`https://apis.data.go.kr/B551011/${svc}/${op}?${qs}`, { signal: AbortSignal.timeout(20000) })).json())?.response?.body; const it = b?.items?.item || []; return Array.isArray(it) ? it : [it]; } catch (e) { await sleep(2000 * (i + 1)); } }
  return null;
}
async function detail(svc, id) { const r = await api(svc, "detailCommon2", { contentId: String(id) }); return r && r[0]; }
for (const a of [...areas, ...popular]) {
  for (const lang of ["ko", "en"]) {
    let items = await list(lang === "ko" ? "KorService2" : "EngService2", a);
    if (!items) { out.push(`${a.g}\t${a.id}\t${lang}\tERROR`); continue; }
    if (lang === "en") {   // the app's foreign "All": Korean restaurants + stays merged, nearest 30
      const f = (await list("KorService2", a, { contentTypeId: "39" })) || [], s = (await list("KorService2", a, { contentTypeId: "32" })) || [];
      items = items.filter((x) => !["82", "80"].includes(String(x.contenttypeid))).concat(f, s).sort((x, y) => (+x.dist || 0) - (+y.dist || 0)).slice(0, 30);
    }
    const keys = keysFor(a, lang);
    const pin = (KTO_PIN[a.id] || {})[lang];
    if (pin) { out.push(`${a.g}\t${a.id}\t${lang}\tok\t${a[lang] || a.en || a.ko} → pinned KTO #${pin}`); continue; }
    const i = featureMatch(a, items, keys, norm);
    const name = a[lang] || a.en || a.ko;
    if (i < 0 && ["insadong","myeongdong","hongdae","seongsu","gangnam","gangneung","sokcho","daejeon","buyeo","yeosu","busan_haeundae","busan_nampo","daegu","jeju_city","seogwipo"].includes(a.id)) { out.push(`${a.g}\t${a.id}\t${lang}\tok\t${name} → area pin (neighbourhood/city)`); continue; }
    if (i < 0) {
      const near = items.filter((x) => keys.some((k) => norm(x.title).includes(k))).map((x) => x.title).slice(0, 3);
      if (lang === "ko" && a.ko) { // what a name search finds, to link the place to a KTO item directly
        const q = String(a.ko).split(/[,，(（]/)[0].trim();
        const hits = ((await api("KorService2", "searchKeyword2", { keyword: q, numOfRows: "8", arrange: "O" })) || [])
          .map((x) => ({ x, d: Math.round(Math.hypot((+x.mapy - a.lat) * 111000, (+x.mapx - a.lng) * 88000)) })).filter((h) => h.d < 5000).sort((p, q) => p.d - q.d).slice(0, 4);
        info.push(`INFO\t${a.g}\t${a.id}\t${a.ko}\tNO MATCH → place pin only (no photo, no intro)\tcandidates: ${hits.map((h) => `${h.x.title} #${h.x.contentid} ${h.d}m img:${h.x.firstimage ? "y" : "n"} type:${h.x.contenttypeid}`).join(" | ") || "none"}`);
      }
      out.push(`${a.g}\t${a.id}\t${lang}\tNONE (place pin)\t${name}${near.length ? "\t(similar beyond 1.5 km: " + near.join(" / ") + ")" : ""}`);
      continue;
    }
    const x = items[i], NOTE = /\(([^)]*)\)|（([^）]*)）|\[([^\]]*)\]/g, raw = String(x.title);
    const vars = [norm(raw.replace(NOTE, " ")), ...[...raw.matchAll(NOTE)].map((m) => norm(m[1] || m[2] || m[3]))];
    const tier = vars.some((t) => keys.includes(t)) ? 0 : 1;
    const d = Math.round(Math.hypot((+x.mapy - a.lat) * 111000, (+x.mapx - a.lng) * 88000));
    const flag = "ok";
    out.push(`${a.g}\t${a.id}\t${lang}\t${flag}\t${name} → ${x.title} [${tiers[tier]}, ${d} m]`);
    if (lang === "ko" || lang === "en") {
      const dd = await detail(lang === "ko" ? "KorService2" : "EngService2", x.contentid);
      const ov = String(dd?.overview || "").replace(/<[^>]+>/g, "").trim();
      info.push(`INFO\t${a.g}\t${a.id}\t${lang}\t${x.title} #${x.contentid}\timg:${x.firstimage || dd?.firstimage ? "y" : "n"}\tintro:${ov.length}`);
    }
  }
}
console.log(out.join("\n"));
console.log("\n" + info.join("\n"));
const bad = out.filter((l) => !/\tok\t/.test(l));
console.log(`\nSUMMARY ${out.length} checks, ${bad.length} to look at:\n` + bad.join("\n"));
