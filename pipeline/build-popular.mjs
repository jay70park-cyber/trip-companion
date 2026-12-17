// Popular places for "Choose a place": the tourist spots with the most foreign visitors, from the government visitor
// statistics (한국문화관광연구원 관광자원통계서비스_GW, data.go.kr 15158788 — monthly foreign/domestic visitors per spot;
// covers spots that count admissions, so free spots such as the National Museum of Korea are not in it).
// Steps: latest months with data → foreign visitors summed over the last 3 → drop spots already in the app's own list
//   (within 2 km of an AREAS entry in index.html) → place each on Kakao Map (point + check it exists) → names in
//   en/ja/zhs/zht (Haiku) → <outDir>/popular/index.json. Monthly; the app adds them as a "Popular" group.
import fs from "node:fs";
import path from "node:path";
import { similar } from "../netlify/lib/alive.mjs";

const OUT = path.resolve(process.argv[2] || "out"), DIR = path.join(OUT, "popular");
const KEY = process.env.TOURAPI_KEY, KAKAO = process.env.KAKAO_REST_KEY, AI = process.env.ANTHROPIC_API_KEY, MODEL = process.env.AI_MODEL || "claude-haiku-5-5";
const B = "https://apis.data.go.kr/B551940/TourismResourceStatsService/getPchrgTrrsrtVisitorList";
const TOP = 25, MIN_MONTHLY = 1000, NEAR_AREA_M = 2000, MONTHS = 3;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const dist = (a, b) => { const R = 6371000, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r;
  const s = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(s)); };
fs.mkdirSync(DIR, { recursive: true });

async function stats(q) {
  const u = `${B}?serviceKey=${encodeURIComponent(KEY)}&_type=json&${new URLSearchParams(q)}`;
  for (let i = 0; i < 8; i++) {
    const t0 = Date.now();
    try {
      const r = await fetch(u, { signal: AbortSignal.timeout(20000) });
      const b = (await r.json())?.response?.body;
      if (!b) throw new Error("no body");
      const it = b.items?.item || []; return { total: +b.totalCount || 0, items: Array.isArray(it) ? it : [it] };
    } catch (e) { console.log(`  retry ${i + 1} ${JSON.stringify(q)}: ${e.message} (${Date.now() - t0} ms)`); await sleep(2000 * (i + 1)); }
  }
  throw new Error("stats API failed: " + JSON.stringify(q));
}
// region by region (the national list in one go is slow and drops connections)
const SIDO = ["서울특별시", "부산광역시", "대구광역시", "인천광역시", "광주광역시", "대전광역시", "울산광역시", "세종특별자치시", "경기도",
  "강원특별자치도", "강원도", "충청북도", "충청남도", "전북특별자치도", "전라북도", "전라남도", "전남광주통합특별시", "경상북도", "경상남도", "제주특별자치도"];
async function month(ym, sidos = SIDO) {
  const all = [];
  for (const sido of sidos) {
    const first = await stats({ YM: ym, SIDO: sido, numOfRows: "100", pageNo: "1" }); all.push(...first.items);
    for (let p = 2; (p - 1) * 100 < first.total; p++) all.push(...(await stats({ YM: ym, SIDO: sido, numOfRows: "100", pageNo: String(p) })).items);
  }
  return all;
}
// latest months that have foreign counts (the newest month is often filled in later): test with Seoul first
const months = [];
const d = new Date(); d.setUTCDate(1);
for (let back = 1; back <= 18 && months.length < MONTHS; back++) {
  const m = new Date(d); m.setUTCMonth(d.getUTCMonth() - back);
  const ym = m.toISOString().slice(0, 7).replace("-", "");
  const cache = path.join(DIR, "_raw", ym + ".json");
  if (fs.existsSync(cache)) { const rows = JSON.parse(fs.readFileSync(cache, "utf8")); console.log(`${ym}: cached ${rows.length} spots`); months.push({ ym, rows }); continue; }
  let seoul; try { seoul = await month(ym, ["서울특별시"]); } catch (e) { console.log(`${ym}: ${e.message}`); continue; }
  const sf = seoul.reduce((s, x) => s + (+x.csForCnt || 0), 0);
  console.log(`${ym}: Seoul ${seoul.length} spots, foreign ${sf}`);
  if (sf < 50000) continue;   // the statistics run about a year behind; newer months are empty or partial
  let rows; try { rows = await month(ym); } catch (e) { console.log(`${ym}: ${e.message}`); continue; }
  console.log(`${ym}: nationwide ${rows.length} spots, foreign ${rows.reduce((s, x) => s + (+x.csForCnt || 0), 0)}`);
  months.push({ ym, rows });
  if (back >= 6) { fs.mkdirSync(path.dirname(cache), { recursive: true }); fs.writeFileSync(cache, JSON.stringify(rows)); }
}
if (!months.length) { console.log("no month with data"); process.exit(1); }

// sum foreign visitors per spot over the months
const spots = new Map();
for (const { rows } of months) for (const x of rows) {
  const k = `${x.sido}|${x.gungu}|${x.resNm}`; const s = spots.get(k) || { sido: x.sido, gungu: x.gungu, name: x.resNm, foreign: 0 };
  s.foreign += +x.csForCnt || 0; spots.set(k, s);
}
const SKIP = /카지노|컨트리클럽|CC$|골프|스키장/i;   // not sightseeing places for a guide app
const ranked = [...spots.values()].filter((s) => s.foreign / months.length >= MIN_MONTHLY && !SKIP.test(s.name)).sort((a, b) => b.foreign - a.foreign);
console.log(`spots with ≥ ${MIN_MONTHLY} foreign visitors a month: ${ranked.length}`);

