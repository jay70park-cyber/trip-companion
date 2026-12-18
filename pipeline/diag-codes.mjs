// temporary (12/18): KTO descriptions + points for the extra stops of the new walking courses
const KEY = process.env.TOURAPI_KEY, KK = process.env.KAKAO_REST_KEY; const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function kto(op, q) {
  const u = `https://apis.data.go.kr/B551011/KorService2/${op}?${new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", ...q })}`;
  for (let i = 0; i < 3; i++) { try { const r = await fetch(u, { signal: AbortSignal.timeout(15000) }); const j = await r.json(); return [].concat(j.response.body.items?.item || []); } catch (e) { await sleep(3000 * (i + 1)); } }
  console.log("FAIL", op, JSON.stringify(q)); return [];
}
const one = (s) => String(s || "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const m = (a, b) => Math.hypot((a.lat - b.lat) * 111000, (a.lng - b.lng) * 88000);
// [keyword, lat, lng] — the nearest KTO entry (within 1.5 km) is printed with its official description
const K = [["화서문", 37.2856, 127.0097], ["서북공심돈", 37.2858, 127.0099], ["장안문", 37.2889, 127.0142], ["화홍문", 37.2875, 127.0176], ["방화수류정", 37.2876, 127.0181], ["동장대", 37.2878, 127.0237], ["연무대", 37.2878, 127.0237], ["창룡문", 37.2876, 127.0262], ["봉돈", 37.2814, 127.0212], ["팔달문", 37.2776, 127.0167], ["서장대", 37.2808, 127.0103], ["수원화성박물관", 37.2827, 127.0190], ["수원사", 37.2802, 127.0190], ["팔달사", 37.2765, 127.0153], ["팔달문시장", 37.2772, 127.0177], ["수원전통문화관", 37.2875, 127.0143], ["행리단길", 37.2855, 127.0141], ["공방거리", 37.2786, 127.0153], ["정조테마공연장", 37.2810, 127.0158], ["화령전", 37.2832, 127.0126], ["용연", 37.2885, 127.0185], ["수원천", 37.2830, 127.0180], ["생태교통", 37.2840, 127.0127], ["행궁동", 37.2840, 127.0127], ["태화관", 37.5726, 126.9861], ["삼일독립선언유적지", 37.5726, 126.9861], ["승동교회", 37.5712, 126.9863], ["돈의문박물관마을", 37.5715, 126.9683], ["돈의문", 37.5700, 126.9680], ["최순우옛집", 37.5926, 126.9944], ["수연산방", 37.5937, 126.9958], ["북정마을", 37.5940, 126.9910], ["석파정", 37.5948, 126.9628], ["환기미술관", 37.5934, 126.9643], ["세검정", 37.5995, 126.9590], ["깡깡이", 35.0910, 129.0370], ["대평동", 35.0910, 129.0370], ["구지봉", 35.2440, 128.8750], ["김만덕 객주", 33.5170, 126.5350], ["양림동", 35.1390, 126.9150], ["펭귄마을", 35.1370, 126.9170]];
// Kakao: places and street addresses for drama spots and starts
const KQ = [["몽테드", 37.2848, 127.0136], ["행궁호두", 37.2848, 127.0115], ["용연 수원", 37.2885, 127.0185], ["태화빌딩", 37.5726, 126.9861], ["돈의문박물관마을", 37.5715, 126.9683], ["최순우옛집", 37.5926, 126.9944], ["수연산방", 37.5937, 126.9958], ["한성대입구역 6번출구", 37.5888, 127.0063], ["서울미술관", 37.5948, 126.9628], ["홍지문", 37.5988, 126.9567], ["창의문", 37.5926, 126.9665], ["백사실계곡", 37.6004, 126.9663], ["남광주역", 35.1384, 126.9228], ["박물관역 김해", 35.2408, 128.8720], ["부산역", 35.1152, 129.0422], ["남포역", 35.0977, 129.0347], ["깡깡이예술마을", 35.0910, 129.0370], ["삼진어묵 영도본점", 35.0928, 129.0427], ["안국역 5번출구", 37.5765, 126.9855], ["광화문역 7번출구", 37.5710, 126.9767], ["김만덕기념관", 33.5159, 126.5304], ["김만덕객주", 33.5170, 126.5350], ["펭귄마을 광주", 35.1370, 126.9170], ["봉황동 유적", 35.2310, 128.8750], ["수로왕비릉", 35.2428, 128.8775], ["팔달산 서장대", 37.2808, 127.0103], ["수원 봉돈", 37.2814, 127.0212], ["창룡문", 37.2876, 127.0262], ["수원 동장대", 37.2878, 127.0237]];
for (const [q, lat, lng] of KQ) {
  const u = `https://dapi.kakao.com/v2/local/search/keyword.json?query=${encodeURIComponent(q)}&x=${lng}&y=${lat}&radius=2000&sort=accuracy&size=3`;
  try { const j = await (await fetch(u, { headers: { Authorization: `KakaoAK ${KK}` } })).json(); console.log(`KP ${q} => ` + (j.documents || []).map((d) => `${d.place_name}|${d.y},${d.x}|${d.road_address_name || d.address_name}`).join(" ;; ")); } catch (e) { console.log("KP FAIL", q); }
}
for (const a of ["경기 수원시 팔달구 신풍동 45-1", "경기 수원시 팔달구 신풍로23번길 61", "경기 수원시 팔달구 화서문로31번길 2", "경기 수원시 팔달구 화서문로17번길 30", "경기 수원시 팔달구 화서문로32번길 13", "경기 수원시 팔달구 화서문로48번길 14", "서울 종로구 인사동5길 29", "서울 성북구 성북로29길 24", "서울 성북구 성북로26길 8", "서울 성북구 성북로15길 9"]) {
  const u = `https://dapi.kakao.com/v2/local/search/address.json?query=${encodeURIComponent(a)}`;
  try { const j = await (await fetch(u, { headers: { Authorization: `KakaoAK ${KK}` } })).json(); const d = (j.documents || [])[0]; console.log(`KA ${a} => ${d ? d.y + "," + d.x : "none"}`); } catch (e) { console.log("KA FAIL", a); }
}

for (const [k, lat, lng] of K) {
  const r = await kto("searchKeyword2", { keyword: k, numOfRows: "30", pageNo: "1", arrange: "O" });
  const near = r.filter((x) => x.mapy).map((x) => ({ x, d: m({ lat, lng }, { lat: +x.mapy, lng: +x.mapx }) })).filter((e) => e.d < 1500).sort((a, b) => a.d - b.d).slice(0, 2);
  if (!near.length) { console.log(`NONE ${k}`); continue; }
  for (const { x, d } of near) {
    const [c] = await kto("detailCommon2", { contentId: x.contentid });
    console.log(`D | ${k} | ${x.contentid} | ${x.contenttypeid} | ${x.title} | ${x.mapy},${x.mapx} | ${Math.round(d)} m | ${x.addr1}\n  ${one(c?.overview).slice(0, 1100)}`);
    await sleep(120);
  }
}
