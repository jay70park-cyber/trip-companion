// one-off (12/25): is Hwaseong Arts Center, and what is on there, in the KTO data?
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BASE = "https://dev--classy-puffpuff-3becd9.netlify.app";
async function get(svc, op, p) { const qs = new URLSearchParams({ MobileOS: "ETC", MobileApp: "TripCompanion", _type: "json", numOfRows: "100", pageNo: "1", ...p }); let e = "";
  for (let i = 0; i < 4; i++) { try { const r = await fetch(`${BASE}/api/tour/${svc}/${op}?${qs}`, { signal: AbortSignal.timeout(25000) }); const j = await r.json(); if (!j?.response?.body) throw new Error("no body " + r.status + JSON.stringify(j).slice(0, 120)); const it = j.response.body.items?.item || []; return Array.isArray(it) ? it : [it]; } catch (x) { e = String(x); await sleep(2000 * (i + 1)); } } console.log("H ERR", svc, op, e); return []; }
const f = (x) => `${x.contentid} ${x.title} type${x.contenttypeid} ${x.addr1 || ""} mod:${x.modifiedtime || ""} ${x.eventstartdate || ""}-${x.eventenddate || ""} img:${x.firstimage ? "y" : "n"}`;
let spot = null;
for (const q of ["화성예술의전당", "화성 예술의전당", "예술의전당", "동탄복합문화센터", "화성시문화"]) { const r = await get("KorService2", "searchKeyword2", { keyword: q }); console.log(`H kw "${q}" ${r.length}`); r.slice(0, 12).forEach((x) => console.log("H   ", f(x))); spot ||= r.find((x) => /화성.*예술의\s*전당/.test(x.title)); }
for (const q of ["Hwaseong Arts Center", "Hwaseong Arts"]) { const r = await get("EngService2", "searchKeyword2", { keyword: q }); console.log(`H en "${q}" ${r.length}`); r.slice(0, 5).forEach((x) => console.log("H   ", f(x))); }
const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10).replace(/-/g, "");
const fes = [...await get("KorService2", "searchFestival2", { eventStartDate: today, numOfRows: "1000" })];
const on = fes.filter((x) => x.eventstartdate <= today && x.eventenddate >= today);
console.log(`H festivals from today ${fes.length}, on now ${on.length}, Gyeonggi now ${on.filter((x) => /^경기/.test(x.addr1)).length}`);
fes.filter((x) => /화성시|수원시|오산시|용인시/.test(x.addr1 || "")).forEach((x) => console.log("H  F", f(x)));
if (spot) for (const ct of ["14", "15", "12"]) { const r = await get("KorService2", "locationBasedList2", { mapX: spot.mapx, mapY: spot.mapy, radius: "3000", arrange: "E", contentTypeId: ct }); console.log(`H near type${ct} ${r.length}`); r.slice(0, 10).forEach((x) => console.log("H   ", x.title, Math.round(x.dist) + "m")); }
