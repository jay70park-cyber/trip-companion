// Japanese / Chinese versions of KTO's Odii audio-guide scripts.
// Odii has ~6,700 stories in Korean, ~4,600 in English and none in Japanese or Chinese, so Japanese and Chinese visitors
// used to get English text they often can't read. This translates every Korean story into ONE target language
// (run once per language) and publishes <outDir>/odii-tr/<lang>/<bucket>.json, bucket = tid % 200:
//   { "<stid>": { t: spot name, a: story title, s: script, h: hash of the Korean source } }
// Only stories whose Korean text changed since the last run are translated again.
import fs from "node:fs";
import path from "node:path";
import { fnv } from "./voice-lib.mjs";

const OUT = path.resolve(process.argv[2] || "out");
const LANG = process.argv[3];                       // ja | zhs | zht
const NAMES = { ja: "Japanese", zhs: "Simplified Chinese", zht: "Traditional Chinese (Taiwan)" };
if (!NAMES[LANG]) { console.error("usage: build-odii-tr.mjs <outDir> ja|zhs|zht"); process.exit(2); }
const KEY = process.env.TOURAPI_KEY, AI = process.env.ANTHROPIC_API_KEY, MODEL = process.env.AI_MODEL || "claude-haiku-5-5";
// test runs: a number in ODII_LIMIT, or in the file named by ODII_LIMIT_FILE (pushing that file on dev starts a run)
let LIMIT = +(process.env.ODII_LIMIT || 0);
if (!LIMIT && process.env.ODII_LIMIT_FILE && fs.existsSync(process.env.ODII_LIMIT_FILE)) LIMIT = +(fs.readFileSync(process.env.ODII_LIMIT_FILE, "utf8").match(/^limit\s*=\s*(\d+)/m) || [])[1] || 0;
const DIR = path.join(OUT, "odii-tr", LANG);
const BUCKETS = 200, BATCH = 4, PAR = 6;
const PAGE = LIMIT ? Math.max(LIMIT, 10) : 500;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clean = (x) => String(x || "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();

async function odiiPage(page) {
  const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", langCode: "ko", numOfRows: String(PAGE), pageNo: String(page) });
  for (let i = 0; i < 8; i++) {
    try {
      const j = await (await fetch(`https://apis.data.go.kr/B551011/Odii/storyBasedList?${qs}`, { signal: AbortSignal.timeout(60000) })).json();
      console.log(`  list page ${page}: ${(j?.response?.body?.items?.item || []).length ?? 0}`);
      const b = j?.response?.body; const it = b?.items?.item;
      return { total: +b?.totalCount || 0, items: Array.isArray(it) ? it : it ? [it] : [] };
    } catch (e) { console.log(`  ! list page ${page}: ${e.message}`); await sleep(10000 * (i + 1)); }
  }
  throw new Error("Odii list failed, page " + page);
}

let usd = 0, calls = 0, failed = 0;
async function translate(batch) {
  const items = batch.map((x) => ({ id: x.stid, spot: x.t, title: x.a, script: x.s }));
  const gl = [...new Map(batch.flatMap((x) => x.g)).entries()];
  const FORM = { ja: "Japanese shinjitai forms (e.g. 豐→豊, 樓→楼, 會→会, 壽→寿)", zhs: "simplified characters (e.g. 豐→丰, 樓→楼, 會→会, 壽→寿)", zht: "exactly these traditional characters" }[LANG];
  const glossText = gl.length ? `\nWrite these names with these Chinese characters, in ${FORM}; do not substitute other characters that sound alike:\n${gl.map(([k, v]) => `${k} = ${v}`).join("\n")}\n` : "";
  const schema = { type: "object", properties: { items: { type: "array", items: { type: "object", properties: { id: { type: "string" }, spot: { type: "string" }, title: { type: "string" }, script: { type: "string" } }, required: ["id", "spot", "title", "script"] } } }, required: ["items"] };
  const prompt = `These are Korean audio-guide scripts from the Korea Tourism Organization's Odii app. Translate each into natural ${NAMES[LANG]} for tourists who will hear it read aloud by their phone.
Keep every fact, name, date and number; don't add or drop anything. Write Korean place and people names the way ${NAMES[LANG]} guidebooks usually do, adding the Korean reading in brackets only where a guidebook would. Keep paragraph breaks.${glossText} Translate all three fields — "spot" (the place name), "title" and "script" — into ${NAMES[LANG]}; leave no Korean text.
${JSON.stringify(items)}`;
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", headers: { "x-api-key": AI, "anthropic-version": "2023-06-01", "content-type": "application/json" },
        signal: AbortSignal.timeout(180000),
        body: JSON.stringify({ model: MODEL, max_tokens: 16000, messages: [{ role: "user", content: prompt }], tools: [{ name: "submit", description: "Submit the translations.", input_schema: schema }], tool_choice: { type: "tool", name: "submit" } }),
      });
      const d = await r.json();
      if (r.status === 429 || r.status >= 500) { await sleep(5000 * (i + 1)); continue; }
      if (!r.ok) throw new Error(JSON.stringify(d).slice(0, 200));
      calls++; const u = d.usage || {}; usd += ((u.input_tokens || 0) * 0.10 + (u.output_tokens || 0) * 0.50) / 1e6;
      let out = d.content?.find((c) => c.type === "tool_use")?.input?.items || [];
      if (!Array.isArray(out)) out = typeof out === "string" ? (() => { try { return JSON.parse(out); } catch { return []; } })() : Object.values(out);
      const byId = Object.fromEntries(out.map((o) => [String(o.id), o]));
      if (batch.every((x) => byId[x.stid]?.script)) return byId;
    } catch (e) { console.log("  ! " + e.message); await sleep(3000); }
  }
  failed += batch.length; return {};
}

