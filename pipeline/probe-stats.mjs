// One-off probe #2: operations of TourismResourceStatsService (GW) and the latest month. Logs only.
const KEY = process.env.TOURAPI_KEY, B = "https://apis.data.go.kr/B551940/TourismResourceStatsService/";
const get = async (op, q, show = 500) => { const u = `${B}${op}?serviceKey=${encodeURIComponent(KEY)}&_type=json&${new URLSearchParams(q)}`;
  try { const r = await fetch(u, { signal: AbortSignal.timeout(30000) }); const t = await r.text(); console.log(`→ ${r.status} ${op} ${JSON.stringify(q)} :: ${t.replace(/\s+/g, " ").slice(0, show)}`); return t; } catch (e) { console.log(`→ ERR ${op} ${e.message}`); return ""; } };
// national top by foreign visitors (paid spots), one month
let all = [];
for (let p = 1; p <= 40; p++) { const t = await get("getPchrgTrrsrtVisitorList", { YM: "202510", numOfRows: "100", pageNo: String(p) }, 0);
  try { const b = JSON.parse(t).response.body; const it = b.items?.item || []; all.push(...(Array.isArray(it) ? it : [it])); if (all.length >= +b.totalCount) break; } catch (e) { break; } }
all.sort((a, b) => b.csForCnt - a.csForCnt);
console.log("TOTAL", all.length);
for (const x of all.slice(0, 60)) console.log(`TOP ${x.csForCnt}\t${x.sido} ${x.gungu}\t${x.resNm}`);
