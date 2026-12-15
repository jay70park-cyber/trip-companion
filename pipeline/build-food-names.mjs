// Restaurant names for foreign-language screens. KTO lists ~14,200 restaurants in Korean but only ~400–560 in each
// foreign language, so the app shows the Korean list everywhere and needs readable names:
//   en "Tosokchon Samgyetang", ja "土俗村参鶏湯", zhs "土俗村参鸡汤", zht "土俗村參雞湯" (+ the Korean name in brackets in the app).
// Publishes <outDir>/food-names/<lang>/<contentid % 100>.json = { "<contentid>": "<name>" , ... } and keeps a hash per name
// (<outDir>/food-names/_src.json) so only new or renamed restaurants are translated again.
import fs from "node:fs";
import path from "node:path";
import { fnv } from "./voice-lib.mjs";

const OUT = path.resolve(process.argv[2] || "out");
const KEY = process.env.TOURAPI_KEY, AI = process.env.ANTHROPIC_API_KEY, MODEL = process.env.AI_MODEL || "claude-haiku-5-5";
const LANGS = { en: "English", ja: "Japanese", zhs: "Simplified Chinese", zht: "Traditional Chinese (Taiwan)" };
const DIR = path.join(OUT, "food-names"), BUCKETS = 100, BATCH = 80, PAR = 5;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clean = (x) => String(x || "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();

async function page(p, type = "39") {
  const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", contentTypeId: type, numOfRows: "1000", pageNo: String(p), arrange: "A" });
  for (let i = 0; i < 8; i++) {
    try {
      const j = await (await fetch(`https://apis.data.go.kr/B551011/KorService2/areaBasedList2?${qs}`, { signal: AbortSignal.timeout(60000) })).json();
      const b = j?.response?.body; const it = b?.items?.item;
      return { total: +b?.totalCount || 0, items: Array.isArray(it) ? it : it ? [it] : [] };
    } catch (e) { console.log(`  ! page ${p}: ${e.message}`); await sleep(10000 * (i + 1)); }
  }
  throw new Error("KTO list failed, page " + p);
}
let usd = 0, failed = 0;
async function translate(batch) {
  const schema = { type: "object", properties: { items: { type: "array", items: { type: "object", properties: Object.fromEntries([["id", { type: "string" }], ...Object.keys(LANGS).map((l) => [l, { type: "string" }])]), required: ["id", ...Object.keys(LANGS)] } } }, required: ["items"] };
  const prompt = `Korean restaurant and lodging names from the Korea Tourism Organization, for a travel app for foreign visitors. For each, write the name a visitor can read in English (en), Japanese (ja), Simplified Chinese (zhs) and Traditional Chinese (zht):
- Proper names: English uses Revised Romanization (Tosokchon, Jinokhwa Halmae); Japanese uses katakana for the reading, or kanji where the name is clearly Sino-Korean and a Japanese guidebook would; Chinese uses the usual Chinese characters, or a transliteration.
- Dish or shop words are translated the way guidebooks do (삼계탕 → Samgyetang / 参鶏湯 / 参鸡汤 / 參雞湯, 칼국수 → Kalguksu / カルグクス, 횟집 → Raw Fish Restaurant / 刺身店; 펜션 → Pension, 게스트하우스 → Guesthouse, 한옥스테이 → Hanok Stay / 韓屋ステイ / 韩屋住宿).
- Branch names stay short (본점 → Main Branch / 本店). Brand names already in Latin letters stay as they are.
- Keep each name short (one line). Don't add anything that isn't in the name.
- Never leave Korean letters (Hangul) in any of the four names: romanize or translate every part (토종 → Tojong / native, 숯불촌 → Charcoal Grill Village).
${JSON.stringify(batch.map((x) => ({ id: x.id, ko: x.ko })))}`;
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", headers: { "x-api-key": AI, "anthropic-version": "2023-06-01", "content-type": "application/json" }, signal: AbortSignal.timeout(180000),
        body: JSON.stringify({ model: MODEL, max_tokens: 16000, messages: [{ role: "user", content: prompt }], tools: [{ name: "submit", description: "Submit the names.", input_schema: schema }], tool_choice: { type: "tool", name: "submit" } }),
      });
      if (r.status === 429 || r.status >= 500) { await sleep(5000 * (i + 1)); continue; }
      const d = await r.json(); if (!r.ok) throw new Error(JSON.stringify(d).slice(0, 200));
      const u = d.usage || {}; usd += ((u.input_tokens || 0) * 0.10 + (u.output_tokens || 0) * 0.50) / 1e6;
      let out = d.content?.find((c) => c.type === "tool_use")?.input?.items || [];
      if (!Array.isArray(out)) out = typeof out === "string" ? (() => { try { return JSON.parse(out); } catch { return []; } })() : Object.values(out);
      const by = Object.fromEntries(out.map((o) => [String(o.id), o]));
      if (batch.filter((x) => by[x.id]?.en).length >= batch.length * 0.9) return by;
    } catch (e) { console.log("  ! " + e.message); await sleep(3000); }
  }
  failed += batch.length; return {};
}

