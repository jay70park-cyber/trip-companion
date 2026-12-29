// Weekly content check (stage 1) + new-content candidates (stage 3).   usage: node pipeline/monitor.mjs <data-worktree>
//
// Hand-written content (story/shop walks, local-show walks, hikes, islands) does not change by itself, but the world does.
// This finds what went stale and tells Jay on Telegram; it changes nothing in the app by itself, except one ① item:
// a "neighbour from the episode" that Kakao Map has not found for 2 weeks in a row goes on monitor/closed.json,
// and the next course build marks it "may have closed".
//
//   ② links      — every source link (stops, neighbours, hikes, islands). A link counts as broken only after 2 weekly
//                   failures in a row (one bad day is not news). 403/429 = the site blocks robots → not counted.
//   ② KTO        — contentids the walks point at: gone from KTO, or the KTO description changed.
//   ①② Kakao     — neighbours (shops from the episode) still on Kakao Map near their point.
//   ② recheck    — "recheck" dates written into a course/stop (a bridge still being built, a park opening…).
//   ③ candidates — new episodes of the local TV show (Naver news search; needs NAVER_CLIENT_ID/SECRET — NAVER API HUB Client ID/Secret, or old Developers keys)
//                   and new KTO travel courses (contentTypeId 25).
// Output: <data>/monitor/report.md, report.json, state.json, closed.json + a Telegram notice.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { notify } from "./notify.mjs";

const OUT = process.argv[2] || "out";
const MDIR = path.join(OUT, "monitor");
const KTO = process.env.TOURAPI_KEY || "";
const KAKAO = process.env.KAKAO_REST_KEY || "";
const NAVER_ID = process.env.NAVER_CLIENT_ID || "", NAVER_SECRET = process.env.NAVER_CLIENT_SECRET || "";
const SITE = process.env.SITE || "https://classy-puffpuff-3becd9.netlify.app"; // the app's site: its /api/ proxies reach KTO and Kakao
const TODAY = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); // Korea date
const REPO = "jay70park-cyber/trip-companion";
const CONF = JSON.parse(fs.readFileSync("pipeline/monitor-config.json", "utf8"));

fs.mkdirSync(MDIR, { recursive: true });
const readJ = (p, d) => { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch { return d; } };
const state = readJ(path.join(MDIR, "state.json"), {});
state.links ||= {}; state.kto ||= {}; state.kakao ||= {}; state.seenEpisodes ||= []; state.seenKtoCourses ||= null;
const hash = (s) => crypto.createHash("sha1").update(String(s || "")).digest("hex").slice(0, 12);
const ko = (x) => (x && typeof x === "object" ? x.ko || x.en || "" : String(x || ""));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const T0 = Date.now(), BUDGET_MS = 12 * 60e3; // link checks stop after 12 min; the rest waits for next week
const fetchT = (u, o = {}, ms = 15000) => Promise.race([
  fetch(u, { ...o, signal: AbortSignal.timeout(ms) }),
  new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms + 2000)),
]);

// ------------------------------------------------------------------ sources
const SRC = [];
for (const dir of ["stories", "shops"]) {
  for (const f of fs.readdirSync(path.join("pipeline", dir)).filter((f) => f.endsWith(".json") && !f.startsWith("_"))) {
    SRC.push({ kind: dir === "stories" ? "walk" : "shop", file: `pipeline/${dir}/${f}`, data: readJ(path.join("pipeline", dir, f), {}) });
  }
}
for (const [kind, file, key] of [["hike", "pipeline/hikes/mountains.json", "mountains"], ["island", "pipeline/islands/islands.json", "islands"]]) {
  for (const it of readJ(file, {})[key] || []) SRC.push({ kind, file, data: it });
}
const label = (s) => `${{ walk: "코스", shop: "쇼핑코스", hike: "산행", island: "섬" }[s.kind]} ${ko(s.data.name) || s.data.id}`;

// every {url} anywhere in an item, with where it sits
function urls(obj, where, acc = []) {
  if (Array.isArray(obj)) obj.forEach((x) => urls(x, where, acc));
  else if (obj && typeof obj === "object") {
    const here = obj.name && obj !== undefined && typeof obj.name === "object" && obj.name.ko ? ko(obj.name) : where;
    if (typeof obj.url === "string" && /^https?:/.test(obj.url)) acc.push({ url: obj.url, label: obj.label || "", where: here });
    for (const [k, v] of Object.entries(obj)) if (k !== "url") urls(v, here, acc);
  }
  return acc;
}

