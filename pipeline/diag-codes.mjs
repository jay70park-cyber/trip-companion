// temporary (12/18): which KTO entries are walking routes? (여행코스 25 + keyword search)
const KEY = process.env.TOURAPI_KEY; const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function kto(op, q) {
  const u = `https://apis.data.go.kr/B551011/KorService2/${op}?${new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", ...q })}`;
  for (let i = 0; i < 5; i++) { try { const r = await fetch(u, { signal: AbortSignal.timeout(30000) }); const j = await r.json(); return { total: j.response.body.totalCount, items: [].concat(j.response.body.items?.item || []) }; } catch (e) { console.log("  retry", op, e.cause?.code || e.message); await sleep(3000 * (i + 1)); } }
  return { total: -1, items: [] };
}
// 1) all 여행코스 (type 25), grouped by category
const c = await kto("areaBasedList2", { contentTypeId: "25", numOfRows: "1000", pageNo: "1", arrange: "O" });
console.log("== type25 total", c.total, "got", c.items.length);
const by = {}; for (const x of c.items) (by[x.cat2 + "/" + (x.lclsSystm2 || "")] ||= []).push(x);
for (const [k, v] of Object.entries(by)) console.log("  ", k, v.length);
const walk = c.items.filter((x) => x.cat2 === "C0115");
console.log("== 도보코스 C0115:", walk.length);
for (const x of walk) console.log(`W | ${x.contentid} | ${x.title} | ${x.areacode}-${x.sigungucode} | ${x.mapy},${x.mapx} | ${x.firstimage ? "img" : "-"}`);
// stops of each walking course
for (const x of walk) {
  const d = await kto("detailInfo2", { contentId: x.contentid, contentTypeId: "25", numOfRows: "30", pageNo: "1" });
  console.log(`S | ${x.contentid} | ${x.title} | ${d.items.length} stops | ${d.items.map((s) => s.subname).join(" > ").slice(0, 300)}`);
  await sleep(150);
}
// 2) keyword search for program/route-like entries
for (const k of ["골목여행", "골목투어", "도보여행", "도보투어", "걷기여행", "역사길", "성곽길", "탐방로", "해설사", "투어 프로그램", "야행", "스탬프투어", "올레"]) {
  const r = await kto("searchKeyword2", { keyword: k, numOfRows: "200", pageNo: "1", arrange: "O" });
  console.log(`== kw "${k}": ${r.total}`);
  for (const x of r.items.slice(0, 60)) console.log(`K | ${k} | ${x.contentid} | ${x.contenttypeid} | ${x.title} | ${String(x.addr1 || "").slice(0, 20)}`);
  await sleep(200);
}
