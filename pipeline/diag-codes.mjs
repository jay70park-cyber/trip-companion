// temporary (12/18): data for new walking courses — KTO course stops + Kakao points for 왕의 골목여행
const KEY = process.env.TOURAPI_KEY, KK = process.env.KAKAO_REST_KEY; const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function kto(op, q, svc = "KorService2") {
  const u = `https://apis.data.go.kr/B551011/${svc}/${op}?${new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", ...q })}`;
  for (let i = 0; i < 6; i++) { try { const r = await fetch(u, { signal: AbortSignal.timeout(30000) }); const j = await r.json(); return [].concat(j.response.body.items?.item || []); } catch (e) { await sleep(3000 * (i + 1)); } }
  console.log("FAIL", op, JSON.stringify(q)); return [];
}
const one = (s) => String(s || "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const COURSES = ["2358008", "1951271", "1953117", "2390486", "1942553", "1942566", "2030576", "2364112", "2590223"];
for (const id of COURSES) {
  const [c] = await kto("detailCommon2", { contentId: id });
  const [it] = await kto("detailIntro2", { contentId: id, contentTypeId: "25" });
  console.log(`\n### COURSE ${id} | ${c?.title} | ${it?.distance} | ${it?.taketime}\nOVERVIEW ${one(c?.overview)}`);
  const st = await kto("detailInfo2", { contentId: id, contentTypeId: "25", numOfRows: "30", pageNo: "1" });
  for (const s of st) {
    const [p] = s.subcontentid ? await kto("detailCommon2", { contentId: s.subcontentid }) : [];
    console.log(`STOP ${s.subnum} | ${s.subname} | ${s.subcontentid} | ${p ? p.mapy + "," + p.mapx : "-"} | ${p?.addr1 || ""} | ${p?.contenttypeid || ""}\n  SUB ${one(s.subdetailoverview)}\n  KTO ${one(p?.overview).slice(0, 900)}`);
    await sleep(100);
  }
}
for (const id of ["3489886", "4067984"]) {
  const [c] = await kto("detailCommon2", { contentId: id }); const [it] = await kto("detailIntro2", { contentId: id, contentTypeId: "12" });
  console.log(`\n### PLACE ${id} | ${c?.title} | ${c?.mapy},${c?.mapx}\nOVERVIEW ${one(c?.overview)}\nINTRO ${JSON.stringify(it || {}).slice(0, 900)}`);
  const inf = await kto("detailInfo2", { contentId: id, contentTypeId: "12" }); for (const x of inf) console.log(`INFO ${x.infoname}: ${one(x.infotext)}`);
}
// Kakao points near Haenggung for the alley-walk stops
const NAMES = ["행궁동행정복지센터", "행궁동 생태교통마을", "화서문", "장안문", "수원전통문화관", "행리단길", "나혜석 생가터", "신풍동 벽화골목", "신풍초등학교", "정조테마공연장", "수원화성박물관", "수원사", "팔달문시장", "남문시장", "팔달사", "행궁동 공방거리", "한데우물", "수원 팔달문", "화성행궁", "방화수류정", "행궁동 벽화마을", "수원화성 서장대", "창룡문", "연무대", "봉돈", "화홍문", "북수동성당", "종로교회 수원"];
for (const n of NAMES) {
  const u = `https://dapi.kakao.com/v2/local/search/keyword.json?query=${encodeURIComponent(n)}&x=127.0137&y=37.2817&radius=3000&sort=accuracy&size=3`;
  try { const j = await (await fetch(u, { headers: { Authorization: `KakaoAK ${KK}` } })).json();
    console.log(`KAKAO ${n} => ` + (j.documents || []).map((d) => `${d.place_name}|${d.y},${d.x}|${d.road_address_name || d.address_name}|${d.category_name}`).join(" ;; "));
  } catch (e) { console.log("KAKAO FAIL", n); }
}
