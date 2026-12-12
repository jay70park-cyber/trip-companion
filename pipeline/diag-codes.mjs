// One-off: why does Hwaseong Haenggung's audio guide show only Yeomingak?
// Compare KTO's point for Haenggung with Kakao's, and list the Odii stories around each.
const KEY = process.env.TOURAPI_KEY, K = process.env.KAKAO_REST_KEY;
const meters = (a, b) => { const R = 6371000, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r;
  const x = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
async function go(sv, op, p) {
  const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", ...p });
  const j = await (await fetch(`https://apis.data.go.kr/B551011/${sv}/${op}?${qs}`)).json().catch(() => null);
  const it = j?.response?.body?.items?.item; return Array.isArray(it) ? it : it ? [it] : [];
}
const kto = (await go("KorService2", "searchKeyword2", { keyword: "화성행궁", numOfRows: "5", pageNo: "1", arrange: "A" }));
for (const x of kto) console.log(`KTO ${x.title} | ${x.mapy},${x.mapx} | ${x.addr1}`);
const kk = {};
for (const w of ["화성행궁", "신풍루", "봉수당", "여민각", "낙남헌", "유여택", "화성행궁 매표소"]) {
  const j = await (await fetch(`https://dapi.kakao.com/v2/local/search/keyword.json?size=3&x=127.0140&y=37.2820&radius=1500&query=${encodeURIComponent(w)}`, { headers: { Authorization: `KakaoAK ${K}` } })).json();
  for (const d of j.documents || []) { console.log(`Kakao ${w} → ${d.place_name} | ${(+d.y).toFixed(5)},${(+d.x).toFixed(5)} | ${d.category_name}`); kk[w] ??= { lat: +d.y, lng: +d.x }; }
}
const ktoPt = kto[0] ? { lat: +kto[0].mapy, lng: +kto[0].mapx } : null;
if (ktoPt && kk["여민각"]) console.log(`KTO Haenggung point → Kakao 여민각: ${Math.round(meters(ktoPt, kk["여민각"]))} m; → Kakao 신풍루: ${kk["신풍루"] ? Math.round(meters(ktoPt, kk["신풍루"])) : "?"} m; → Kakao 화성행궁: ${kk["화성행궁"] ? Math.round(meters(ktoPt, kk["화성행궁"])) : "?"} m`);
for (const [label, pt] of [["KTO point", ktoPt], ["Kakao 화성행궁", kk["화성행궁"]], ["Kakao 봉수당", kk["봉수당"]]]) {
  if (!pt) continue;
  for (const r of ["120", "300"]) {
    const s = await go("Odii", "storyLocationBasedList", { langCode: "ko", mapX: String(pt.lng), mapY: String(pt.lat), radius: r, numOfRows: "50", pageNo: "1" });
    console.log(`== Odii ko around ${label} r=${r}: ${s.length}`);
    for (const x of s) console.log(`   ${x.audioTitle || x.title} | ${x.mapY || x.mapy},${x.mapX || x.mapx} | audio:${x.audioUrl ? 1 : 0} | ${Math.round(meters(pt, { lat: +(x.mapY || x.mapy), lng: +(x.mapX || x.mapx) }))} m`);
  }
}

// raw fields of Odii stories (to see how a story is tied to its spot)
{
  const s = await go("Odii", "storyLocationBasedList", { langCode: "ko", mapX: "127.01404", mapY: "37.28191", radius: "120", numOfRows: "50", pageNo: "1" });
  for (const x of s.slice(0, 3)) console.log("RAW", JSON.stringify({ ...x, script: String(x.script || "").slice(0, 40) }));
  console.log("TIDS", [...new Set(s.map((x) => x.tid + ":" + x.title))].join(" | "));
  const th = await go("Odii", "themeLocationBasedList", { langCode: "ko", mapX: "127.0163732353", mapY: "37.2818163237", radius: "1000", numOfRows: "50", pageNo: "1" });
  for (const x of th) console.log("THEME", x.tid, x.title, x.mapY, x.mapX, x.themeCategory || "");
  const sk = await go("Odii", "themeSearchList", { langCode: "ko", keyword: "화성행궁", numOfRows: "10", pageNo: "1" });
  for (const x of sk) console.log("TSEARCH", x.tid, x.title, x.mapY, x.mapX);
  for (const lc of ["en", "ja", "zh"]) { const e = await go("Odii", "storyLocationBasedList", { langCode: lc, mapX: "127.01404", mapY: "37.28191", radius: "120", numOfRows: "50", pageNo: "1" }); console.log("LANG", lc, e.length, e.slice(0, 2).map((x) => x.title + " / " + x.audioTitle + " audio:" + (x.audioUrl ? 1 : 0)).join(" ; ")); }
}
