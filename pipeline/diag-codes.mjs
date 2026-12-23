// one-off (12/23): the remaining KTO ids for famous places
import dns from "node:dns"; dns.setDefaultResultOrder("ipv4first");
const KEY = process.env.TOURAPI_KEY;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function api(svc, op, p) { const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", numOfRows: "40", pageNo: "1", ...p });
  for (let i = 0; i < 4; i++) { try { const b = (await (await fetch(`https://apis.data.go.kr/B551011/${svc}/${op}?${qs}`, { signal: AbortSignal.timeout(12000) })).json())?.response?.body; const it = b?.items?.item || []; return Array.isArray(it) ? it : [it]; } catch (e) { await sleep(2000 * (i + 1)); } } return []; }
const SV = { ko: "KorService2", en: "EngService2", ja: "JpnService2", zhs: "ChsService2", zht: "ChtService2" };
const Q = [];
for (const [id, l, lat, lng] of [["jamsil","ko",37.5111,127.0980],["jamsil","en",37.5111,127.0980],["kintex","ko",37.6688,126.7453],["railpark","ko",37.8300,127.5100]])
  for (const ct of l === "ko" ? ["12","14","28"] : ["76","78","75"]) {
    const r = await api(SV[l], "locationBasedList2", { mapX: String(lng), mapY: String(lat), radius: "1500", arrange: "E", contentTypeId: ct });
    console.log(`P ${id} ${l} ${ct} | ${r.slice(0, 6).map((x) => `${x.contentid}:${x.title}:${x.dist ? Math.round(x.dist) : ""}m:${x.firstimage ? "img" : "-"}`).join(" | ")}`);
  }
for (const [id, l, qs] of Q) { const rows = [], seen = new Set();
  for (const q of qs) for (const x of await api(SV[l], "searchKeyword2", { keyword: q, arrange: "O" })) {
    if (seen.has(x.contentid) || ["79", "38", "64", "39", "82", "32", "80"].includes(String(x.contenttypeid))) continue; seen.add(x.contentid);
    rows.push(`${x.contentid}:${x.title}:${(+x.mapy).toFixed(4)},${(+x.mapx).toFixed(4)}:${x.firstimage ? "img" : "-"}:${x.contenttypeid}`); }
  console.log(`P ${id} ${l} | ${rows.slice(0, 6).join(" | ")}`); }
