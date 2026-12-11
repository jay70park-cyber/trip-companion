// One-off: find the Bakjido lavender garden (and Banwoldo's moon bridge) in TMAP / KTO / OpenStreetMap.
const KEY = process.env.TOURAPI_KEY, TMAP = process.env.TMAP_KEY;
const words = ["박지도라벤더정원", "박지도 라벤더정원", "라벤더정원", "박지도 라벤더", "퍼플섬 라벤더", "라벤더 정원 신안", "퍼플섬 라벤더정원", "문브릿지", "퍼플섬 문브릿지", "반월도 문브릿지", "반월도 아스타정원", "박지도 선착장", "박지도마을", "반월도마을"];
for (const w of words) {
  console.log(`== "${w}"`);
  try {
    const j = await (await fetch(`https://apis.openapi.sk.com/tmap/pois?version=1&count=8&reqCoordType=WGS84GEO&resCoordType=WGS84GEO&centerLat=34.71&centerLon=126.12&radius=20&searchKeyword=${encodeURIComponent(w)}`, { headers: { appKey: TMAP, Accept: "application/json" } })).json();
    for (const x of j?.searchPoiInfo?.pois?.poi || []) console.log(`   TMAP ${x.name} | ${(+x.noorLat).toFixed(5)},${(+x.noorLon).toFixed(5)} | ${x.upperAddrName} ${x.middleAddrName} ${x.lowerAddrName} ${x.detailAddrName || ""}`);
  } catch (e) { console.log("   TMAP err", e.message); }
  try {
    const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", keyword: w, numOfRows: "8", pageNo: "1", arrange: "A" });
    const it = (await (await fetch(`https://apis.data.go.kr/B551011/KorService2/searchKeyword2?${qs}`)).json())?.response?.body?.items?.item;
    for (const x of Array.isArray(it) ? it : it ? [it] : []) console.log(`   KTO ${x.title} | ${x.mapy},${x.mapx} | ${x.addr1}`);
  } catch (e) {}
  try {
    const j = await (await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=kr&q=${encodeURIComponent(w)}`, { headers: { "User-Agent": "KTripCompanion-diag/1.0 (ktrip.help@gmail.com)" } })).json();
    for (const x of j) console.log(`   OSM ${x.display_name.slice(0, 50)} | ${(+x.lat).toFixed(5)},${(+x.lon).toFixed(5)} | ${x.type}`);
  } catch (e) {}
  await new Promise((r) => setTimeout(r, 1100));
}
