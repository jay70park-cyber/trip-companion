// One-off: (1) can KTO list every island nationwide by class? (2) where do KTO, TMAP and OpenStreetMap put each guide point?
const KEY = process.env.TOURAPI_KEY, TMAP = process.env.TMAP_KEY;
async function call(sv, op, p) {
  const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", ...p });
  const t = await (await fetch(`https://apis.data.go.kr/B551011/${sv}/${op}?${qs}`)).text();
  try { const j = JSON.parse(t); const it = j?.response?.body?.items?.item; return { n: j?.response?.body?.totalCount, items: Array.isArray(it) ? it : it ? [it] : [] }; } catch { console.log("raw", op, t.slice(0, 200)); return { items: [] }; }
}
for (const [sv, p] of [["KorService2", { lclsSystm1: "NA", lclsSystm2: "NA02", lclsSystm3: "NA020500" }], ["EngService2", { lclsSystm1: "NA", lclsSystm2: "NA02", lclsSystm3: "NA020500" }], ["KorService2", { cat1: "A01", cat2: "A0101", cat3: "A01011300" }], ["EngService2", { cat1: "A01", cat2: "A0101", cat3: "A01011300" }]]) {
  const r = await call(sv, "areaBasedList2", { ...p, numOfRows: "1000", pageNo: "1", arrange: "A" });
  console.log(`== ${sv} ${JSON.stringify(p)} total=${r.n} got=${r.items.length}`);
  for (const x of r.items.slice(0, 400)) console.log(`   ${x.title} | ${x.mapy},${x.mapx} | ${x.lclsSystm3 || ""} ${x.cat3 || ""} | ${x.contentid} | img:${x.firstimage ? 1 : 0}`);
}
const words = ["박지도", "반월도", "퍼플교", "퍼플섬", "라벤더", "박지도라벤더정원", "반월도 아스타", "우도봉", "서빈백사", "하고수동", "외도보타니아", "남이섬", "무의도", "실미도", "하나개해수욕장", "교동도", "대룡시장", "가파도", "소매물도", "등대섬", "덕적도"];
for (const w of words) {
  const r = await call("KorService2", "searchKeyword2", { keyword: w, numOfRows: "8", pageNo: "1", arrange: "A" });
  console.log(`== KTO "${w}"`); for (const x of r.items) console.log(`   ${x.title} | ${x.mapy},${x.mapx} | ${x.addr1}`);
  try {
    const u = `https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=kr&q=${encodeURIComponent(w)}`;
    const j = await (await fetch(u, { headers: { "User-Agent": "KTripCompanion-diag/1.0 (ktrip.help@gmail.com)" } })).json();
    for (const x of j) console.log(`   OSM ${x.display_name.slice(0, 60)} | ${(+x.lat).toFixed(5)},${(+x.lon).toFixed(5)} | ${x.type}`);
  } catch (e) { console.log("   OSM err", e.message); }
  await new Promise((r) => setTimeout(r, 1100));
}
