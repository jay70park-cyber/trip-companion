// One-off: look closer at the restaurants the open-check flagged
const K = process.env.KAKAO_REST_KEY;
const R = 6371000, rad = Math.PI / 180;
const dist = (a, b) => { const dLa = (b.lat - a.lat) * rad, dLo = (b.lng - a.lng) * rad; const s = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLo / 2) ** 2; return Math.round(2 * R * Math.asin(Math.sqrt(s))); };
const KEY = process.env.TOURAPI_KEY;
for (const w of ["라브리", "전주콩나물해장국", "길복정", "해운대일품대구탕", "No Words"]) {
  const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", keyword: w, contentTypeId: "39", numOfRows: "2", pageNo: "1", arrange: "A" });
  const it = (await (await fetch(`https://apis.data.go.kr/B551011/KorService2/searchKeyword2?${qs}`)).json())?.response?.body?.items?.item;
  const x = (Array.isArray(it) ? it : it ? [it] : [])[0]; if (!x) { console.log("KTO none", w); continue; }
  const at = { lat: +x.mapy, lng: +x.mapx };
  console.log(`== ${w} | KTO ${x.addr1} ${x.addr2 || ""} tel ${x.tel || ""} modified ${x.modifiedtime}`);
  for (const q of [w, x.addr1]) {
    const j = await (await fetch(`https://dapi.kakao.com/v2/local/search/keyword.json?size=5&sort=distance&x=${at.lng}&y=${at.lat}&radius=2000&query=${encodeURIComponent(q)}`, { headers: { Authorization: `KakaoAK ${K}` } })).json();
    for (const d of j.documents || []) console.log(`   [${q.slice(0, 12)}] ${d.place_name} | ${d.category_name} | ${dist(at, { lat: +d.y, lng: +d.x })} m | ${d.road_address_name}`);
  }
  const c = await (await fetch(`https://dapi.kakao.com/v2/local/search/category.json?category_group_code=FD6&size=5&sort=distance&x=${at.lng}&y=${at.lat}&radius=40`, { headers: { Authorization: `KakaoAK ${K}` } })).json();
  for (const d of c.documents || []) console.log(`   [food≤40m] ${d.place_name} | ${dist(at, { lat: +d.y, lng: +d.x })} m`);
}
