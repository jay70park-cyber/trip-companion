// one-off: run the app's own findPlaces (from index.html) on live KTO data
import { readFileSync } from "node:fs";
const KEY = process.env.TOURAPI_KEY; const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const html = readFileSync("index.html", "utf8");
const src = html.slice(html.indexOf("const FIND_SHOW="), html.indexOf('$("placeForm").onsubmit'));
let SVC = "KorService2";
async function tour(op, q) {
  const u = `https://apis.data.go.kr/B551011/${SVC}/${op}?${new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", ...q })}`;
  for (let i = 0; i < 4; i++) { try { const r = await fetch(u, { signal: AbortSignal.timeout(30000) }); const txt = await r.text(); let j; try { j = JSON.parse(txt); } catch (e) { console.log('  not json', r.status, txt.slice(0, 160)); throw e; } return [].concat(j.response.body.items?.item || []); } catch (e) { console.log('  retry', i + 1, e.cause?.code || e.message); await sleep(2000 * (i + 1)); } }
  return [];
}
const findPlaces = new Function("tour", src + "\nreturn findPlaces;")(tour);
for (const [svc, q] of [["KorService2", "박물관"], ["KorService2", "미술관"], ["KorService2", "시장"], ["KorService2", "경주 박물관"], ["KorService2", "불국사"], ["KorService2", "해운대"], ["EngService2", "museum"], ["EngService2", "market"], ["EngService2", "Gyeongbokgung"], ["EngService2", "Bulguksa"], ["KorService2", "경복궁"], ["KorService2", "국립중앙박물관"], ["JpnService2", "博物館"], ["ChsService2", "博物馆"]]) {
  SVC = svc; const r = await findPlaces(q);
  console.log(`== ${svc} "${q}" → ${r.length}`); r.forEach((x, i) => console.log(`   ${i + 1}. ${x.title} [${x.contenttypeid}] ${String(x.addr1 || "").slice(0, 14)}`));
}
