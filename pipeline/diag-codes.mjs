// one-off (12/23): test the app's photo borrowing (borrowImage) on places whose KTO entry has no photo
import dns from "node:dns"; dns.setDefaultResultOrder("ipv4first");
const KEY = process.env.TOURAPI_KEY;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function dataGo(svc, op, p) { const qs = new URLSearchParams({ MobileOS: "ETC", MobileApp: "TripCompanion", _type: "json", ...p });
  for (let i = 0; i < 3; i++) { try { const j = await (await fetch(`https://dev--classy-puffpuff-3becd9.netlify.app/api/tour/${svc}/${op}?${qs}`, { signal: AbortSignal.timeout(20000) })).json(); const b = j?.response?.body; const it = b?.items?.item || []; return Array.isArray(it) ? it : [it]; } catch (e) { await sleep(2000 * (i + 1)); } } return []; }
function meters(a,b,c,d){const R=6371000,r=Math.PI/180,x=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 2*R*Math.asin(Math.sqrt(x));}
// ---- same as index.html
const BORROW_T=new Set(["12","14","15","28","76","78","85","75"]);
async function borrowImage(it){
  if(!BORROW_T.has(String(it.contenttypeid||"")))return "";
  const la=+it.mapy,lo=+it.mapx;if(!isFinite(la)||!isFinite(lo)||!la)return "";
  const r=await dataGo("KorService2","locationBasedList2",{mapX:String(lo),mapY:String(la),radius:"250",arrange:"S",numOfRows:"20",pageNo:"1"});
  const n=x=>String(x||"").replace(/[\s()（）\[\]·.,-]/g,"").toLowerCase();
  // the Korean name, whole and word by word (generic words like 마을·공원 alone never match) — no name, no photo:
  // a neighbour's photo (a museum next to Chinatown) would mislead
  const runs=(String(it.title||"").match(/[가-힣][가-힣\s]*/g)||[]).map(x=>x.trim()).filter(Boolean);
  const GEN=new Set(["한옥마을","마을","공원","관광지","시장","거리","해수욕장","전망대","박물관","테마파크","파크"]);
  const whole=runs.map(n).filter(x=>x.length>=2).sort((a,b)=>b.length-a.length)[0]||"";
  // word by word, without the leading place name ("인천 차이나타운" → 차이나타운; "인천" alone matched a museum)
  const words=[...new Set(runs.flatMap(r=>{const w=r.split(/\s+/);return w.length>1?w.slice(1):w;}).map(n).filter(w=>w.length>=2&&!GEN.has(w)))];
  const withImg=(r||[]).filter(x=>x.firstimage&&String(x.contentid)!==String(it.contentid));
  const pick=(whole&&withImg.find(x=>{const t=n(x.title);return t.includes(whole)||(t.length>=2&&whole.includes(t));}))
    ||withImg.find(x=>words.some(w=>n(x.title).includes(w)));
  return pick?`→ ${pick.title} #${pick.contentid} ${pick.firstimage}`:"(none)";
}
// ----
const SV = { ko: "KorService2", en: "EngService2" };

for (const [l, id] of [["en","264550"],["ko","127548"],["ko","264512"],["en","264513"],["en","1266074"],["en","264212"],["ko","2495006"],["en","1266656"],["en","264176"],["en","2944407"],["ko","2661408"]]) {
  const d = (await dataGo(SV[l], "detailCommon2", { contentId: id }))[0];
  if (!d) { console.log(`B ${l} ${id} detail failed`); continue; }
  console.log(`B ${l} ${d.title} (type ${d.contenttypeid}) → ${await borrowImage(d)}`);
}
// a bare pin: Bukchon in Japanese has no KTO entry; the pin carries the Korean name
console.log(`B pin 북촌 한옥마을 → ${await borrowImage({ title: "북촌 한옥마을", mapx: "126.9836", mapy: "37.5826", contenttypeid: "76" })}`);
console.log(`B pin 가평 레일파크 → ${await borrowImage({ title: "가평레일파크", mapx: "127.5100", mapy: "37.8300", contenttypeid: "76" })}`);
