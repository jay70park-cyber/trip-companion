// One-off: is the Kakao key working, and where does Kakao put the Bakjido lavender garden and the Purple Island spots?
const K = process.env.KAKAO_REST_KEY || "";
console.log("kakao key present:", !!K);
const words = ["박지도라벤더정원", "박지도 라벤더", "퍼플섬 라벤더", "박지도", "반월도", "퍼플교", "문브릿지", "퍼플섬 매표소", "반월도 아스타"];
for (const w of words) {
  const r = await fetch(`https://dapi.kakao.com/v2/local/search/keyword.json?size=6&x=126.12&y=34.71&radius=8000&query=${encodeURIComponent(w)}`, { headers: { Authorization: `KakaoAK ${K}` } });
  const t = await r.text();
  console.log(`== "${w}" HTTP ${r.status}`);
  try { for (const d of JSON.parse(t).documents || []) console.log(`   ${d.place_name} | ${(+d.y).toFixed(5)},${(+d.x).toFixed(5)} | ${d.category_name} | ${d.address_name}`); } catch { console.log("   ", t.slice(0, 200)); }
}