// the app's own list (index.html AREAS)
const html = fs.readFileSync(path.resolve("index.html"), "utf8");
const areas = [...html.matchAll(/\{g:"[a-z]+",id:"([^"]+)",[^}]*?ko:"([^"]+)"[^}]*?lat:([\d.]+),lng:([\d.]+)\}/g)].map((m) => ({ id: m[1], ko: m[2], lat: +m[3], lng: +m[4] }));
console.log(`app list: ${areas.length} places`);

async function kakao(qs) {
  for (let i = 0; i < 4; i++) {
    try { const r = await fetch(`https://dapi.kakao.com/v2/local/search/keyword.json?${new URLSearchParams(qs)}`, { headers: { Authorization: `KakaoAK ${KAKAO}` }, signal: AbortSignal.timeout(10000) });
      if (r.ok) return (await r.json()).documents || []; } catch (e) {}
    await sleep(1500 * (i + 1));
  }
  return [];
}
const shortGu = (g) => String(g || "").replace(/특례시|특별자치시|특별자치도|광역시|특별시/g, "").trim();
const picked = [];
for (const s of ranked) {
  if (picked.length >= TOP) break;
  const inner = (s.name.match(/[\(（]([^()（）]{2,})[\)）]/) || [])[1], outer = s.name.replace(/[\(（][^()（）]*[\)）]/g, " ").replace(/\s+/g, " ").trim();
  let doc = null, shown = s.name;
  for (const nm of [...new Set([inner, outer, s.name].filter(Boolean))]) {
    const docs = await kakao({ query: `${shortGu(s.gungu)} ${nm}`, size: "5" });
    doc = docs.find((x) => similar(nm, x.place_name) >= 0.5 && (x.address_name || "").includes(shortGu(s.gungu).replace(/(시|군|구)$/, "")));
    if (doc) { shown = nm; break; }
  }
  if (!doc) { console.log(`  ? not on Kakao: ${s.sido} ${s.gungu} ${s.name}`); continue; }
  const at = { lat: +doc.y, lng: +doc.x };
  const near = areas.find((a) => dist(a, at) <= NEAR_AREA_M);
  if (near) { console.log(`  = already in the list near ${near.ko}: ${s.name}`); continue; }
  if (picked.some((p) => dist(p, at) <= 500)) continue;
  picked.push({ id: "pop_" + doc.id, ko: shown, sido: s.sido, gungu: s.gungu, foreign: Math.round(s.foreign / months.length), lat: +at.lat.toFixed(5), lng: +at.lng.toFixed(5) });
}

// names for foreign screens
let names = {};
if (AI && picked.length) {
  const prompt = `Korean tourist spot names for a travel app for foreign visitors. Give the name each visitor would recognise, as a guidebook writes it, with the city when it helps (e.g. "Gyeonggijeon Shrine, Jeonju"). Keep it short.
Return en (English), ja (Japanese), zhs (Simplified Chinese), zht (Traditional Chinese, Taiwan) for each id.
Never leave Korean letters (Hangul) in any name: write the city in that language too (ja "第3トンネル（坡州）", zhs "第三地道（坡州）").
${JSON.stringify(picked.map((p) => ({ id: p.id, ko: p.ko, where: p.sido + " " + p.gungu })))}`;
  const schema = { type: "object", properties: { items: { type: "array", items: { type: "object", properties: { id: { type: "string" }, en: { type: "string" }, ja: { type: "string" }, zhs: { type: "string" }, zht: { type: "string" } } } } }, required: ["items"] };
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": AI, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: MODEL, max_tokens: 6000, messages: [{ role: "user", content: prompt }], tools: [{ name: "submit", description: "Submit.", input_schema: schema }], tool_choice: { type: "tool", name: "submit" } }) });
    const out = (await r.json()).content?.find((c) => c.type === "tool_use")?.input?.items || [];
    names = Object.fromEntries(out.map((o) => [o.id, o]));
  } catch (e) { console.log("names: " + e.message); }
}
const fix = JSON.parse(fs.readFileSync(path.resolve("pipeline/popular-names.json"), "utf8"));
const items = picked.map((p) => ({ ...p, en: names[p.id]?.en || "", ja: names[p.id]?.ja || "", zhs: names[p.id]?.zhs || "", zht: names[p.id]?.zht || "", ...(fix[p.ko] || {}) }));
fs.writeFileSync(path.join(DIR, "index.json"), JSON.stringify({ updated: new Date().toISOString().slice(0, 10), months: months.map((m) => m.ym),
  source: "한국문화관광연구원 관광자원통계서비스 (data.go.kr 15158788): foreign visitors at spots that count admissions · Kakao Map", items }, null, 1));
console.log(`Published ${items.length} popular places (months ${months.map((m) => m.ym).join(", ")}):`);
for (const x of items) console.log(`  ${x.foreign}/month\t${x.sido} ${x.gungu}\t${x.ko} — ${x.en}`);
