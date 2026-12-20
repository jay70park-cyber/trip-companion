// One-off (12/21): KTO entries + Kakao coordinates for the Hwaseong west-coast sample courses
const K = process.env.TOURAPI_KEY, KK = process.env.KAKAO_REST_KEY;
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function j(u, h) { for (let i = 0; i < 4; i++) { try { const r = await fetch(u, { headers: h }); return await r.json(); } catch (e) { await sleep(3000); } } return null; }
const base = p => `https://apis.data.go.kr/B551011/KorService2/${p}&serviceKey=${K}&MobileOS=ETC&MobileApp=KTrip&_type=json`;
const words = ["전곡항", "고렴산", "궁평항", "백미리", "궁평리", "황금해안", "서해랑", "제부도", "층상응회암", "화성 해송", "궁평 해수욕장"];
for (const w of words) {
  const d = await j(base(`searchKeyword2?numOfRows=20&pageNo=1&keyword=${encodeURIComponent(w)}`));
  const it = d?.response?.body?.items?.item || [];
  for (const x of (Array.isArray(it) ? it : [it])) if (/화성/.test(x.addr1 || "")) console.log(`KTO|${w}|${x.contentid}|${x.contenttypeid}|${x.title}|${x.mapy}|${x.mapx}|${x.addr1}`);
}
const ids = process.env.IDS || "";
for (const w of ["전곡항", "고렴산 수변공원", "고렴산 출렁다리", "전곡항 층상응회암 해상관찰로", "전곡항 마리나 클럽하우스", "서해랑 제부도 해상케이블카 전곡정류장", "백미항", "백미리어촌체험휴양마을", "궁평항", "궁평리 해송군락지", "궁평해수욕장", "백미리 어촌계 식당", "황금해안길 3구간"]) {
  const d = await j(`https://dapi.kakao.com/v2/local/search/keyword.json?size=3&x=126.68&y=37.17&radius=20000&query=${encodeURIComponent(w)}`, { Authorization: "KakaoAK " + KK });
  for (const x of d?.documents || []) console.log(`KAKAO|${w}|${x.place_name}|${x.y}|${x.x}|${x.category_name}|${x.road_address_name || x.address_name}`);
}
// overviews for the KTO entries we will cite
async function ov(id) { const d = await j(base(`detailCommon2?contentId=${id}`)); const x = d?.response?.body?.items?.item?.[0]; if (x) console.log(`OV|${id}|${x.title}|${(x.overview || "").replace(/\s+/g, " ").slice(0, 1400)}`); }
for (const w of ["전곡항", "고렴산", "궁평항", "백미리", "궁평리", "서해랑", "황금해안"]) {
  const d = await j(base(`searchKeyword2?numOfRows=20&pageNo=1&keyword=${encodeURIComponent(w)}`));
  const it = d?.response?.body?.items?.item || [];
  for (const x of (Array.isArray(it) ? it : [it])) if (/화성/.test(x.addr1 || "") && ["12", "14", "28"].includes(String(x.contenttypeid))) await ov(x.contentid);
}