const issues = []; // {sev:"high"|"mid"|"info", type, item, text, url?}
const add = (sev, type, item, text, url) => issues.push({ sev, type, item, text, ...(url ? { url } : {}) });

// ------------------------------------------------------------------ ② links
async function checkUrl(u) {
  try {
    const r = await fetchT(u, { redirect: "follow", headers: { "user-agent": "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36", "accept-language": "ko,en" } }, 12000);
    r.body?.cancel().catch(() => {}); // don't wait for the page itself
    return r.status;
  } catch { return 0; }
}
async function pool(items, n, fn) { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const x = items[i++]; await fn(x); } })); }

const linkMap = new Map();
for (const s of SRC) for (const u of urls(s.data, ko(s.data.name))) {
  if (!linkMap.has(u.url)) linkMap.set(u.url, { ...u, items: new Set() });
  linkMap.get(u.url).items.add(label(s));
}
console.log(`▶ links: ${linkMap.size}`);
let linkOk = 0, linkBlocked = 0;
let linkSkipped = 0;
await pool([...linkMap.values()], 10, async (L) => {
  if (Date.now() - T0 > BUDGET_MS) { linkSkipped++; return; } // keep last week's state for these
  let st = await checkUrl(L.url);
  if (st === 0 || st >= 500) { await sleep(3000); st = await checkUrl(L.url); }
  const prev = state.links[L.url] || {};
  const bad = st === 0 || (st >= 400 && st !== 403 && st !== 429 && st !== 401);
  if (st === 403 || st === 429 || st === 401) linkBlocked++;
  // count failing DAYS, not runs (several runs on one day = one failure)
  const days = bad ? [...new Set([...(prev.days || []), TODAY])].slice(-8) : [];
  state.links[L.url] = { status: st, days, checked: TODAY };
  if (!bad) { linkOk++; return; }
  const n = days.length, lab = ko(L.label);
  // no answer at all (status 0) is often a Korean public site refusing overseas servers (GitHub runs in the US):
  // listed for reference, not counted as "to check". A real error code (404, 410…) is counted.
  if (n >= 2) add(st === 0 ? "info" : "high", "link", [...L.items].join(", "),
    `출처 링크 ${st === 0 ? "응답 없음(해외 서버 차단일 수 있음)" : "오류 " + st} (${n}회 연속 점검) — ${L.where}${lab ? " · " + lab : ""}`, L.url);
});
for (const u of Object.keys(state.links)) if (!linkMap.has(u)) delete state.links[u];
console.log(`  links ok ${linkOk}, blocked ${linkBlocked}, skipped ${linkSkipped}, ${Math.round((Date.now() - T0) / 1000)} s`); // link removed from the content

// ------------------------------------------------------------------ ② KTO
async function kto(service, op, params) {
  // 12/29: data.go.kr often refuses GitHub's servers (12/23, 12/28: 0 of 32 checked) → ask through the app's own site first, then directly
  const p = { MobileOS: "ETC", MobileApp: "KTrip", _type: "json", ...params };
  const urls = [`${SITE}/api/tour/${service}/${op}?${new URLSearchParams(p)}`, ...(KTO ? [`https://apis.data.go.kr/B551011/${service}/${op}?${new URLSearchParams({ serviceKey: KTO, ...p })}`] : [])];
  let err = "";
  for (let i = 0; i < 2; i++) for (const u of urls) {
    try { const j = await (await fetchT(u)).json(); if (j?.response?.body) return j.response.body; err = "no body"; }
    catch (e) { err = e.cause?.code || e.message; }
    await sleep(1000);
  }
  console.log(`  ⚠ KTO ${op}: ${err}`);
  return null;
}
const ktoIds = new Map();
for (const s of SRC) for (const id of s.data.places || []) {
  if (!ktoIds.has(String(id))) ktoIds.set(String(id), new Set());
  ktoIds.get(String(id)).add(label(s));
}
let ktoChecked = 0, ktoFails = 0;
{
  console.log(`▶ KTO ids: ${ktoIds.size}`);
  for (const [id, items] of ktoIds) {
    const b = await kto("KorService2", "detailCommon2", { contentId: id });
    if (!b) { if (!ktoChecked && ++ktoFails >= 3) break; continue; } // API down: don't wait for all of them
    ktoChecked++;
    let it = b.items?.item; it = Array.isArray(it) ? it[0] : it;
    const prev = state.kto[id];
    if (!it) { add("high", "kto", [...items].join(", "), `관광공사에서 항목이 사라짐 (contentid ${id}${prev?.title ? " · " + prev.title : ""})`); continue; }
    const h = hash(it.overview), title = it.title || "";
    if (prev && prev.h !== h) add("mid", "kto", [...items].join(", "), `관광공사 설명이 바뀜 — ${title} (${id}): 코스 문장과 맞는지 확인`, `https://korean.visitkorea.or.kr/detail/ms_detail.do?cotid=&contentid=${id}`);
    if (prev && prev.title && prev.title !== title) add("mid", "kto", [...items].join(", "), `관광공사 이름이 바뀜: ${prev.title} → ${title} (${id})`);
    state.kto[id] = { h, title, checked: TODAY };
    await sleep(150);
  }
}