// restaurants (39) and, since 12/15, lodging (32: ~3,170 in Korean vs ~150–430 per foreign language) — ids don't overlap
const all = [];
for (const type of ["39", "32"]) {
  const first = await page(1, type); all.push(...first.items);
  for (let p = 2; (p - 1) * 1000 < first.total; p++) all.push(...(await page(p, type)).items);
  console.log(`KTO Korean ${type === "39" ? "restaurants" : "lodging"}: total ${first.total}`);
}
console.log(`names in all: ${all.length}`);
fs.mkdirSync(DIR, { recursive: true });
const srcPath = path.join(DIR, "_src.json");
const src = fs.existsSync(srcPath) ? JSON.parse(fs.readFileSync(srcPath, "utf8")) : {};
const out = {};
for (const l of Object.keys(LANGS)) { out[l] = {}; for (let b = 0; b < BUCKETS; b++) { const f = path.join(DIR, l, b + ".json"); out[l][b] = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {}; } }
const todo = [];
// also again: names that came back with Korean letters left in them ("ボングン순대国", "江华国수")
const HANGUL = /[\uac00-\ud7a3\u3131-\u318e]/;
for (const x of all) { const id = String(x.contentid), ko = clean(x.title); const h = fnv(ko);
  if (src[id] !== h || !out.en[+id % BUCKETS][id] || Object.keys(LANGS).some((l) => HANGUL.test(out[l][+id % BUCKETS][id] || ""))) todo.push({ id, ko, h }); }
console.log(`to translate: ${todo.length}`);
const batches = []; for (let i = 0; i < todo.length; i += BATCH) batches.push(todo.slice(i, i + BATCH));
let next = 0;
const save = () => { for (const l of Object.keys(LANGS)) { fs.mkdirSync(path.join(DIR, l), { recursive: true }); for (let b = 0; b < BUCKETS; b++) fs.writeFileSync(path.join(DIR, l, b + ".json"), JSON.stringify(out[l][b])); } fs.writeFileSync(srcPath, JSON.stringify(src)); };
let done = 0;
await Promise.all(Array.from({ length: PAR }, async () => {
  while (next < batches.length) {
    const batch = batches[next++]; const by = await translate(batch);
    for (const x of batch) { const r = by[x.id]; if (!r) continue; for (const l of Object.keys(LANGS)) if (r[l]) out[l][+x.id % BUCKETS][x.id] = String(r[l]).slice(0, 80); src[x.id] = x.h; }
    if (++done % 20 === 0) { save(); console.log(`  ${done}/${batches.length} · ~$${usd.toFixed(2)}`); }
  }
}));
save();
console.log(`Done: ${todo.length - failed} named, ${failed} failed, ~$${usd.toFixed(2)}`);
