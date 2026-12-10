// Publishes the Islands guides (pipeline/islands/islands.json → <outDir>/islands/index.json).
// Korean and English text is written by hand with sources. This script:
//  (1) checks each hand-placed coordinate against TMAP's place search and snaps it to the match
//      when one is found within 5 km (so pins land on the real terminal / beach),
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

async function snap(p) {
  if (!TMAP || !p.poi) return { lat: p.lat, lng: p.lng, snapped: false };
  try {
    const u = `https://apis.openapi.sk.com/tmap/pois?version=1&count=5&reqCoordType=WGS84GEO&resCoordType=WGS84GEO&searchKeyword=${encodeURIComponent(p.poi)}`;
    const res = await fetch(u, { headers: { appKey: TMAP, Accept: "application/json" } });
    await sleep(250);
    if (!res.ok) return { lat: p.lat, lng: p.lng, snapped: false };
    const list = (await res.json())?.searchPoiInfo?.pois?.poi || [];
    // only accept a result whose name matches the search word (spaces ignored), within 3 km of the hand-placed point
    const norm = (x) => String(x || "").replace(/\s+/g, "");
    const want = norm(p.poi);
    let best = null;
    for (const x of list) {
      const q = { lat: +(x.frontLat || x.noorLat), lng: +(x.frontLon || x.noorLon) };
      const d = meters(p, q), n = norm(x.name);
      console.log(`    ? ${x.name} ${q.lat.toFixed(5)},${q.lng.toFixed(5)} ${Math.round(d)} m`);
      if (d < 3000 && (n === want || n.startsWith(want)) && (!best || d < best.d)) best = { ...q, d, name: x.name };
    }
    if (best) { console.log(`  · ${p.poi} → ${best.name} (${Math.round(best.d)} m)`); return { lat: +best.lat.toFixed(6), lng: +best.lng.toFixed(6), snapped: true }; }
  } catch (e) { console.log(`  ! poi ${p.poi}: ${e.message}`); }
  console.log(`  · ${p.poi}: kept hand coordinate`);
  return { lat: p.lat, lng: p.lng, snapped: false };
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
  const geoKey = fnv(JSON.stringify(["v2", s.port, s.points.map((p) => [p.poi, p.lat, p.lng])]));
  let geo = old && old.geoKey === geoKey ? old.geo : null;
  if (!geo) { geo = { port: await snap(s.port), points: [] }; for (const p of s.points) geo.points.push(await snap(p)); }
  out.push({
    id: s.id, h, tr, geoKey, geo, type: s.type,
    name: full("name"), region: full("region"), intro: full("intro"),
    port: { lat: geo.port.lat, lng: geo.port.lng, label: full("port.label") },
    island: s.island,
    cross: { min: c.min, every: c.every ? full("every") : null, walk: c.walk ? full("walk") : null, fare: full("fare"), how: full("how"),
      close: c.close, closeKind: c.closeKind || (s.type === "ferry" ? "back" : "entry"), closeNote: full("closeNote"), book: c.book ? { url: c.book.url, label: full("book.label") } : null },
    points: s.points.map((p, i) => ({ n: i + 1, lat: geo.points[i].lat, lng: geo.points[i].lng, name: full(`p${i}.name`), text: full(`p${i}.text`), sources: p.sources || [] })),
    sources: s.sources || [],
  });
}
fs.writeFileSync(prevPath, JSON.stringify({ updated: TODAY, islands: out }) + "\n");
console.log(`Done: ${out.length} islands, translation cost ~$${usd.toFixed(3)}`);
