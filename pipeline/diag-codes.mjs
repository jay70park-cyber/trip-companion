// One-off (12/22): Kakao points + KTO ids/overviews for local-neighbour walks (Seoul Hoehyeon/Jungnim, Songpa, Busan Nampo) and Hwaseong neighbours
const K = process.env.TOURAPI_KEY, KK = process.env.KAKAO_REST_KEY;
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function j(u, h) { for (let i = 0; i < 4; i++) { try { const r = await fetch(u, { headers: h }); return await r.json(); } catch (e) { await sleep(3000); } } return null; }
const base = p => `https://apis.data.go.kr/B551011/KorService2/${p}&serviceKey=${K}&MobileOS=ETC&MobileApp=KTrip&_type=json`;
const KAK = [
 ["seoul","남산옛길 회현"],["seoul","남대문시장"],["seoul","숭례문"],["seoul","서울로7017"],["seoul","약현성당"],["seoul","서소문성지 역사박물관"],["seoul","중림시장"],["seoul","회현역"],
 ["songpa","석촌동 고분군"],["songpa","송리단길"],["songpa","석촌호수 동호"],["songpa","석촌역"],["songpa","한성백제박물관"],
 ["busan","영주동 모노레일"],["busan","영주동 오름길"],["busan","용두산공원"],["busan","남포동 고갈비골목"],["busan","자갈치시장"],["busan","부산공동어시장"],["busan","BIFF광장"],
 ["hs","한옥카페 감뜰"],["hs","엘리스의정원"],["hs","백미리 어촌계 식당"],["hs","사계절식당 백미리"],["hs","궁평캠프 승마장"],["hs","임성애 전통장"],
];
const C = { seoul: [126.975, 37.558], songpa: [127.10, 37.505], busan: [129.03, 35.10], hs: [126.70, 37.15] };
for (const [g, w] of KAK) {
  const [x, y] = C[g];
  const d = await j(`https://dapi.kakao.com/v2/local/search/keyword.json?size=3&x=${x}&y=${y}&radius=20000&query=${encodeURIComponent(w)}`, { Authorization: "KakaoAK " + KK });
  for (const p of d?.documents || []) console.log(`KAKAO|${w}|${p.place_name}|${p.y}|${p.x}|${p.category_name}|${p.road_address_name || p.address_name}|${p.id}`);
}
const KTO = ["숭례문", "서울로7017", "약현성당", "서소문성지", "남대문시장", "남산옛길", "석촌동 고분군", "석촌호수", "송리단길", "영주동", "용두산공원", "자갈치시장", "부산공동어시장", "고갈비", "숭례문 파수의식"];
for (const w of KTO) {
  const d = await j(base(`searchKeyword2?numOfRows=8&pageNo=1&keyword=${encodeURIComponent(w)}`));
  const it = d?.response?.body?.items?.item || [];
  for (const x of (Array.isArray(it) ? it : [it]).slice(0, 4)) {
    console.log(`KTO|${w}|${x.contentid}|${x.contenttypeid}|${x.title}|${x.mapy}|${x.mapx}|${x.addr1}`);
    if (["12", "14", "15", "38"].includes(String(x.contenttypeid))) {
      const o = await j(base(`detailCommon2?contentId=${x.contentid}`)); const v = o?.response?.body?.items?.item?.[0];
      if (v) console.log(`OV|${x.contentid}|${v.title}|${(v.overview || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").slice(0, 900)}`);
    }
  }
}
