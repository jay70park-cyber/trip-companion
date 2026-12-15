// 백년가게 (Baeknyeon Gage): shops the Korean government (Ministry of SMEs and Startups / SEMAS) designated for running
// 30+ years with recognized quality. Public list: data.go.kr 15132695 "소상공인시장진흥공단_전국 백년가게 지정리스트 현황 정보"
// (columns 연번, 업체명, 업체주소, 연락처 — no business type).
// Steps: download the list → Kakao: address → point, then the shop's own place near it (proves it is still there and gives
//   its category; only restaurants FD6 and cafés/bakeries CE7 are kept) → match to the KTO Korean restaurant list
//   (so a KTO row gets the badge) → names and food type for foreign screens (Haiku, only new ones).
// Publishes <outDir>/bn/index.json and keeps the last downloaded list (<outDir>/bn/_list.json) for months the download fails.
import fs from "node:fs";
import path from "node:path";
import { similar, core } from "../netlify/lib/alive.mjs";
import { fnv } from "./voice-lib.mjs";

const OUT = path.resolve(process.argv[2] || "out"), DIR = path.join(OUT, "bn");
const KEY = process.env.TOURAPI_KEY, KAKAO = process.env.KAKAO_REST_KEY, AI = process.env.ANTHROPIC_API_KEY, MODEL = process.env.AI_MODEL || "claude-haiku-5-5";
const PK = "15132695", PAGE = `https://www.data.go.kr/data/${PK}/fileData.do`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const UA = { "User-Agent": "Mozilla/5.0 (K-Trip Companion data job)" };
const dist = (a, b) => { const R = 6371000, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r;
  const s = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(s)); };
fs.mkdirSync(DIR, { recursive: true });

