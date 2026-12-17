// One-off: why does the Kakao open-check keep a restaurant Jay says is closed? Finds the KTO entry by name at run time
// (no coordinates in the repo) and prints what Kakao returns around it: names and distances only.
import { alive, similar, core } from "../netlify/lib/alive.mjs";
const KEY = process.env.TOURAPI_KEY, KAKAO = process.env.KAKAO_REST_KEY, NAME = process.argv[2] || "신가객잔";
const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", keyword: NAME, contentTypeId: "39", numOfRows: "5", pageNo: "1" });
let it = [];
for (let i = 0; i < 8; i++) { try { it = (await (await fetch(`https://apis.data.go.kr/B551011/KorService2/searchKeyword2?${qs}`, { signal: AbortSignal.timeout(20000) })).json())?.response?.body?.items?.item || []; break; } catch (e) { console.log("retry", i + 1); await new Promise((r) => setTimeout(r, 3000 * (i + 1))); } }
for (const x of [].concat(it)) {
  const at = { lat: +x.mapy, lng: +x.mapx };
  console.log(`KTO: ${x.title} #${x.contentid} (modified ${x.modifiedtime})`);
  const r = await fetch(`https://dapi.kakao.com/v2/local/search/keyword.json?size=15&sort=distance&x=${at.lng}&y=${at.lat}&radius=500&query=${encodeURIComponent(core(x.title))}`, { headers: { Authorization: `KakaoAK ${KAKAO}` } });
  const docs = (await r.json()).documents || [];
  for (const d of docs) console.log(`  kakao: ${d.place_name} | ${d.category_name} | ${d.distance} m | similarity ${similar(x.title, d.place_name).toFixed(2)}`);
  console.log("  verdict:", JSON.stringify(await alive(x.title, at, KAKAO)));
}