// 12/29: "0 checked" used to look like "nothing wrong" — say plainly what could not be checked
if (ktoChecked < ktoIds.size) add(ktoChecked ? "mid" : "high", "unchecked", "점검 못 함", `관광공사 항목 ${ktoIds.size}개 중 ${ktoIds.size - ktoChecked}개를 확인하지 못함 (서버 응답 없음)`);

// ------------------------------------------------------------------ ①② Kakao: neighbours from the episode
const norm = (s) => String(s || "").replace(/[\s·().,\-]/g, "").toLowerCase();
async function kakaoNear(q, lat, lng) {
  const qs = new URLSearchParams({ query: q, x: String(lng), y: String(lat), radius: "700", sort: "distance", size: "15" });
  try { const r = await fetchT(`https://dapi.kakao.com/v2/local/search/keyword.json?${qs}`, { headers: { Authorization: `KakaoAK ${KAKAO}` } }); if (!r.ok) { console.log("  ⚠ Kakao", r.status); return null; } return (await r.json()).documents || []; }
  catch (e) { console.log("  ⚠ Kakao", e.cause?.code || e.message); return null; }
}
// the same question through the app's site ("ok" | "gone" | "unknown"), when Kakao can't be reached from here
async function aliveViaSite(q, lat, lng) {
  try { const r = await fetchT(`${SITE}/api/alive?q=${encodeURIComponent(JSON.stringify([[q, lat, lng]]))}`); const j = await r.json(); return [].concat(j?.r ?? j?.result ?? j)[0] || "unknown"; }
  catch { return "unknown"; }
}
const closed = [];
let nbChecked = 0, nbTotal = 0;
console.log("▶ Kakao neighbours");
{
  const seen = new Set();
  for (const s of SRC) for (const nb of s.data.neighbours || []) {
    if (!nb.lat || !nb.lng) continue;
    const full = ko(nb.name), key = `${full}@${nb.lat},${nb.lng}`;
    if (seen.has(key)) continue; seen.add(key); nbTotal++;
    // the shop name: the part in brackets when there is one ("백미리 어촌계 식당 (사계절)" → "사계절")
    const inner = (full.match(/\(([^)]+)\)/) || [])[1];
    const names = [inner, full.replace(/\s*\([^)]*\)/g, "")].filter(Boolean);
    let docs = null, hit = null;
    for (const q of names) {
      docs = KAKAO ? await kakaoNear(q, nb.lat, nb.lng) : null;
      if (docs === null) { const a = await aliveViaSite(q, nb.lat, nb.lng); if (a === "ok") { docs = []; hit = { id: null }; break; } if (a === "gone") { docs = []; continue; } break; }
      hit = docs.find((d) => norm(d.place_name).includes(norm(q)) || norm(q).includes(norm(d.place_name)));
      if (hit) break;
      await sleep(120);
    }
    if (docs === null) continue; // Kakao down: try next week
    nbChecked++;
    const prev = state.kakao[key] || { miss: 0 };
    const miss = hit ? 0 : (prev.miss || 0) + 1;
    state.kakao[key] = { miss, id: hit?.id || prev.id || null, checked: TODAY };
    if (miss >= 2) { closed.push({ name: full, lat: nb.lat, lng: nb.lng, since: prev.since || TODAY }); state.kakao[key].since = prev.since || TODAY; add("mid", "closed", label(s), `방송 이웃 가게가 카카오맵에서 ${miss}주째 안 보임 → 앱에 "폐업 추정" 표시: ${full}`); }
    else if (miss === 1) add("info", "closed", label(s), `방송 이웃 가게를 카카오맵에서 못 찾음 (다음 주 한 번 더 확인): ${full}`);
  }
}
if (nbChecked < nbTotal) add(nbChecked ? "mid" : "high", "unchecked", "점검 못 함", `방송 이웃 가게 ${nbTotal}곳 중 ${nbTotal - nbChecked}곳의 영업 여부를 확인하지 못함`);
fs.writeFileSync(path.join(MDIR, "closed.json"), JSON.stringify({ updated: TODAY, closed }, null, 1) + "\n");