/* ---------- 1. the list ---------- */
function decode(buf) {
  try { return new TextDecoder("utf-8", { fatal: true }).decode(buf).replace(/^﻿/, ""); } catch { return new TextDecoder("euc-kr").decode(buf); }
}
function parseCsv(text) {
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(f); f = ""; if (row.some((x) => x.trim())) rows.push(row); row = []; }
    else f += c;
  }
  if (f || row.length) { row.push(f); if (row.some((x) => x.trim())) rows.push(row); }
  return rows;
}
function fromRows(rows) {
  const h = rows[0].map((x) => x.trim()), col = (re) => h.findIndex((x) => re.test(x));
  const iN = col(/업체명|상호/), iA = col(/주소/), iT = col(/연락처|전화/);
  if (iN < 0 || iA < 0) throw new Error("unexpected columns: " + h.join("|"));
  return rows.slice(1).map((r) => ({ name: (r[iN] || "").trim(), addr: (r[iA] || "").trim(), tel: iT >= 0 ? (r[iT] || "").trim() : "" })).filter((x) => x.name && x.addr);
}
async function tryCsv(url, how) {
  try {
    const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(60000) });
    const buf = new Uint8Array(await r.arrayBuffer());
    console.log(`  ${how}: HTTP ${r.status}, ${buf.length} bytes, ${r.headers.get("content-type")}`);
    if (!r.ok || buf.length < 200) return null;
    const text = decode(buf);
    if (/^\s*</.test(text)) { console.log("  (html, not csv) " + text.slice(0, 200).replace(/\s+/g, " ")); return null; }
    const list = fromRows(parseCsv(text));
    return list.length > 100 ? list : null;
  } catch (e) { console.log(`  ${how}: ${e.message}`); return null; }
}
async function download() {
  if (process.env.BN_CSV_URL) { const l = await tryCsv(process.env.BN_CSV_URL, "BN_CSV_URL"); if (l) return l; }
  let html = "";
  try { html = await (await fetch(PAGE, { headers: UA, signal: AbortSignal.timeout(60000) })).text(); } catch (e) { console.log("page: " + e.message); }
  console.log(`page: ${html.length} chars`);
  const uddis = [...new Set(html.match(/uddi:[0-9a-f-]{36}/g) || [])];
  const atch = [...new Set((html.match(/FILE_[0-9A-Z]{10,}/g) || []))];
  console.log("uddi:", uddis.join(" "), "| atch:", atch.join(" "));
  for (const m of html.matchAll(/[^\n]{0,120}(fileDown|Download|download)[^\n]{0,160}/g)) if (/\(|href|onclick/.test(m[0])) console.log("  >", m[0].trim().slice(0, 260));
  for (const a of atch) { const l = await tryCsv(`https://www.data.go.kr/cmm/cmm/fileDownload.do?atchFileId=${a}&fileDetailSn=1`, "atch " + a); if (l) return l; }
  for (const u of uddis) {
    try {
      const r = await fetch(`https://www.data.go.kr/tcs/dss/selectFileDataDownload.do?publicDataPk=${PK}&publicDataDetailPk=${u}&fileDetailSn=1`, { headers: { ...UA, Referer: PAGE }, signal: AbortSignal.timeout(60000) });
      const txt = await r.text(); console.log(`  selectFileDataDownload ${u}: HTTP ${r.status} ${txt.slice(0, 300).replace(/\s+/g, " ")}`);
      const a = txt.match(/FILE_[0-9A-Z]{10,}/), sn = txt.match(/"fileDetailSn"\s*:\s*"?(\d+)/);
      if (a) { const l = await tryCsv(`https://www.data.go.kr/cmm/cmm/fileDownload.do?atchFileId=${a[0]}&fileDetailSn=${sn ? sn[1] : 1}`, "atch(json)"); if (l) return l; }
      if (!/^\s*[{<]/.test(txt) && txt.length > 1000) { const list = fromRows(parseCsv(txt)); if (list.length > 100) return list; }
    } catch (e) { console.log("  select: " + e.message); }
    // the automatic Open API of the same file (needs 활용신청 for this dataset on the same data.go.kr account)
    for (const k of [KEY, encodeURIComponent(KEY || "")]) {
      try {
        const r = await fetch(`https://api.odcloud.kr/api/${PK}/v1/${u}?page=1&perPage=5000&returnType=JSON&serviceKey=${k}`, { signal: AbortSignal.timeout(60000) });
        const txt = await r.text(); console.log(`  odcloud ${u}: HTTP ${r.status} ${txt.slice(0, 160).replace(/\s+/g, " ")}`);
        if (r.ok) { const d = JSON.parse(txt).data || []; if (d.length > 100) { const h = Object.keys(d[0]); return fromRows([h, ...d.map((x) => h.map((c) => String(x[c] ?? "")))]); } }
      } catch (e) { console.log("  odcloud: " + e.message); }
    }
  }
  return null;
}
const listPath = path.join(DIR, "_list.json");
let list = await download();
if (list) { fs.writeFileSync(listPath, JSON.stringify(list)); console.log(`downloaded: ${list.length} shops`); }
else if (fs.existsSync(listPath)) { list = JSON.parse(fs.readFileSync(listPath, "utf8")); console.log(`download failed — using last month's list (${list.length})`); }
else { console.log("download failed and no earlier list"); process.exit(1); }
if (process.env.BN_DRY) { console.log(list.slice(0, 5)); process.exit(0); }

/* ---------- 2. Kakao: where is it, is it still there, what is it ---------- */
async function kakao(p, qs) {
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(`https://dapi.kakao.com/v2/local/search/${p}.json?${new URLSearchParams(qs)}`, { headers: { Authorization: `KakaoAK ${KAKAO}` }, signal: AbortSignal.timeout(10000) });
      if (r.status === 429 || r.status >= 500) { await sleep(2000 * (i + 1)); continue; }
      if (!r.ok) { console.log("  kakao", r.status, (await r.text()).slice(0, 120)); return []; }
      return (await r.json()).documents || [];
    } catch (e) { await sleep(1000 * (i + 1)); }
  }
  return null;   // error, not "nothing there"
}
const cleanAddr = (a) => a.replace(/\([^)]*\)/g, " ").split(/,|\s(?=\d+층|지하|B\d)/)[0].replace(/\s+/g, " ").trim();
const region = (a) => a.split(/\s+/).slice(0, 2).join(" ");
const FOOD = new Set(["FD6", "CE7"]);
// "로쏘 주식회사(성심당)" → "로쏘" + alias "성심당"; "㈜한일관" → "한일관"
const CORP = /주식회사|㈜|\(주\)|（주）|유한회사|농업회사법인|영농조합법인|일반음식점/g;
const names = (n) => { const alias = (n.match(/[\(（]([^()（）]{2,})[\)）]/) || [])[1];
  const main = n.replace(/[\(（][^()（）]*[\)）]/g, " ").replace(CORP, " ").replace(/\s+/g, " ").trim();
  return [...new Set([main, alias && alias.replace(CORP, "").trim()].filter((x) => x && core(x).length >= 2))]; };
