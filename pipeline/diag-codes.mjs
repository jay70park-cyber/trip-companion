// one-off (12/23): food category code names (old cat3 and new lclsSystm)
const KEY = process.env.TOURAPI_KEY;
async function get(op, p) { const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", numOfRows: "100", pageNo: "1", ...p });
  for (let i = 0; i < 4; i++) { try { const j = await (await fetch(`https://apis.data.go.kr/B551011/KorService2/${op}?${qs}`, { signal: AbortSignal.timeout(20000) })).json(); let it = j?.response?.body?.items?.item || []; return Array.isArray(it) ? it : [it]; } catch (e) { await new Promise((r) => setTimeout(r, 2000)); } } return []; }
for (const it of await get("categoryCode2", { contentTypeId: "39", cat1: "A05", cat2: "A0502" })) console.log("CAT3", it.code, it.name);
for (const it of await get("lclsSystmCode2", { lclsSystm1: "FD" })) console.log("LCLS2", it.code || it.lclsSystm2Cd, it.name || it.lclsSystm2Nm, JSON.stringify(it).slice(0, 160));
for (const l2 of ["FD01", "FD02", "FD03", "FD04", "FD05"]) for (const it of await get("lclsSystmCode2", { lclsSystm1: "FD", lclsSystm2: l2 })) console.log("LCLS3", JSON.stringify(it).slice(0, 200));
// what a real list item carries
for (const it of (await get("locationBasedList2", { mapX: "127.0140", mapY: "37.2818", radius: "800", contentTypeId: "39", numOfRows: "8" }))) console.log("ITEM", it.title, it.cat3, it.lclsSystm2, it.lclsSystm3);
