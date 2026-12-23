// one-off (12/23): KTO items (5 languages) for famous places that the area list could not match
import dns from "node:dns"; dns.setDefaultResultOrder("ipv4first");
const KEY = process.env.TOURAPI_KEY;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function api(svc, op, p) { const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", numOfRows: "30", pageNo: "1", ...p });
  for (let i = 0; i < 4; i++) { try { const b = (await (await fetch(`https://apis.data.go.kr/B551011/${svc}/${op}?${qs}`, { signal: AbortSignal.timeout(12000) })).json())?.response?.body; const it = b?.items?.item || []; return Array.isArray(it) ? it : [it]; } catch (e) { await sleep(2000 * (i + 1)); } } return []; }
const P = [
 ["changdeok", 37.5794, 126.9910, ["창덕궁"], ["Changdeokgung"]], ["bukchon", 37.5826, 126.9836, ["북촌한옥마을", "북촌"], ["Bukchon"]],
 ["deoksu", 37.5658, 126.9751, ["덕수궁", "정동"], ["Deoksugung"]], ["jamsil", 37.5125, 127.1025, ["롯데월드"], ["Lotte World"]],
 ["icn", 37.4602, 126.4407, ["인천국제공항"], ["Incheon International Airport"]], ["jeonju", 35.8150, 127.1530, ["전주한옥마을", "전주 한옥마을"], ["Jeonju Hanok"]],
 ["hahoe", 36.5390, 128.5180, ["하회마을"], ["Hahoe"]], ["kintex", 37.6688, 126.7453, ["킨텍스"], ["KINTEX"]],
 ["jungmun", 33.2378, 126.4250, ["주상절리"], ["Jusangjeolli"]], ["morningcalm", 37.7434, 127.3524, ["아침고요"], ["Morning Calm"]],
 ["aquaplanet", 33.4330, 126.9275, ["아쿠아플라넷"], ["Aqua Planet"]], ["suncheon", 34.9300, 127.5000, ["순천만국가정원", "순천만습지"], ["Suncheonman"]],
 ["railpark", 37.8300, 127.5100, ["레일파크"], ["Rail Park"]],
];
const SV = { ko: "KorService2", en: "EngService2", ja: "JpnService2", zhs: "ChsService2", zht: "ChtService2" };
const near = (x, lat, lng) => Math.round(Math.hypot((+x.mapy - lat) * 111000, (+x.mapx - lng) * 88000));
for (const [id, lat, lng, kos, ens] of P) {
  for (const [l, svc] of Object.entries(SV)) {
    // nearest sights within 4 km, then keyword hits within 6 km
    const loc = await api(svc, "locationBasedList2", { mapX: String(lng), mapY: String(lat), radius: "4000", arrange: "E", contentTypeId: l === "ko" ? "12" : "76" });
    const kw = [];
    for (const q of l === "ko" ? kos : ens) kw.push(...(await api(svc, "searchKeyword2", { keyword: q, arrange: "O" })));
    const seen = new Set(), rows = [];
    for (const x of [...kw, ...loc]) { if (seen.has(x.contentid)) continue; seen.add(x.contentid); const d = near(x, lat, lng); if (d > 6000) continue; rows.push(`${x.contentid}:${x.title}:${d}m:${x.firstimage ? "img" : "-"}:${x.contenttypeid}`); }
    console.log(`P ${id} ${l} | ${rows.slice(0, l === "ko" ? 7 : 5).join(" | ")}`);
  }
}
