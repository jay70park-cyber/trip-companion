// one-off (12/23): test the app's photo borrowing (borrowImage) on places whose KTO entry has no photo
import dns from "node:dns"; dns.setDefaultResultOrder("ipv4first");
const KEY = process.env.TOURAPI_KEY;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function dataGo(svc, op, p) { const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", ...p });
  for (let i = 0; i < 4; i++) { try { const b = (await (await fetch(`https://apis.data.go.kr/B551011/${svc}/${op}?${qs}`, { signal: AbortSignal.timeout(12000) })).json())?.response?.body; const it = b?.items?.item || []; return Array.isArray(it) ? it : [it]; } catch (e) { await sleep(2000 * (i + 1)); } } return []; }
function meters(a,b,c,d){const R=6371000,r=Math.PI/180,x=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 2*R*Math.asin(Math.sqrt(x));}
// ---- same as index.html
const BORROW_T=new Set(["12","14","15","28","76","78","85","75"]);
async function borrowImage(it){
  if(!BORROW_T.has(String(it.contenttypeid||"")))return "";
  const la=+it.mapy,lo=+it.mapx;if(!isFinite(la)||!isFinite(lo)||!la)return "";
  const r=await dataGo("KorService2","locationBasedList2",{mapX:String(lo),mapY:String(la),radius:"250",arrange:"S",numOfRows:"20",pageNo:"1"});
  const n=x=>String(x||"").replace(/[\s()（）\[\]·.,-]/g,"").toLowerCase();
  const hg=(String(it.title||"").match(/[가-힣][가-힣\s]+/g)||[]).map(n).filter(x=>x.length>=2).sort((a,b)=>b.length-a.length)[0]||"";
  const withImg=(r||[]).filter(x=>x.firstimage&&String(x.contentid)!==String(it.contentid));
  const byName=hg&&withImg.find(x=>{const t=n(x.title);return t.includes(hg)||hg.includes(t);});
  const near=withImg.find(x=>["12","14","15","28"].includes(String(x.contenttypeid))&&meters(la,lo,+x.mapy,+x.mapx)<=120);
  const pick=byName||near;return pick?`${byName?"name":"near"} → ${pick.title} #${pick.contentid} ${pick.firstimage}`:"(none)";
}
// ----
const SV = { ko: "KorService2", en: "EngService2" };
{ const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", contentId: "126498" });
  try { const r = await fetch(`https://apis.data.go.kr/B551011/KorService2/detailCommon2?${qs}`, { signal: AbortSignal.timeout(15000) }); console.log("B RAW", r.status, (await r.text()).slice(0, 300)); } catch (e) { console.log("B RAW error", String(e)); } }
for (const [l, id] of [["en","264550"],["ko","127548"],["ko","264512"],["en","264513"],["en","1266074"],["en","264212"],["ko","2495006"],["en","1266656"],["en","264176"],["en","2944407"],["ko","2661408"]]) {
  const d = (await dataGo(SV[l], "detailCommon2", { contentId: id }))[0];
  if (!d) { console.log(`B ${l} ${id} detail failed`); continue; }
  console.log(`B ${l} ${d.title} (type ${d.contenttypeid}) → ${await borrowImage(d)}`);
}
// a bare pin: Bukchon in Japanese has no KTO entry; the pin carries the Korean name
console.log(`B pin 북촌 한옥마을 → ${await borrowImage({ title: "북촌 한옥마을", mapx: "126.9836", mapy: "37.5826", contenttypeid: "76" })}`);
console.log(`B pin 가평 레일파크 → ${await borrowImage({ title: "가평레일파크", mapx: "127.5100", mapy: "37.8300", contenttypeid: "76" })}`);
