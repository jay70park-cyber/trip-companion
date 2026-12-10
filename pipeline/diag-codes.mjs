// One-off: (1) can KTO list every island nationwide by class? (2) where do KTO, TMAP and OpenStreetMap put each guide point?
const KEY = process.env.TOURAPI_KEY, TMAP = process.env.TMAP_KEY;
async function call(sv, op, p) {
  const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", ...p });
  const t = await (await fetch(`https://apis.data.go.kr/B551011/${sv}/${op}?${qs}`)).text();
  try { const j = JSON.parse(t); const it = j?.response?.body?.items?.item; return { n: j?.response?.body?.totalCount, items: Array.isArray(it) ? it : it ? [it] : [] }; } catch { console.log("raw", op, t.slice(0, 200)); return { items: [] }; }
}
const words = ["가평나루", "남이섬선착장", "남이섬 매표소", "메타세쿼이아", "남이섬 메타세쿼이아길", "남이나루", "용유역", "무의도입구", "소무의인도교", "소무의도", "광명항", "하나개해상관광탐방로", "실미도해수욕장", "실미도유원지", "무의대교", "퍼플섬매표소", "문브릿지", "반월도 매표소", "박지도선착장", "외도보타니아 선착장", "성산포항"];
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
