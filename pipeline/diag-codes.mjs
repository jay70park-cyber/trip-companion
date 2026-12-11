// One-off: (1) can KTO list every island nationwide by class? (2) where do KTO, TMAP and OpenStreetMap put each guide point?
const KEY = process.env.TOURAPI_KEY, TMAP = process.env.TMAP_KEY;
async function call(sv, op, p) {
  const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", ...p });
  const t = await (await fetch(`https://apis.data.go.kr/B551011/${sv}/${op}?${qs}`)).text();
  try { const j = JSON.parse(t); const it = j?.response?.body?.items?.item; return { n: j?.response?.body?.totalCount, items: Array.isArray(it) ? it : it ? [it] : [] }; } catch { console.log("raw", op, t.slice(0, 200)); return { items: [] }; }
}
const words = ["운진항", "마라도", "마라도 국토최남단비", "송악산항", "산이수동항", "비양도", "비양봉", "한림항 도선대합실", "비양도선착장", "통영항여객선터미널", "통영여객선터미널", "소매물도선착장", "망태봉", "제승당", "한산도", "제승당선착장", "전곡항", "서해랑 제부도해상케이블카", "제부도", "제부도 매바위", "제부도해수욕장", "제부도 바닷길", "가파도선착장", "가파도 상동포구"];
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