async function place(s) {
  let last = null;
  let other = null;   // "로쏘" (the company) may be some other business: a restaurant/café under any of the names wins
  for (const nm of names(s.name)) { const r = await place1(s, nm); if (r.s === "food") return r; if (r.s === "other" && !other) other = r; if (!last || r.s === "error") last = r; }
  return other || last || { s: "gone" };
}
async function place1(s, name) {
  const ad = await kakao("address", { query: cleanAddr(s.addr), size: "1" });
  const at = ad && ad[0] ? { lat: +ad[0].y, lng: +ad[0].x } : null;
  const q = name;
  let docs;
  if (at) docs = await kakao("keyword", { query: q, x: String(at.lng), y: String(at.lat), radius: "700", sort: "distance", size: "15" });
  else docs = await kakao("keyword", { query: region(s.addr).split(" ").pop() + " " + q, size: "15" });
  if (docs === null) return { s: "error" };
  let best = null;
  for (const d of docs) {
    const p = { lat: +d.y, lng: +d.x }, sc = similar(name, d.place_name);
    const m = at ? dist(at, p) : null;
    const ok = at ? (m <= 60 && sc >= 0.5) || (m <= 300 && sc >= 0.75) || (m <= 700 && sc >= 0.95)
      : sc >= 0.9 && (d.address_name || "").startsWith(region(s.addr).split(" ")[0].slice(0, 2));
    if (ok && (!best || sc > best.sc || (sc === best.sc && (m ?? 0) < (best.m ?? 0)))) best = { d, sc, m };
  }
  if (!best) return { s: "gone", at };
  const d = best.d;
  return { s: FOOD.has(d.category_group_code) ? "food" : "other", kid: d.id, kname: d.place_name, lat: +d.y, lng: +d.x,
    cat: (d.category_name || "").split(" > ").slice(1).pop() || "", code: d.category_group_code, tel: d.phone || s.tel, m: best.m == null ? null : Math.round(best.m) };
}
const found = [], gone = []; const tally = { food: 0, other: 0, gone: 0, error: 0 };
let next = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  while (next < list.length) {
    const s = list[next++]; const r = await place(s); tally[r.s]++;
    if (r.s === "food") found.push({ ...s, ...r });
    else if (r.s === "gone" && gone.length < 400) gone.push(s.name + (r.at ? "" : " (no address hit)"));
    if (next % 200 === 0) console.log(`  kakao ${next}/${list.length}`, JSON.stringify(tally));
  }
}));
console.log("Kakao:", JSON.stringify(tally));
console.log("not found on Kakao:", gone.join(" · "));

const idxPath = path.join(DIR, "index.json");
const prev = fs.existsSync(idxPath) ? Object.fromEntries((JSON.parse(fs.readFileSync(idxPath, "utf8")).items || []).map((x) => [x.id, x])) : {};
/* ---------- 3. match to KTO's Korean restaurant list ---------- */
async function ktoPage(p) {
  const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", contentTypeId: "39", numOfRows: "1000", pageNo: String(p), arrange: "A" });
  for (let i = 0; i < 8; i++) {
    try { const b = (await (await fetch(`https://apis.data.go.kr/B551011/KorService2/areaBasedList2?${qs}`, { signal: AbortSignal.timeout(60000) })).json())?.response?.body;
      const it = b?.items?.item; return { total: +b?.totalCount || 0, items: Array.isArray(it) ? it : it ? [it] : [] }; }
    catch (e) { console.log(`  ! KTO page ${p}: ${e.message}`); await sleep(10000 * (i + 1)); }
  }
  throw new Error("KTO list failed");
}
// KTO's API sometimes refuses GitHub for a while: then keep last month's matches
const kto = [];
try { const f1 = await ktoPage(1); kto.push(...f1.items); for (let p = 2; (p - 1) * 1000 < f1.total; p++) kto.push(...(await ktoPage(p)).items); }
catch (e) { console.log("KTO list unavailable — keeping last month's KTO matches"); }
const grid = new Map(), cell = (lat, lng) => Math.floor(lat * 100) + ":" + Math.floor(lng * 100);
for (const k of kto) { const lat = +k.mapy, lng = +k.mapx; if (!lat) continue; const c = cell(lat, lng); if (!grid.has(c)) grid.set(c, []); grid.get(c).push({ id: String(k.contentid), t: k.title, lat, lng }); }
let matched = 0;
for (const s of found) {
  let best = null; const by = Math.floor(s.lat * 100), bx = Math.floor(s.lng * 100);
  for (let y = by - 1; y <= by + 1; y++) for (let x = bx - 1; x <= bx + 1; x++) for (const k of grid.get(y + ":" + x) || []) {
    // both ways: "명동닭한마리" is not "진원조닭한마리" (shared dish word), but "옛골" is "봉평메밀초가집옛골" (one name inside the other)
    const two = (a, b) => { const x = core(a), y = core(b); if (x.length >= 2 && y.length >= 2 && (x.includes(y) || y.includes(x))) return 1; return Math.min(similar(a, b), similar(b, a)); };
    const m = dist(s, k), sc = Math.max(...names(s.name).map((n) => two(n, k.t)), two(s.kname, k.t));
    if ((m <= 80 && sc >= 0.6) || (m <= 400 && sc >= 0.9)) if (!best || sc > best.sc || (sc === best.sc && m < best.m)) best = { id: k.id, sc, m };
  }
  if (best) { s.kto = best.id; matched++; }
  else if (!kto.length && prev[s.kid] && prev[s.kid].kto) { s.kto = prev[s.kid].kto; matched++; }
}
console.log(`KTO restaurants: ${kto.length} · 백년가게 restaurants/cafés: ${found.length} · in KTO list: ${matched}`);