// ------------------------------------------------------------------ ② recheck dates
function rechecks(obj, where, acc = []) {
  if (Array.isArray(obj)) obj.forEach((x) => rechecks(x, where, acc));
  else if (obj && typeof obj === "object") {
    const here = obj.name && typeof obj.name === "object" && obj.name.ko ? ko(obj.name) : where;
    for (const r of [].concat(obj.recheck || [])) if (r && r.date) acc.push({ ...r, where: here });
    for (const [k, v] of Object.entries(obj)) if (k !== "recheck") rechecks(v, here, acc);
  }
  return acc;
}
const upcoming = [];
for (const s of SRC) for (const r of rechecks(s.data, ko(s.data.name))) {
  if (r.date <= TODAY) add("high", "recheck", label(s), `다시 확인할 날짜 지남 (${r.date}) — ${r.where}: ${ko(r.note)}`, r.url);
  else upcoming.push({ date: r.date, item: label(s), note: ko(r.note) });
}

// ------------------------------------------------------------------ ③ candidates
const cands = [];
console.log("▶ candidates");
// (a) new episodes of the local TV show (Naver news search)
const done = new Set([...(CONF.localEpisodesDone || []), ...(CONF.localEpisodesSkipped || [])].map(Number));
if (!NAVER_ID || !NAVER_SECRET) add("info", "setup", "-", "NAVER_CLIENT_ID/SECRET 없음 — 새 방송 회차 찾기를 건너뜀");
else {
  const eps = new Map(); let showHits = 0, fetched = 0;
  for (const q of CONF.showQueries || ["동네 한 바퀴"]) {
    const qs = new URLSearchParams({ query: q, display: "50", sort: "date" });
    let items = [];
    // 12/23: new search keys come from NAVER API HUB (Naver Cloud); old Developers-center keys work until 2027-06-30.
    // Same secret names for both: try API HUB first, then the old endpoint.
    for (const [url, hd] of [
      [`https://naverapihub.apigw.ntruss.com/search/v1/news?${qs}`, { "X-NCP-APIGW-API-KEY-ID": NAVER_ID, "X-NCP-APIGW-API-KEY": NAVER_SECRET }],
      [`https://openapi.naver.com/v1/search/news.json?${qs}`, { "X-Naver-Client-Id": NAVER_ID, "X-Naver-Client-Secret": NAVER_SECRET }],
    ]) {
      try { const r = await fetchT(url, { headers: hd }); if (r.ok) { items = (await r.json()).items || []; fetched += items.length; break; } console.log("⚠ Naver", new URL(url).host, r.status); } catch {}
    }
    for (const it of items) {
      const title = String(it.title || "").replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&#39;/g, "'");
      if (!/동네\s*한\s*바퀴/.test(title + it.description)) continue;
      const m = (title + " " + it.description).match(/(\d{3,4})\s*회/);
      showHits++;
      if (!m) continue;
      const ep = +m[1];
      if (done.has(ep) || ep < (CONF.minEpisode || 0)) continue;
      if (!eps.has(ep)) eps.set(ep, { ep, titles: [], links: [] });
      const e = eps.get(ep); if (e.titles.length < 2) { e.titles.push(title); e.links.push(it.originallink || it.link); }
    }
  }
  console.log(`  Naver news: ${fetched} articles, ${showHits} about the show, episodes ${[...eps.keys()].join(",") || "none new"}`);
  if (!fetched) add("mid", "unchecked", "점검 못 함", "새 방송 회차 찾기: 네이버 뉴스 검색이 응답하지 않음");
  for (const e of [...eps.values()].sort((a, b) => b.ep - a.ep)) {
    const isNew = !state.seenEpisodes.includes(e.ep);
    cands.push({ type: "episode", isNew, ep: e.ep, title: e.titles[0], url: e.links[0] });
    if (isNew) state.seenEpisodes.push(e.ep);
  }
}
// (b) new KTO travel courses (contentTypeId 25), newest first
{
  const b = await kto("KorService2", "areaBasedList2", { contentTypeId: "25", arrange: "R", numOfRows: "40", pageNo: "1" });
  let items = b?.items?.item || []; items = Array.isArray(items) ? items : [items];
  if (items.length) {
    const first = state.seenKtoCourses === null;
    const seen = new Set(state.seenKtoCourses || []);
    for (const it of items) {
      if (seen.has(String(it.contentid))) continue;
      if (!first) cands.push({ type: "ktoCourse", isNew: true, id: it.contentid, title: it.title, area: it.addr1 || "", url: `https://korean.visitkorea.or.kr/detail/ms_detail.do?contentid=${it.contentid}` });
      seen.add(String(it.contentid));
    }
    state.seenKtoCourses = [...seen].slice(-400);
    if (first) add("info", "setup", "-", `관광공사 여행코스 기준선 저장 (${items.length}건) — 다음 주부터 새 코스만 알림`);
  }
}

