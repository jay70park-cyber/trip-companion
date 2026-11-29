// One-off: simulate the app's new nearby search (location list + city area list) around Sokcho.
const KEY = process.env.TOURAPI_KEY;
async function call(sv, op, p) {
  const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", ...p });
  const t = await (await fetch(`https://apis.data.go.kr/B551011/${sv}/${op}?${qs}`)).text();
  try { const it = JSON.parse(t)?.response?.body?.items?.item; return Array.isArray(it) ? it : it ? [it] : []; } catch { return []; }
}
const meters = (a, b, c, d) => { const R = 6371000, r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
for (const [sv, type, label] of [["KorService2", "", "ko all"], ["KorService2", "39", "ko food"], ["EngService2", "", "en all"], ["EngService2", "82", "en food"]]) {
  const pos = { lat: 38.2045, lng: 128.5903 };
  const p = { mapX: String(pos.lng), mapY: String(pos.lat), radius: "3000", numOfRows: "30", pageNo: "1", arrange: "E" }; if (type) p.contentTypeId = type;
  const items = await call(sv, "locationBasedList2", p);
  console.log(`${label}: location list ${items.length}; codes on items: ${items.map((x) => x.lDongRegnCd + "/" + x.lDongSignguCd).join(",")}`);
  let pool = items; if (!pool.some((x) => x.lDongSignguCd)) pool = await call(sv, "locationBasedList2", { ...p, radius: "20000", numOfRows: "10", contentTypeId: "" });
  const codes = [...new Set(pool.filter((x) => x.lDongSignguCd).map((x) => x.lDongRegnCd + "/" + x.lDongSignguCd))].slice(0, 2);
  const seen = new Set(items.map((x) => String(x.contentid))); const out = items.slice();
  for (const c of codes) { const [r, g] = c.split("/"); const q = { lDongRegnCd: r, lDongSignguCd: g, numOfRows: "1000", pageNo: "1", arrange: "C" }; if (type) q.contentTypeId = type;
    for (const x of await call(sv, "areaBasedList2", q)) { if (seen.has(String(x.contentid)) || !x.mapy) continue; const d = meters(pos.lat, pos.lng, +x.mapy, +x.mapx); if (d > 3000) continue; seen.add(String(x.contentid)); out.push({ ...x, dist: d }); } }
  out.sort((a, b) => (+a.dist || 0) - (+b.dist || 0));
  console.log(`  → codes ${codes.join(",")}; after area list: ${out.length} within 3 km; 칠성조선소 included: ${out.some((x) => /칠성조선소|Chilsung/i.test(x.title))}; first: ${out.slice(0, 5).map((x) => x.title).join(" | ")}`);
}
