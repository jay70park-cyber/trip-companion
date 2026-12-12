// One-off: why do Korean and English "Temples" differ (same point, 10 km)? (point: Dongtan station area)
const KEY = process.env.TOURAPI_KEY;
async function go(sv, op, p) {
  const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", ...p });
  const j = await (await fetch(`https://apis.data.go.kr/B551011/${sv}/${op}?${qs}`)).json().catch(() => null);
  const b = j?.response?.body; const it = b?.items?.item; return { n: b?.totalCount, items: Array.isArray(it) ? it : it ? [it] : [] };
}
const at = { mapX: "127.0700", mapY: "37.2250" };
for (const [sv, t] of [["KorService2", "12"], ["EngService2", "76"]]) {
  const r = await go(sv, "locationBasedList2", { ...at, radius: "10000", contentTypeId: t, numOfRows: "1000", pageNo: "1", arrange: "E" });
  console.log(`== ${sv} type ${t} within 10 km: total=${r.n} got=${r.items.length}`);
  r.items.forEach((x, i) => { if (/사|암|temple|hermitage|궐리|shrine/i.test(x.title) && !/회사|공사|여행사/.test(x.title)) console.log(`   #${i + 1} ${x.title} | ${Math.round(+x.dist)} m | cat3=${x.cat3 || ""} l1=${x.lclsSystm1 || ""} l2=${x.lclsSystm2 || ""} l3=${x.lclsSystm3 || ""}`); });
}
for (const w of ["반야사", "용주사", "궐리사", "봉녕사", "만의사", "보구정사"]) {
  const r = await go("KorService2", "searchKeyword2", { keyword: w, numOfRows: "3", pageNo: "1", arrange: "A" });
  for (const x of r.items) console.log(`KW ${w} → ${x.title} | type ${x.contenttypeid} | cat3=${x.cat3 || ""} l3=${x.lclsSystm3 || ""} | ${x.addr1}`);
}