// 1) every Korean story
const all = [];
const t0 = Date.now();
let first = await odiiPage(1); all.push(...first.items);
if (!LIMIT) for (let p = 2; (p - 1) * PAGE < first.total; p++) all.push(...(await odiiPage(p)).items);
console.log(`  listing took ${Math.round((Date.now() - t0) / 1000)} s`);
console.log(`Odii Korean stories: ${all.length} (total ${first.total})`);
// 1b) Chinese-character spellings: curated list + "광화문(光化門)" pairs found in the Korean scripts (most common spelling wins)
const CUR = JSON.parse(fs.readFileSync(new URL("./odii-hanja.json", import.meta.url), "utf8")).names;
const pairs = {};
for (const x of all) for (const m of clean(x.script).matchAll(/([가-힣]{2,8})\s*[\(（]([\u4e00-\u9fff]{2,8})[\)）]/g)) {
  if (m[1].length !== m[2].length) continue;
  (pairs[m[1]] ||= {})[m[2]] = (pairs[m[1]][m[2]] || 0) + 1;
}
const GLOSS = {};
for (const [k, v] of Object.entries(pairs)) { const e = Object.entries(v).sort((a, b) => b[1] - a[1]); const tot = e.reduce((a, b) => a + b[1], 0);
  if (e[0][1] >= 2 && e[0][1] / tot >= 0.7) GLOSS[k] = e[0][0]; }
for (const [k, v] of Object.entries(CUR)) { if (GLOSS[k] && GLOSS[k] !== v) console.log(`  · spelling: ${k} curated ${v}, scripts say ${GLOSS[k]} (${JSON.stringify(pairs[k])})`); GLOSS[k] = v; }
const GKEYS = Object.keys(GLOSS).sort((a, b) => b.length - a.length);
const glossFor = (x) => { const txt = x.t + " " + x.a + " " + x.s; const out = []; for (const k of GKEYS) if (txt.includes(k) && !out.some(([o]) => o.includes(k))) out.push([k, GLOSS[k]]); return out.slice(0, 30); };
console.log(`Spellings: ${Object.keys(GLOSS).length} names (${Object.keys(CUR).length} curated, ${Object.keys(pairs).length} pairs seen in scripts)`);
const GVER = "g1";
// 2) what was already translated
fs.mkdirSync(DIR, { recursive: true });
const buckets = {};
for (let b = 0; b < BUCKETS; b++) { const f = path.join(DIR, b + ".json"); buckets[b] = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {}; }
const todo = [];
for (const x of all) {
  const s = { stid: String(x.stid), tid: +x.tid, t: clean(x.title), a: clean(x.audioTitle || x.title), s: clean(x.script) };
  if (!s.s) continue;
  s.g = glossFor(s);
  s.h = fnv(s.t + "|" + s.a + "|" + s.s + (s.g.length ? "|" + GVER + JSON.stringify(s.g) : ""));
  const prev = buckets[s.tid % BUCKETS][s.stid];
  if (!prev || prev.h !== s.h) todo.push(s);
}
const work = LIMIT ? todo.slice(0, LIMIT) : todo;
console.log(`  of these, ${work.filter((x) => x.g.length).length} mention names with a fixed spelling`);
const DRY = process.env.ODII_DRY || (process.env.ODII_LIMIT_FILE && fs.existsSync(process.env.ODII_LIMIT_FILE) && /^dry\s*=\s*1/m.test(fs.readFileSync(process.env.ODII_LIMIT_FILE, "utf8")));
if (DRY) { console.log("dry run: nothing translated"); process.exit(0); }
console.log(`${LANG}: ${work.length} to translate (${all.length - todo.length} unchanged)`);
// 3) translate in small batches, a few at a time
const batches = []; for (let i = 0; i < work.length; i += BATCH) batches.push(work.slice(i, i + BATCH));
let next = 0, done = 0;
const save = () => { for (let b = 0; b < BUCKETS; b++) fs.writeFileSync(path.join(DIR, b + ".json"), JSON.stringify(buckets[b])); };
await Promise.all(Array.from({ length: PAR }, async () => {
  while (next < batches.length) {
    const batch = batches[next++];
    const res = await translate(batch);
    for (const x of batch) { const r = res[x.stid]; if (r) buckets[x.tid % BUCKETS][x.stid] = { t: r.spot, a: r.title, s: r.script, h: x.h }; }
    if (++done % 50 === 0) { save(); console.log(`  ${done}/${batches.length} batches · ~$${usd.toFixed(2)}`); }
  }
}));
save();
console.log(`Done ${LANG}: ${calls} calls, ${failed} stories failed, ~$${usd.toFixed(2)}`);
