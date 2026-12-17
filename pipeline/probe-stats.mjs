// One-off probe: endpoint of 한국문화관광연구원 관광자원통계서비스 (main tourist spots, foreign/domestic visitors per month). Logs only.
const KEY = process.env.TOURAPI_KEY;
const get = async (u, show = 600) => { try { const r = await fetch(u, { signal: AbortSignal.timeout(30000), headers: { "User-Agent": "Mozilla/5.0" } }); const t = await r.text(); console.log(`→ ${r.status} ${t.length} :: ${u.replace(KEY, "KEY").replace(encodeURIComponent(KEY), "KEY")}`); console.log("   " + t.replace(/\s+/g, " ").slice(0, show)); return t; } catch (e) { console.log(`→ ERR ${e.message} :: ${u.replace(KEY, "KEY")}`); return ""; } };
const urls = new Set(["https://apis.data.go.kr/B551940/TourismResourceStatsService/getPchrgTrrsrtVisitorList", "https://apis.data.go.kr/B551940/TourismResourceStatsService/getPchrgTrrsrtVisitorList2"]);
for (const pk of []) {
  const h = await get(`https://www.data.go.kr/data/${pk}/openapi.do`, 0);
  for (const m of h.matchAll(/https?:\/\/(?:apis\.data\.go\.kr|openapi\.tour\.go\.kr)[^\s"'<>]*/g)) { console.log("  found:", m[0]); if (/\/get|List|Service\//.test(m[0])) urls.add(m[0].replace(/&amp;.*/, "").split("?")[0]); }
}
for (const base of urls) for (const k of [KEY, encodeURIComponent(KEY)]) {
  await get(`${base}?serviceKey=${k}&YM=202510&SIDO=${encodeURIComponent("서울특별시")}&numOfRows=5&pageNo=1&_type=json`);
  await get(`${base}?serviceKey=${k}&YM=202510&RES_NM=${encodeURIComponent("국립중앙박물관")}&numOfRows=5&pageNo=1`);
}
