// One-off: restaurants near popular places — foreign-language KTO lists vs the Korean list the app now uses
const KEY = process.env.TOURAPI_KEY;
async function n(sv, lat, lng, r, ct) {
  const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", numOfRows: "1", pageNo: "1", arrange: "E", mapX: String(lng), mapY: String(lat), radius: String(r), contentTypeId: ct });
  for (let i = 0; i < 3; i++) { try { const j = await (await fetch(`https://apis.data.go.kr/B551011/${sv}/locationBasedList2?${qs}`)).json(); return +j?.response?.body?.totalCount || 0; } catch (e) { await new Promise((x) => setTimeout(x, 2000)); } }
  return -1;
}
const spots = [["경복궁", 37.5760, 126.9769], ["명동", 37.5636, 126.9850], ["홍대", 37.5563, 126.9236], ["수원 화성행궁", 37.2819, 127.0144], ["전주 한옥마을", 35.8150, 127.1530], ["경주 황리단길", 35.8380, 129.2100], ["부산 해운대", 35.1587, 129.1604], ["강릉 안목해변", 37.7710, 128.9470], ["여수 이순신광장", 34.7440, 127.7370], ["제주시", 33.5120, 126.5290], ["안성시장", 37.0080, 127.2690], ["동탄역", 37.2005, 127.0957]];
for (const r of [1000, 3000]) for (const [label, lat, lng] of spots) {
  const ko = await n("KorService2", lat, lng, r, "39"), en = await n("EngService2", lat, lng, r, "82"), ja = await n("JpnService2", lat, lng, r, "82"), zh = await n("ChsService2", lat, lng, r, "82");
  console.log(`ROW ${r} ${label} ko=${ko} en=${en} ja=${ja} zhs=${zh}`);
}
