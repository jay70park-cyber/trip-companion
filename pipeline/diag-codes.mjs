// temporary (12/18): which KTO entries are walking routes? (여행코스 25 + keyword search)
const KEY = process.env.TOURAPI_KEY; const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function kto(op, q) {
  const u = `https://apis.data.go.kr/B551011/KorService2/${op}?${new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", ...q })}`;
  for (let i = 0; i < 5; i++) { try { const r = await fetch(u, { signal: AbortSignal.timeout(30000) }); const j = await r.json(); return { total: j.response.body.totalCount, items: [].concat(j.response.body.items?.item || []) }; } catch (e) { console.log("  retry", op, e.cause?.code || e.message); await sleep(3000 * (i + 1)); } }
  return { total: -1, items: [] };
}
// 1) all 여행코스 (type 25), walking courses (new classification lclsSystm2 C0115)
let all = [];
for (const pg of ["1", "2"]) { const c = await kto("areaBasedList2", { contentTypeId: "25", numOfRows: "1000", pageNo: pg, arrange: "O" }); all = all.concat(c.items); }
const walk = all.filter((x) => x.cat2 === "C0115" || x.lclsSystm2 === "C0115");
console.log("== type25", all.length, "walking", walk.length);
for (const x of walk) {
  const d = await kto("detailInfo2", { contentId: x.contentid, contentTypeId: "25", numOfRows: "30", pageNo: "1" });
  const c = await kto("detailIntro2", { contentId: x.contentid, contentTypeId: "25", numOfRows: "1", pageNo: "1" });
  const it = c.items[0] || {};
  console.log(`S | ${x.contentid} | ${x.title} | ${x.lDongRegnCd || x.areacode}-${x.lDongSignguCd || x.sigungucode} | ${x.mapy},${x.mapx} | ${it.distance || "?"} | ${it.taketime || "?"} | ${d.items.length} | ${d.items.map((s) => s.subname).join(" > ").slice(0, 260)}`);
  await sleep(120);
}
// 2) keyword search for program/route-like entries
for (const k of ["골목", "투어", "산책길", "둘레길 코스", "도보 코스", "걷는 길", "옛길"]) {
  const r = await kto("searchKeyword2", { keyword: k, numOfRows: "200", pageNo: "1", arrange: "O" });
  console.log(`== kw "${k}": ${r.total}`);
  for (const x of r.items.slice(0, 60)) console.log(`K | ${k} | ${x.contentid} | ${x.contenttypeid} | ${x.title} | ${String(x.addr1 || "").slice(0, 20)}`);
  await sleep(200);
}