// ------------------------------------------------------------------ report
const sevOrder = { high: 0, mid: 1, info: 2 };
issues.sort((a, b) => sevOrder[a.sev] - sevOrder[b.sev]);
const need = issues.filter((i) => i.sev !== "info");
const newCands = cands.filter((c) => c.isNew);
const icon = { high: "🔴", mid: "🟠", info: "⚪" };
const md = [
  `# K-Trip 주간 점검 — ${TODAY}`, "",
  `- 확인 필요: **${need.length}건** (🔴 ${issues.filter((i) => i.sev === "high").length} · 🟠 ${issues.filter((i) => i.sev === "mid").length})`,
  `- 점검 범위: 링크 ${linkMap.size}개 (정상 ${linkOk - linkBlocked}, 로봇 차단 ${linkBlocked}${linkSkipped ? `, 시간 부족으로 다음 주 ${linkSkipped}` : ""}) · 관광공사 항목 ${ktoChecked}/${ktoIds.size} · 방송 이웃 가게 ${nbChecked}/${nbTotal}`,
  `- 새 후보: ${newCands.length}건`, "",
  "## 확인 필요", ...(need.length ? need.map((i) => `- ${icon[i.sev]} [${i.item}] ${i.text}${i.url ? ` — ${i.url}` : ""}`) : ["- 없음"]), "",
  "## 새 콘텐츠 후보", ...(cands.length ? cands.map((c) => c.type === "episode" ? `- ${c.isNew ? "🆕 " : ""}방송 ${c.ep}회 — ${c.title} — ${c.url}` : `- 🆕 관광공사 여행코스: ${c.title} (${c.area}) — ${c.url}`) : ["- 없음"]), "",
  "## 다가오는 재확인 날짜", ...(upcoming.length ? upcoming.sort((a, b) => a.date.localeCompare(b.date)).map((u) => `- ${u.date} [${u.item}] ${u.note}`) : ["- 없음"]), "",
  "## 참고 (확인 필요에 넣지 않음)", ...(issues.filter((i) => i.sev === "info").map((i) => `- ⚪ ${i.item !== "-" ? `[${i.item}] ` : ""}${i.text}${i.url ? ` — ${i.url}` : ""}`)), "",
];
fs.writeFileSync(path.join(MDIR, "report.md"), md.join("\n"));
fs.writeFileSync(path.join(MDIR, "report.json"), JSON.stringify({ date: TODAY, issues, candidates: cands, upcoming }, null, 1) + "\n");
fs.writeFileSync(path.join(MDIR, "state.json"), JSON.stringify(state, null, 1) + "\n");
console.log(md.join("\n"));

const top = need.slice(0, 8).map((i) => `${icon[i.sev]} ${i.text.slice(0, 110)}`);
const candLines = newCands.slice(0, 6).map((c) => c.type === "episode" ? `🆕 방송 ${c.ep}회 — ${c.title.slice(0, 60)}` : `🆕 관광공사 코스: ${c.title}`);
const msg = [
  `📋 K-Trip 주간 점검 (${TODAY})`,
  need.length ? `확인 필요 ${need.length}건` : "✅ 확인할 것 없음",
  ...top, ...(need.length > 8 ? [`… 외 ${need.length - 8}건`] : []),
  ...(candLines.length ? ["", `새 후보 ${newCands.length}건`, ...candLines] : []),
  ...(upcoming.length ? ["", `다음 재확인: ${upcoming[0].date} ${upcoming[0].note.slice(0, 50)}`] : []),
  "", `전체 리포트: https://github.com/${REPO}/blob/data/monitor/report.md`,
  need.length || newCands.length ? "처리하려면 Claude에게 \"점검 리포트 처리해줘\"라고 하세요." : "",
].filter((x, i, a) => !(x === "" && a[i - 1] === ""));
if (process.env.NOTIFY !== "0" && !(await notify(msg.join("\n").trim()))) console.log("::warning::Telegram notice was NOT sent — see the log above");
