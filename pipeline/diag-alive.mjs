// One-off: check the Kakao links end to end. (1) the restaurant Jay says is closed, (2) 40 KTO restaurants in 4 areas:
// what the app's server (/api/alive on dev, same code as production) answers, how often it answers "unknown" (Kakao not
// reached → the app keeps the row), and what Kakao itself returns from here. Names, verdicts and distances only.
import { alive, similar, core } from "../netlify/lib/alive.mjs";
const KEY = process.env.TOURAPI_KEY, KAKAO = process.env.KAKAO_REST_KEY;
const SITE = "https://dev--classy-puffpuff-3becd9.netlify.app";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(u, opt = {}, tries = 6) {
  for (let i = 0; i < tries; i++) { const t0 = Date.now();
    try { const r = await fetch(u, { ...opt, signal: AbortSignal.timeout(20000) }); return { r, ms: Date.now() - t0 }; }
    catch (e) { console.log(`  (retry ${i + 1}: ${e.cause?.code || e.message} ${u.split("?")[0]})`); await sleep(2000 * (i + 1)); } }
  return null;
}
const kto = async (op, q) => { const g = await get(`https://apis.data.go.kr/B551011/KorService2/${op}?${new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", ...q })}`);
  const it = g ? (await g.r.json())?.response?.body?.items?.item || [] : []; return [].concat(it); };
const rows = [];
for (const k of ["신가객잔", "노워즈", "라브리", "전주콩나물"]) for (const x of await kto("searchKeyword2", { keyword: k, contentTypeId: "39", numOfRows: "3", pageNo: "1" })) rows.push({ ...x, tag: k === "신가객잔" ? "JAY" : "OLD" });
for (const [la, lo] of [[37.5796, 126.9770], [37.5636, 126.9827], [37.2818, 127.0136], [35.8147, 127.1526]])   // 경복궁, 명동, 화성행궁, 전주한옥마을
  rows.push(...(await kto("locationBasedList2", { contentTypeId: "39", mapX: String(lo), mapY: String(la), radius: "1000", arrange: "E", numOfRows: "15", pageNo: "1" })));
console.log(`restaurants: ${rows.length}`);
// (A) the app's server
const q = rows.map((x) => [x.title, +x.mapy, +x.mapx]);
const srv = [];
for (let i = 0; i < q.length; i += 15) {
  const g = await get(`${SITE}/api/alive?q=${encodeURIComponent(JSON.stringify(q.slice(i, i + 15)))}&nocache=${Date.now()}`);
  const j = g ? await g.r.json() : { r: [] }; srv.push(...(j.r || [])); console.log(`  server batch ${i / 15 + 1}: ${g ? g.ms + " ms" : "failed"}`);
}
// (B) Kakao from here, with retries
const tally = { server: {}, here: {} };
for (let i = 0; i < rows.length; i++) {
  const x = rows[i], at = { lat: +x.mapy, lng: +x.mapx };
  let h = { s: "unknown" }; for (let k = 0; k < 4 && h.s === "unknown"; k++) { h = await alive(x.title, at, KAKAO); if (h.s === "unknown") await sleep(1500); }
  tally.server[srv[i]] = (tally.server[srv[i]] || 0) + 1; tally.here[h.s] = (tally.here[h.s] || 0) + 1;
  if (x.tag || srv[i] !== h.s || h.s === "gone") console.log(`${x.tag || "   "} ${x.title}: server=${srv[i]} here=${h.s}${h.kakao ? " (kakao: " + h.kakao + " " + h.m + " m)" : ""}${h.seen ? " (nearby: " + h.seen.join(", ") + ")" : ""}`);
}
console.log("TALLY", JSON.stringify(tally));
// (C) what Kakao lists around Jay's restaurant
for (const x of rows.filter((r) => r.tag === "JAY")) {
  const g = await get(`https://dapi.kakao.com/v2/local/search/keyword.json?size=15&sort=distance&x=${x.mapx}&y=${x.mapy}&radius=500&query=${encodeURIComponent(core(x.title))}`, { headers: { Authorization: `KakaoAK ${KAKAO}` } });
  const docs = g ? (await g.r.json()).documents || [] : [];
  console.log(`KAKAO for ${x.title}: ${docs.length} results`);
  for (const d of docs) console.log(`  ${d.place_name} | ${d.category_name} | ${d.distance} m | sim ${similar(x.title, d.place_name).toFixed(2)}`);
}
// (D) place fix (/api/place) for two palaces
for (const [n, la, lo] of [["화성행궁", 37.2818, 127.0136], ["경복궁", 37.5796, 126.9770]]) {
  const g = await get(`${SITE}/api/place?name=${encodeURIComponent(n)}&lat=${la}&lng=${lo}&nocache=${Date.now()}`);
  console.log(`PLACE ${n}: ${g ? g.ms + " ms " + (await g.r.text()).slice(0, 160) : "failed"}`);
}
