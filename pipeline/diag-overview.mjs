// One-off: is KTO's location search sparse around Sokcho, and does the area list (by region code) do better?
const KEY = process.env.TOURAPI_KEY;
async function call(sv, op, p) {
  const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", ...p });
  const t = await (await fetch(`https://apis.data.go.kr/B551011/${sv}/${op}?${qs}`)).text();
  try { const b = JSON.parse(t)?.response?.body; const it = b?.items?.item; return { items: Array.isArray(it) ? it : it ? [it] : [], total: b?.totalCount, raw: t.slice(0, 160) }; } catch { return { items: [], total: null, raw: t.slice(0, 200) }; }
}
const d = await call("KorService2", "detailCommon2", { contentId: "2774493" });
const c = d.items[0] || {};
console.log("detail:", JSON.stringify({ areacode: c.areacode, sigungucode: c.sigungucode, lDongRegnCd: c.lDongRegnCd, lDongSignguCd: c.lDongSignguCd, mapx: c.mapx, mapy: c.mapy }));
for (const [lat, lng, r, n] of [[38.2045, 128.5903, 3000, "Sokcho center"], [37.5796, 126.9770, 3000, "Gyeongbokgung"], [38.2045, 128.5903, 20000, "Sokcho 20 km"]]) {
  const x = await call("KorService2", "locationBasedList2", { mapX: String(lng), mapY: String(lat), radius: String(r), numOfRows: "10", pageNo: "1", arrange: "E" });
  console.log(`locationBasedList2 ${n}: total ${x.total} · first: ${x.items.slice(0, 3).map((i) => i.title + " " + Math.round(i.dist) + "m").join(" | ")}`);
}
for (const p of [{ areaCode: "32", sigunguCode: "5" }, { lDongRegnCd: c.lDongRegnCd || "51", lDongSignguCd: c.lDongSignguCd || "210" }]) {
  const x = await call("KorService2", "areaBasedList2", { ...p, numOfRows: "1000", pageNo: "1", arrange: "C" });
  const has = x.items.some((i) => String(i.contentid) === "2774493");
  console.log(`areaBasedList2 ${JSON.stringify(p)}: total ${x.total}, returned ${x.items.length}, includes 칠성조선소: ${has} ${x.total == null ? x.raw : ""}`);
}
const e = await call("EngService2", "locationBasedList2", { mapX: "128.5903", mapY: "38.2045", radius: "3000", numOfRows: "10", pageNo: "1", arrange: "E" });
console.log(`EngService2 locationBasedList2 Sokcho 3 km: total ${e.total}`);
