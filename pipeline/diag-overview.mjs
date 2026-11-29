// One-off: where does 칠성조선소 sit in KTO data and in the app's nearest-30 lists around Sokcho?
const KEY = process.env.TOURAPI_KEY;
async function call(sv, op, p) {
  const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", ...p });
  const t = await (await fetch(`https://apis.data.go.kr/B551011/${sv}/${op}?${qs}`)).text();
  try { const b = JSON.parse(t)?.response?.body; const it = b?.items?.item; return { items: Array.isArray(it) ? it : it ? [it] : [], total: b?.totalCount }; } catch { return { items: [], total: null }; }
}
const hit = await call("KorService2", "searchKeyword2", { keyword: "칠성조선소", numOfRows: "5", pageNo: "1" });
for (const x of hit.items) console.log(`KTO: ${x.contentid} ${x.title} type ${x.contenttypeid} cat ${x.cat1}/${x.cat2}/${x.cat3} at ${x.mapy},${x.mapx}`);
const t = hit.items.find((x) => /칠성조선소$/.test(x.title)) || hit.items[0];
const spots = [["Sokcho area center (app)", 38.2045, 128.5903], ["Abai Village", 38.2024, 128.5940], ["Chilsung itself", +t.mapy, +t.mapx]];
for (const [name, lat, lng] of spots) for (const [label, type] of [["All", ""], ["Food 39", "39"], ["Sights 12", "12"]]) {
  const p = { mapX: String(lng), mapY: String(lat), radius: "3000", numOfRows: "200", pageNo: "1", arrange: "E" };
  if (type) p.contentTypeId = type;
  const r = await call("KorService2", "locationBasedList2", p);
  const i = r.items.findIndex((x) => String(x.contentid) === String(t.contentid));
  console.log(`${name} · ${label}: ${r.total} within 3 km; 칠성조선소 rank ${i < 0 ? "not in list" : i + 1} (app shows the nearest 30)`);
}
