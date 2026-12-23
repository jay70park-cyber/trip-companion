// one-off (12/23): the remaining KTO ids for famous places
import dns from "node:dns"; dns.setDefaultResultOrder("ipv4first");
const KEY = process.env.TOURAPI_KEY;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function api(svc, op, p) { const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", numOfRows: "40", pageNo: "1", ...p });
  for (let i = 0; i < 4; i++) { try { const b = (await (await fetch(`https://apis.data.go.kr/B551011/${svc}/${op}?${qs}`, { signal: AbortSignal.timeout(12000) })).json())?.response?.body; const it = b?.items?.item || []; return Array.isArray(it) ? it : [it]; } catch (e) { await sleep(2000 * (i + 1)); } } return []; }
const SV = { ko: "KorService2", en: "EngService2", ja: "JpnService2", zhs: "ChsService2", zht: "ChtService2" };
const Q = [
 ["jamsil", "ko", ["롯데월드 어드벤처", "롯데월드"]], ["jamsil", "en", ["Lotte World Adventure", "Lotte World"]],
 ["bukchon", "ja", ["北村", "Bukchon"]], ["bukchon", "zhs", ["北村", "Bukchon"]],
 ["kintex", "ko", ["킨텍스"]], ["kintex", "ja", ["KINTEX", "キンテックス"]], ["kintex", "zhs", ["KINTEX"]], ["kintex", "zht", ["KINTEX"]],
 ["railpark", "ko", ["가평레일파크", "레일파크"]], ["railpark", "ja", ["レールパーク", "Rail Park"]], ["railpark", "zhs", ["Rail Park", "铁路公园"]], ["railpark", "zht", ["Rail Park", "鐵道公園"]],
 ["icn", "en", ["Incheon International Airport"]], ["aquaplanet", "ja", ["アクアプラネット", "Aqua Planet"]], ["aquaplanet", "zhs", ["Aqua Planet", "海洋世界"]],
];
for (const [id, l, qs] of Q) { const rows = [], seen = new Set();
  for (const q of qs) for (const x of await api(SV[l], "searchKeyword2", { keyword: q, arrange: "O" })) {
    if (seen.has(x.contentid) || ["79", "38", "64", "39", "82", "32", "80"].includes(String(x.contenttypeid))) continue; seen.add(x.contentid);
    rows.push(`${x.contentid}:${x.title}:${(+x.mapy).toFixed(4)},${(+x.mapx).toFixed(4)}:${x.firstimage ? "img" : "-"}:${x.contenttypeid}`); }
  console.log(`P ${id} ${l} | ${rows.slice(0, 6).join(" | ")}`); }