/* ---------- 4. names and food type for foreign screens (only new or changed) ---------- */
const LANGS = { en: "English", ja: "Japanese", zhs: "Simplified Chinese", zht: "Traditional Chinese (Taiwan)" };
const todo = found.filter((s) => { const p = prev[s.kid]; return !p || p.h !== fnv(s.kname + "|" + s.cat) || Object.keys(LANGS).some((l) => !p.n[l]); });
let usd = 0;
async function translate(batch) {
  const schema = { type: "object", properties: { items: { type: "array", items: { type: "object", properties: Object.fromEntries([["id", { type: "string" }], ...Object.keys(LANGS).flatMap((l) => [[l, { type: "string" }], ["c_" + l, { type: "string" }]])]) } } }, required: ["items"] };
  const prompt = `Long-running Korean restaurants and cafés (government "Baeknyeon Gage" list), for a travel app for foreign visitors. For each: the name a visitor can read (en, ja, zhs, zht) and the food type "c" translated (c_en, c_ja, c_zhs, c_zht).
- Names: English uses Revised Romanization for proper names and guidebook words for dishes (삼계탕 → Samgyetang, 칼국수 → Kalguksu); Japanese katakana or kanji as a guidebook would; Chinese the usual characters or a transliteration. Keep short; add nothing.
- Food type: short guidebook term (국밥 → Gukbap (rice soup), 한식 → Korean, 제과,베이커리 → Bakery).
${JSON.stringify(batch.map((s) => ({ id: s.kid, ko: s.kname, c: s.cat })))}`;
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": AI, "anthropic-version": "2023-06-01", "content-type": "application/json" }, signal: AbortSignal.timeout(180000),
        body: JSON.stringify({ model: MODEL, max_tokens: 16000, messages: [{ role: "user", content: prompt }], tools: [{ name: "submit", description: "Submit.", input_schema: schema }], tool_choice: { type: "tool", name: "submit" } }) });
      if (r.status === 429 || r.status >= 500) { await sleep(5000 * (i + 1)); continue; }
      const d = await r.json(); if (!r.ok) throw new Error(JSON.stringify(d).slice(0, 200));
      const u = d.usage || {}; usd += ((u.input_tokens || 0) * 0.10 + (u.output_tokens || 0) * 0.50) / 1e6;
      const out = d.content?.find((c) => c.type === "tool_use")?.input?.items || [];
      return Object.fromEntries((Array.isArray(out) ? out : []).map((o) => [String(o.id), o]));
    } catch (e) { console.log("  ! " + e.message); await sleep(3000); }
  }
  return {};
}
const tr = {};
for (let i = 0; i < todo.length; i += 60) Object.assign(tr, await translate(todo.slice(i, i + 60)));
const items = found.map((s) => {
  const p = prev[s.kid], t = tr[s.kid], h = fnv(s.kname + "|" + s.cat);
  const n = { ko: s.kname }, c = { ko: s.cat };   // the name on the sign / Kakao ("성심당 본점"), not the company name ("로쏘 주식회사(성심당)")
  for (const l of Object.keys(LANGS)) { n[l] = (t && t[l]) || (p && p.h === h && p.n[l]) || ""; c[l] = (t && t["c_" + l]) || (p && p.h === h && p.c[l]) || ""; }
  const o = { id: s.kid, n, c, reg: s.name, lat: +s.lat.toFixed(6), lng: +s.lng.toFixed(6), a: s.addr, tel: s.tel || "", h };
  if (s.kto) o.kto = s.kto;
  return o;
}).sort((a, b) => a.lat - b.lat);
fs.writeFileSync(idxPath, JSON.stringify({ updated: new Date().toISOString().slice(0, 10), source: `data.go.kr ${PK} 소상공인시장진흥공단_전국 백년가게 지정리스트 현황 정보 · Kakao Map`, listed: list.length, items }));
console.log(`Published ${items.length} (named now: ${Object.keys(tr).length}/${todo.length}) · ~$${usd.toFixed(2)}`);
