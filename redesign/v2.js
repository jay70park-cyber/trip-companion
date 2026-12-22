/* K-Trip Companion — Redesign v2 overlay (behaviour).
   Runs after the app's own script in the dated test page (MMDD.html) and only rearranges the screen:
   bottom tabs, full-screen map with a draggable bottom sheet, line icons on chips, saved places,
   developer card only with ?dev=1. All app logic (KTO, TMAP, NAVER Map, audio, 5 languages,
   distance order) stays in index.html and is reused as is. Change list: redesign/CHANGES.md */
(function(){
"use strict";
const $=id=>document.getElementById(id);

/* ---------- R1. sections → tabs (each section lists the tabs it belongs to) ---------- */
const cards=[...document.querySelectorAll("main > section.card")];
const locCard=cards.find(c=>c.querySelector("#modeNear")), searchCard=cards.find(c=>c.querySelector("#chips")),
      listCard=cards.find(c=>c.querySelector("#list")), keyCard=$("keysec");
locCard.dataset.tabs="explore courses hike"; searchCard.dataset.tabs="explore"; listCard.dataset.tabs="explore hike";
$("coursecard").dataset.tabs="courses"; keyCard.dataset.tabs="explore"; document.querySelector("footer.foot").dataset.tabs="explore saved";
const emptyC=document.createElement("section");emptyC.className="card empty";emptyC.id="coursesEmpty";emptyC.dataset.tabs="courses";emptyC.hidden=true;
$("coursecard").after(emptyC);
const savedCard=document.createElement("section");savedCard.className="card";savedCard.id="savedCard";savedCard.dataset.tabs="saved";
savedCard.innerHTML='<h2 id="savedTitle"></h2><ol class="places" id="savedList"></ol>';
document.querySelector("footer.foot").before(savedCard);

/* ---------- R2. bottom sheet + full-screen map layer ---------- */
const guideEl=$("guide");
const sheet=document.createElement("div");sheet.className="sheet";sheet.id="sheet";sheet.hidden=true;sheet.setAttribute("role","dialog");
sheet.innerHTML='<div class="grab" id="grab" aria-hidden="true"></div>';
guideEl.before(sheet);sheet.append(guideEl);
const mapLayer=document.createElement("div");mapLayer.id="mapLayer";mapLayer.hidden=true;
mapLayer.innerHTML='<button type="button" class="mapclose" id="mapClose" aria-label="Close"><svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
sheet.before(mapLayer);

/* ---------- R3. bottom tab bar ---------- */
const nav=document.createElement("nav");nav.className="tabbar";nav.id="tabbar";nav.setAttribute("role","tablist");
const TAB_IC={explore:'<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  courses:'<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>',
  hike:'<path d="M3 19l6.5-11 4 6.5 2.5-4 5 8.5z"/><path d="M8.2 10.2l1.3 1.3 1.3-1.3"/>',
  saved:'<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/>'};
nav.innerHTML=Object.keys(TAB_IC).map(k=>'<button type="button" role="tab" data-tab="'+k+'"><svg viewBox="0 0 24 24">'+TAB_IC[k]+'</svg><span></span></button>').join("");
document.body.append(nav);

/* ---------- strings ---------- */
const UI2={
 en:{tabs:{explore:"Explore",courses:"Walks",hike:"Hiking",saved:"Saved"},saved:"Saved places",savedNone:"Nothing saved yet. Tap ☆ Save on a place or mountain.",save:"☆ Save",saved1:"★ Saved",noCourse:"No walking course for this area yet. Choose another area above."},
 ko:{tabs:{explore:"탐색",courses:"도보코스",hike:"등산",saved:"저장"},saved:"저장한 곳",savedNone:"아직 저장한 곳이 없습니다. 장소나 산에서 ☆ 저장을 누르세요.",save:"☆ 저장",saved1:"★ 저장됨",noCourse:"이 지역에는 아직 도보 코스가 없습니다. 위에서 다른 지역을 골라 보세요."},
 ja:{tabs:{explore:"探す",courses:"散策コース",hike:"登山",saved:"保存"},saved:"保存した場所",savedNone:"まだ保存した場所はありません。場所や山の ☆ 保存 を押してください。",save:"☆ 保存",saved1:"★ 保存済み",noCourse:"この地域にはまだ散策コースがありません。上で別の地域を選んでください。"},
 zhs:{tabs:{explore:"探索",courses:"步行路线",hike:"登山",saved:"收藏"},saved:"已收藏",savedNone:"还没有收藏。点地点或山的 ☆ 收藏。",save:"☆ 收藏",saved1:"★ 已收藏",noCourse:"这个地区还没有步行路线，请在上方选择其他地区。"},
 zht:{tabs:{explore:"探索",courses:"步行路線",hike:"登山",saved:"收藏"},saved:"已收藏",savedNone:"還沒有收藏。點地點或山的 ☆ 收藏。",save:"☆ 收藏",saved1:"★ 已收藏",noCourse:"這個地區還沒有步行路線，請在上方選擇其他地區。"}};
const u2=k=>(UI2[lang]||UI2.en)[k];

/* ---------- R4. line icons on category chips (instead of OS emoji) ---------- */
const svgI=d=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';
const CHIP_IC={
 all:svgI('<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>'),
 sight:svgI('<path d="M3 9.5L12 4l9 5.5"/><path d="M5 9.5h14"/><path d="M6.5 9.5v8M10.5 9.5v8M13.5 9.5v8M17.5 9.5v8"/><path d="M4 20h16"/>'),
 temple:svgI('<path d="M12 20c-4 0-7-2.5-7-5.5 2 0 4 .8 5.2 2.2"/><path d="M12 20c4 0 7-2.5 7-5.5-2 0-4 .8-5.2 2.2"/><path d="M12 19c-2-2-2.6-6 0-10 2.6 4 2 8 0 10z"/>'),
 hike:svgI('<path d="M3 19l6.5-11 4 6.5 2.5-4 5 8.5z"/>'),
 island:svgI('<path d="M3 18.5c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0"/><path d="M6.5 15.5c1.5-2.5 4-3.5 7-3.5s5.5 1 7 3.5"/><path d="M12.5 12c-.3-3 .2-5.5 1.5-7.5"/><path d="M14 4.5c-2-.8-4-.3-5 1.2M14 4.5c1.8-.9 3.8-.4 4.8 1.1M14 4.5c.3 1.8-.4 3.3-1.6 4"/>'),
 culture:svgI('<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.6-.9 1.2-1.8-.5-1-.1-2.2 1.2-2.2H17a3.5 3.5 0 0 0 3.5-3.5c0-5.2-3.8-9.5-8.5-9.5z"/><circle cx="7.8" cy="11" r="1"/><circle cx="10.5" cy="7.5" r="1"/><circle cx="15" cy="8" r="1"/>'),
 festival:svgI('<path d="M4 20l5-13 8 8z"/><path d="M14 4.5l.5 2M18.5 6l-1.5 1.5M19.5 10.5l-2 .5"/>'),
 food:svgI('<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M9 4.5v3.5M12 3.5v4.5M15 4.5v3.5"/>'),
 shop:svgI('<path d="M5 8h14l-1 12H6z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/>'),
 stay:svgI('<path d="M3 18V7M3 14h18v4M21 14v-2.5a3 3 0 0 0-3-3h-7v5.5"/><circle cx="7" cy="11" r="1.8"/>')};
const EMOJI2IC={"🏯":"sight","🪷":"temple","⛰️":"hike","🏝":"island","🎨":"culture","🎉":"festival","🍜":"food","🛍":"shop","🛏":"stay"};
const _renderChips=renderChips;
renderChips=function(){_renderChips.apply(this,arguments);
  for(const b of document.querySelectorAll("#chips button")){
    const txt=b.textContent,sp=txt.indexOf(" "),head=sp>0?txt.slice(0,sp):"";
    const key=EMOJI2IC[head]||(head&&/\p{Extended_Pictographic}/u.test(head)?"all":"all");
    const label=EMOJI2IC[head]||/\p{Extended_Pictographic}/u.test(head)?txt.slice(sp+1):txt;
    b.innerHTML=CHIP_IC[key];b.append(document.createTextNode(label));
  }
  // "All" (12/18, Jay): guide avatar | "See all" + data source | round Korean flag.
  // The second line names the data source, not a recommendation: the places are KTO tourism data, KTO did not pick them.
  const ALLTXT={en:["See all","Korea Tourism Organization data"],ko:["전체 보기","한국관광공사 관광정보"],ja:["すべて見る","韓国観光公社の観光情報"],
    zhs:["查看全部","韩国观光公社旅游信息"],zht:["查看全部","韓國觀光公社旅遊資訊"]};
  const all=document.querySelector("#chips button");
  if(all){const [t1,t2]=ALLTXT[lang]||ALLTXT.en;all.classList.add("allchip");all.innerHTML="";
    const av=document.createElement("img");av.src="icons/guide-jay.webp";av.alt="";av.width=46;av.height=46;av.className="chipav";av.decoding="async";
    const fl=document.createElement("img");fl.src="icons/kr-round.svg";fl.alt="";fl.width=46;fl.height=46;fl.className="chipflag";
    const tx=el("span","chiptext");tx.append(el("b",null,t1),el("small",null,t2));
    all.append(av,tx,fl);all.setAttribute("aria-label",t1);}
  if(typeof fitChips==="function")fitChips();
};

/* ---------- R5. saved places and mountains (this device only) ---------- */
function savedAll(){try{return JSON.parse(store.get("saved")||"[]")}catch(e){return[]}}
const savedKey=(type,x)=>type==="hike"?"hike:"+x.id:"place:"+(x.contentid||x.title);
const isSaved=(type,x)=>savedAll().some(s=>s.k===savedKey(type,x));
function toggleSaved(type,x){const k=savedKey(type,x);let a=savedAll();
  if(a.some(s=>s.k===k))a=a.filter(s=>s.k!==k);else a.unshift({k,type,x:type==="hike"?{id:x.id}:x,at:Date.now()});
  store.set("saved",JSON.stringify(a.slice(0,100)));}
function saveBtn(type,x){const b=el("button","ghost small savebtn");b.type="button";
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/></svg>';
  const set=()=>{const on=isSaved(type,x);const tx=on?u2("saved1"):u2("save");b.setAttribute("aria-label",tx);b.title=tx;b.setAttribute("aria-pressed",String(on));};set();
  b.onclick=()=>{toggleSaved(type,x);set();if(document.body.dataset.tab==="saved")renderSaved();};return b;}
// add a Save button to each row the app draws (same order as the items it was given)
// 12/19 (Jay): every category chip starts its icon at the same spot and its text at the same spot. The icon+text block of the
// widest chip is centred; every other chip uses that same left edge. Runs after fitChips picks 3 or 2 columns.
const _fitChips=fitChips;
fitChips=function(){const c=$("chips");if(!c)return _fitChips.apply(this,arguments);
  // the first chip is "All" (photo | text | flag): it may not have its .allchip class yet when this runs, so skip it by position
  const bs=[...c.querySelectorAll("button:not(:first-child):not(.allchip)")];c.querySelectorAll("button").forEach(b=>{b.style.paddingLeft="";b.style.paddingRight="";b.style.justifyContent="";});
  _fitChips.apply(this,arguments);
  const inner=b=>{const sv=b.querySelector("svg"),tn=[...b.childNodes].find(n=>n.nodeType===3);if(!tn)return 0;const r=document.createRange();r.selectNodeContents(tn);
      return (sv?sv.getBoundingClientRect().width+(parseFloat(getComputedStyle(b).columnGap)||0):0)+r.getBoundingClientRect().width;};
  requestAnimationFrame(()=>requestAnimationFrame(()=>fitChipsAlign(c,bs,inner)));};
function fitChipsAlign(c,bs,inner){
    const maxIn=Math.max(0,...bs.map(inner));
    const colW=Math.min(...bs.map(b=>b.getBoundingClientRect().width));
    // same start for all needs the widest icon+text plus both edges to fit; if not, use two columns (LAYOUT.md rule 7)
    if(colW-maxIn<14&&!c.classList.contains("two")){c.classList.add("two");return requestAnimationFrame(()=>fitChipsAlign(c,bs,inner));}
    const pad=Math.max(6,Math.floor((colW-maxIn)/2)-2);   // a chip spanning the last row keeps the column's left edge
    for(const b of bs){
      b.style.justifyContent="flex-start";b.style.paddingLeft=pad+"px";b.style.paddingRight="4px";}
}
// 12/19 LAYOUT.md rule 8: a number and its unit never split across lines ("6" / "km"). Any text the app draws —
// including course and guide text from data files — gets a no-break space between them.
const UNIT_RE=/(\d)[ ](m|km|min|분|分钟|分)(?![A-Za-z])/g;
function joinUnits(root){if(!root)return;const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
  while((n=tw.nextNode())){const v=n.nodeValue;if(/\d /.test(v)){const w=v.replace(UNIT_RE,"$1\u00a0$2");if(w!==v)n.nodeValue=w;}}}
new MutationObserver(ms=>{for(const m of ms)for(const a of m.addedNodes)if(a.nodeType===1)joinUnits(a);else if(a.nodeType===3&&a.parentNode)joinUnits(a.parentNode);})
  .observe(document.body,{childList:true,subtree:true});
joinUnits(document.body);
const _renderList=renderList;
renderList=function(items){_renderList.apply(this,arguments);
  [...$("list").children].forEach((li,i)=>{const it=items[i],acts=li.querySelector(".acts");if(it&&acts&&!acts.querySelector(".savebtn"))acts.append(saveBtn("place",it));});};
const _searchHikes=searchHikes;
searchHikes=async function(){await _searchHikes.apply(this,arguments);const ms=await loadHikes();if(!ms)return;
  for(const li of $("list").children){const name=li.querySelector(".t")?.textContent,m=ms.find(x=>L10(x.name)===name),acts=li.querySelector(".acts");
    if(m&&acts)acts.append(saveBtn("hike",m));const th=li.querySelector(".hikethumb");if(th)th.innerHTML=CHIP_IC.hike;}};
async function renderSaved(){
  $("savedTitle").textContent=u2("saved");const ul=$("savedList");ul.innerHTML="";
  const a=savedAll();
  if(!a.length){const li=el("li","empty");li.innerHTML=svgI('<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/>');li.append(document.createTextNode(u2("savedNone")));ul.append(li);return;}
  const ms=a.some(s=>s.type==="hike")?await loadHikes():null,pos=origin();
  for(const s of a){
    const li=el("li"),info=el("div","info"),acts=el("div","acts");
    if(s.type==="hike"){const m=(ms||[]).find(x=>x.id===s.x.id);if(!m)continue;
      info.append(el("div","t",L10(m.name)),el("div","pm",[m.heightM?m.heightM+" m":"",hk("diff")[m.difficulty],L10(m.time)].filter(Boolean).join(" · ")));
      const g=el("button","small",hk("guide"));g.type="button";g.onclick=()=>openHike(m);acts.append(g,saveBtn("hike",m));
      const th=el("div","thumb hikethumb");th.innerHTML=CHIP_IC.hike;li.append(th,info);
    }else{const it=s.x;
      const addr=el("div","a");if(pos&&it.mapy)addr.append(el("span","d",fmtD(meters(pos.lat,pos.lng,+it.mapy,+it.mapx))));addr.append(document.createTextNode([it.addr1,it.addr2].filter(Boolean).join(" ")));
      info.append(el("div","t",it.title||""),addr);
      const g=el("button","small",t("guide"));g.type="button";g.onclick=()=>openGuide(it);acts.append(g,saveBtn("place",it));
      li.append(img(it,"thumb"),info);}
    info.append(acts);ul.append(li);
  }
}

// 11/30: the action buttons get their own full-width row under the photo + text (so they never squeeze, even with large system fonts)
function liftActs(ul){for(const li of ul.children){const a=li.querySelector(":scope>.info>.acts");if(a)li.append(a);}}
for(const id of ["list","savedList"]){const ul=$(id);if(ul){new MutationObserver(()=>liftActs(ul)).observe(ul,{childList:true});liftActs(ul);}}
// 12/19: a list drawn before this file finished loading (slow network right after an update) still gets its Save button and button row
try{if(typeof lastItems!=="undefined"&&lastItems)[...$("list").children].forEach((li,i)=>{const it=lastItems[i],acts=li.querySelector(".acts");if(it&&acts&&!acts.querySelector(".savebtn"))acts.append(saveBtn("place",it));});}catch(e){}

/* ---------- R6. tabs ---------- */
function tabLabels(){for(const b of nav.querySelectorAll("button"))b.querySelector("span").textContent=u2("tabs")[b.dataset.tab];}
async function setTab(tab,{silent}={}){
  document.body.dataset.tab=tab;store.set("tab",tab);
  for(const b of nav.querySelectorAll("button"))b.setAttribute("aria-selected",String(b.dataset.tab===tab));
  closeSheet();window.scrollTo({top:0});
  if(silent)return;
  if(tab==="hike"){if(cat!=="hike"){cat="hike";renderChips();}search();}
  else if(tab==="explore"){if(cat==="hike"){cat="";renderChips();search();}}
  else if(tab==="courses"){await renderCourseCard();const none=$("coursecard").hidden;emptyC.hidden=!none;emptyC.textContent=none?u2("noCourse"):"";}
  else if(tab==="saved")renderSaved();
}
nav.querySelectorAll("button").forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
// changing the area while on the Walks tab refreshes the course card
$("area").addEventListener("change",()=>{if(document.body.dataset.tab==="courses")setTab("courses");});

/* ---------- R7. the sheet: open/close, map in the layer behind it, drag, back button ---------- */
const SNAP={full:4,half:46,peek:74};   // % of the sheet hidden below the screen edge
let sheetState="half",pushed=false;
const setY=p=>{sheet.style.setProperty("--sheet-y",p+"%");sheet.style.setProperty("--sheet-yn",String(p/100));};
function setSheet(state){sheetState=state;setY(SNAP[state]);}
// height of the map that is not covered by the sheet
function freeMapH(){const ml=mapLayer.getBoundingClientRect(),sh=sheet.getBoundingClientRect();return Math.max(80,Math.min(ml.bottom,sh.top)-ml.top);}
function refreshMap(fit){setTimeout(()=>{try{if(!map)return;const b=$("map");
  if(engine==="naver")map.setSize(new naver.maps.Size(b.clientWidth,b.clientHeight));else map.invalidateSize();
  if(fit)fitAll();}catch(e){}},320);}
// fit the route into the part of the map above the sheet (not under it);
// your position is included only when it is near (otherwise the map zooms out to the whole region)
const _fitAll=fitAll;
fitAll=function(){
  if(sheet.hidden||!map)return _fitAll.apply(this,arguments);
  try{
    const pts=[destLL,originLL,...routePts].filter(Boolean);
    if(gpsPos&&destLL&&meters(gpsPos.lat,gpsPos.lng,destLL[0],destLL[1])<15000)pts.push([gpsPos.lat,gpsPos.lng]);
    let s=90,w=180,n=-90,e=-180;for(const q of pts){s=Math.min(s,q[0]);n=Math.max(n,q[0]);w=Math.min(w,q[1]);e=Math.max(e,q[1]);}
    const b=$("map"),covered=Math.max(0,b.clientHeight-freeMapH());
    if(engine==="naver"){map.fitBounds(new naver.maps.LatLngBounds(N([s,w]),N([n,e])),{top:70,right:30,bottom:covered+30,left:30});if(map.getZoom()>17)map.setZoom(17);}
    else map.fitBounds([[s,w],[n,e]],{paddingTopLeft:[30,70],paddingBottomRight:[30,covered+30],maxZoom:17});
  }catch(err){_fitAll.apply(this,arguments);}
};
function wholeShown(v){const b=mapLayer.querySelector('[data-fab="whole"]');if(b)b.hidden=!v;}
const _fitShown=fitAll;
fitAll=function(){const r=_fitShown.apply(this,arguments);wholeShown(false);return r;};
for(const ev of ["pointerdown","wheel","touchstart"])mapLayer.addEventListener(ev,e=>{if(e.target.closest&&e.target.closest("#map"))wholeShown(true);},{passive:true});
function openSheet(){sheet.hidden=false;mapLayer.hidden=false;document.body.classList.add("sheet-open");setSheet("half");refreshMap(true);setTimeout(()=>refreshMap(true),1200);
  if(!pushed){history.pushState({sheet:1},"");pushed=true;}}
function closeSheet(){if(sheet.hidden)return;stopSpeaking();guideEl.hidden=true;}
new MutationObserver(()=>{
  if(guideEl.hidden){sheet.hidden=true;mapLayer.hidden=true;document.body.classList.remove("sheet-open");
    for(const old of [...mapLayer.querySelectorAll("#map,.mapfabs,.mapnote")])old.remove(); // a closed guide leaves no stale map or map buttons behind
    if(pushed){pushed=false;if(history.state&&history.state.sheet)history.back();}}
  else if(sheet.hidden)openSheet();
}).observe(guideEl,{attributes:true,attributeFilter:["hidden"]});
// the app puts its map inside the guide; move that same element to the full-screen layer
new MutationObserver(()=>{
  const m=guideEl.querySelector("#map");
  if(m){for(const old of [...mapLayer.querySelectorAll("#map")])if(old!==m)old.remove();mapLayer.append(m);refreshMap(false);guideEl.scrollTop=0;}
}).observe(guideEl,{childList:true});
// 11/30: the map buttons (Follow me / Whole route) and the map credit belong on the map, not at the top of the sheet
const FAB_IC={follow:'<path d="M12 3.5l6.5 16-6.5-3.6-6.5 3.6z"/>',whole:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><circle cx="12" cy="12" r="2.2"/>'};
function fabify(){
  const tools=guideEl.querySelector(".maptools");if(!tools)return;
  for(const old of [...mapLayer.querySelectorAll(".mapfabs,.mapnote")])old.remove();
  const box=el("div","mapfabs");const [fb,ab]=tools.querySelectorAll("button");const note=tools.querySelector("#mapnote");
  for(const [b,k] of [[fb,"follow"],[ab,"whole"]]){if(!b)continue;b.dataset.fab=k;b.title=b.textContent;b.setAttribute("aria-label",b.textContent);
    b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+FAB_IC[k]+'</svg>';box.append(b);}
  if(ab)ab.addEventListener("click",()=>{if(sheetState==="full")setSheet("half");});
  if(ab)ab.hidden=true;
  if(fb)fb.addEventListener("click",()=>{if(sheetState==="full")setSheet("half");});
  if(note){note.className="mapnote";mapLayer.append(note);}
  tools.remove();mapLayer.append(box);
}
new MutationObserver(fabify).observe(guideEl,{childList:true});
// the app writes the follow button's label as text; keep it an icon (state shown by aria-pressed)
const _setFollow=setFollow;
setFollow=function(v){_setFollow.apply(this,arguments);const b=$("followBtn");if(b&&b.dataset.fab){const tx=b.textContent;
  if(tx){b.title=tx;b.setAttribute("aria-label",tx);b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+FAB_IC.follow+'</svg>';}
  b.setAttribute("aria-pressed",String(!!v));}if(v)wholeShown(true);};
// Android back / browser back closes the sheet instead of leaving the app
addEventListener("popstate",()=>{if(pushed){pushed=false;closeSheet();}});
$("mapClose").onclick=closeSheet;
addEventListener("keydown",e=>{if(e.key==="Escape"&&!sheet.hidden)closeSheet();});
// drag: from the handle anywhere; from the content when it is scrolled to the top (down) or the sheet is not full (up)
(function(){
  let y0=0,start=0,h=0,mode=null,lastY=0,lastT=0,vel=0;
  const cur=()=>parseFloat(sheet.style.getPropertyValue("--sheet-y"))||SNAP[sheetState];
  function begin(y){y0=lastY=y;lastT=performance.now();vel=0;start=cur();h=sheet.getBoundingClientRect().height;mode="pending";}
  function moveTo(y,fromContent){
    const dy=y-y0;
    if(mode==="pending"){
      if(Math.abs(dy)<6)return false;
      if(fromContent){const top=guideEl.scrollTop<=0;
        if(!((dy>0&&top)||(dy<0&&sheetState!=="full"))){mode=null;return false;}}
      mode="drag";sheet.classList.add("dragging");
    }
    if(mode!=="drag")return false;
    const now=performance.now();vel=(y-lastY)/Math.max(1,now-lastT);lastY=y;lastT=now;
    setY(Math.min(92,Math.max(0,start+dy/h*100)));return true;
  }
  function end(){
    if(mode!=="drag"){mode=null;return;}
    mode=null;sheet.classList.remove("dragging");const p=cur();
    if(p>84||(vel>0.9&&sheetState==="peek")){setSheet("peek");closeSheet();return;}
    let next;
    if(Math.abs(vel)>0.45)next=vel<0?(p<SNAP.half?"full":"half"):(p>SNAP.half?"peek":"half");
    else next=Object.keys(SNAP).sort((a,b)=>Math.abs(SNAP[a]-p)-Math.abs(SNAP[b]-p))[0];
    setSheet(next);refreshMap(true);
  }
  const grab=$("grab");
  grab.addEventListener("pointerdown",e=>{begin(e.clientY);grab.setPointerCapture?.(e.pointerId);});
  grab.addEventListener("pointermove",e=>{if(mode)moveTo(e.clientY,false);});
  grab.addEventListener("pointerup",end);grab.addEventListener("pointercancel",end);
  grab.addEventListener("click",()=>setSheet(sheetState==="full"?"half":"full"));
  guideEl.addEventListener("touchstart",e=>{if(e.touches.length===1)begin(e.touches[0].clientY);},{passive:true});
  guideEl.addEventListener("touchmove",e=>{if(!mode)return;if(moveTo(e.touches[0].clientY,true))e.preventDefault();},{passive:false});
  guideEl.addEventListener("touchend",end);guideEl.addEventListener("touchcancel",end);
})();

/* ---------- S. strings for stage 2 ---------- */
const UI3={
 en:{play:"Play",pause:"Pause",back15:"Back 15 seconds",cc:"Subtitles",close:"Stop",stop:n=>"Stop "+n,
  safe:"Safe",caution:"Caution",danger:"Danger",now:"Now",back:"Back down",sunset:"Sunset",dark:"The sun has already set. Do not start a hike now.",
  gaugeSafe:"You should be down well before sunset.",gaugeCaution:"Tight: less than an hour of daylight to spare. Keep a steady pace and set a turn-back time.",gaugeDanger:"You would still be on the mountain after sunset. Start earlier or choose a shorter route.",
  sos:"119 Emergency (copies my location)",sosNote:"Copies your GPS coordinates, then calls 119 (fire & rescue). Read out the coordinates and the number on the nearest yellow trail signpost (National Point Number).",copied:"Location copied",noFix:"Location not available — describe where you are.",
  tipTitle:"Before you open the map app",tipNaver:"NAVER Map: works best in the app. If it isn't installed, get “NAVER Map” from the Play Store / App Store first. To use it in English, Japanese or Chinese: open the app → Settings → Language.",tipKakao:"Kakao Map: opens in the app if installed, otherwise in the web browser. It shows mostly Korean — the place name from K-Trip helps you check you have the right place.",tipGo:"Open",tipCancel:"Cancel"},
 ko:{play:"재생",pause:"일시정지",back15:"15초 뒤로",cc:"자막",close:"정지",stop:n=>n+"번 지점",
  safe:"안전",caution:"주의",danger:"위험",now:"지금",back:"예상 하산",sunset:"일몰",dark:"이미 해가 졌습니다. 지금은 산행을 시작하지 마세요.",
  gaugeSafe:"일몰 전에 여유 있게 하산할 수 있습니다.",gaugeCaution:"빠듯합니다: 일몰까지 여유가 1시간이 안 됩니다. 페이스를 유지하고 되돌아올 시각을 정하세요.",gaugeDanger:"일몰 뒤에도 산에 있게 됩니다. 일찍 출발하거나 짧은 코스를 고르세요.",
  sos:"119 긴급 신고 (내 위치 복사)",sosNote:"현재 GPS 좌표를 복사한 뒤 119(소방·구조)로 전화를 겁니다. 좌표와 가장 가까운 노란색 등산로 표지판의 국가지점번호를 알려 주세요.",copied:"위치를 복사했습니다",noFix:"위치를 확인할 수 없습니다 — 주변 지형지물을 설명하세요.",
  tipTitle:"지도 앱을 열기 전에",tipNaver:"네이버지도: 앱에서 가장 잘 동작합니다. 설치되어 있지 않으면 Play 스토어/App Store에서 ‘네이버지도’를 먼저 설치하세요. 영어·일본어·중국어로 보려면 앱 → 설정 → 언어에서 바꿀 수 있습니다.",tipKakao:"카카오맵: 앱이 있으면 앱으로, 없으면 웹 브라우저로 열립니다. 주로 한국어로 표시되니, K-Trip에 보이는 장소 이름으로 맞는 곳인지 확인하세요.",tipGo:"열기",tipCancel:"취소"},
 ja:{play:"再生",pause:"一時停止",back15:"15秒戻る",cc:"字幕",close:"停止",stop:n=>"スポット"+n,
  safe:"安全",caution:"注意",danger:"危険",now:"今",back:"下山予定",sunset:"日の入り",dark:"すでに日が沈みました。今から登山を始めないでください。",
  gaugeSafe:"日の入り前に余裕を持って下山できます。",gaugeCaution:"ぎりぎりです。日の入りまでの余裕が1時間未満です。ペースを保ち、引き返す時刻を決めてください。",gaugeDanger:"日の入り後も山にいることになります。早めに出発するか、短いコースを選んでください。",
  sos:"119 緊急通報（現在地をコピー）",sosNote:"現在のGPS座標をコピーしてから119（消防・救助）に電話します。座標と、近くの黄色い登山道標識の「国家地点番号」を伝えてください。",copied:"現在地をコピーしました",noFix:"位置を取得できません。周りの目印を伝えてください。",
  tipTitle:"地図アプリを開く前に",tipNaver:"NAVER Map：アプリで使うのが一番です。未インストールなら Play ストア / App Store で「NAVER Map」を先に入れてください。日本語・英語・中国語にするには、アプリ → 設定 → 言語。",tipKakao:"Kakao Map：アプリがあればアプリで、なければブラウザで開きます。表示は主に韓国語なので、K-Trip の場所名で確認してください。",tipGo:"開く",tipCancel:"キャンセル"},
 zhs:{play:"播放",pause:"暂停",back15:"后退15秒",cc:"字幕",close:"停止",stop:n=>"第"+n+"站",
  safe:"安全",caution:"注意",danger:"危险",now:"现在",back:"预计下山",sunset:"日落",dark:"太阳已经落山，现在不要开始登山。",
  gaugeSafe:"可以在日落前从容下山。",gaugeCaution:"时间紧张：距日落不到1小时余量。请保持节奏并定好折返时间。",gaugeDanger:"日落后您仍会在山上。请早点出发或选择较短路线。",
  sos:"119 紧急求救（复制我的位置）",sosNote:"先复制当前GPS坐标，再拨打119（消防·救援）。请报出坐标和附近黄色登山路标上的“国家地点编号”。",copied:"已复制位置",noFix:"无法获取位置，请描述周围的地标。",
  tipTitle:"打开地图应用前",tipNaver:"NAVER Map：在应用中使用效果最好。如未安装，请先在 Play 商店 / App Store 安装“NAVER Map”。切换为中文、英文或日文：应用 → 设置 → 语言。",tipKakao:"Kakao Map：已安装则在应用中打开，否则在浏览器中打开。界面以韩文为主，请用 K-Trip 中的地点名称核对。",tipGo:"打开",tipCancel:"取消"},
 zht:{play:"播放",pause:"暫停",back15:"倒退15秒",cc:"字幕",close:"停止",stop:n=>"第"+n+"站",
  safe:"安全",caution:"注意",danger:"危險",now:"現在",back:"預計下山",sunset:"日落",dark:"太陽已經下山，現在不要開始登山。",
  gaugeSafe:"可以在日落前從容下山。",gaugeCaution:"時間緊湊：距日落不到1小時餘裕。請保持節奏並訂好折返時間。",gaugeDanger:"日落後您仍會在山上。請提早出發或選擇較短路線。",
  sos:"119 緊急求救（複製我的位置）",sosNote:"先複製目前GPS座標，再撥打119（消防・救援）。請報出座標和附近黃色登山路標上的「國家地點編號」。",copied:"已複製位置",noFix:"無法取得位置，請描述周圍的地標。",
  tipTitle:"開啟地圖App前",tipNaver:"NAVER Map：在App中使用效果最好。如未安裝，請先在 Play 商店 / App Store 安裝「NAVER Map」。切換為中文、英文或日文：App → 設定 → 語言。",tipKakao:"Kakao Map：已安裝則在App中開啟，否則在瀏覽器中開啟。介面以韓文為主，請用 K-Trip 中的地點名稱核對。",tipGo:"開啟",tipCancel:"取消"}};
const u3=k=>(UI3[lang]||UI3.en)[k];
const IC={play:'<path d="M8 5.5v13l10.5-6.5z"/>',pause:'<path d="M8 5.5v13M16 5.5v13"/>',
  back15:'<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v3.5H8"/><text x="12" y="15.2" text-anchor="middle" font-size="7" font-weight="700" fill="currentColor" stroke="none">15</text>',
  cc:'<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M10.5 10.3a2 2 0 1 0 0 3.4M16.5 10.3a2 2 0 1 0 0 3.4"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',sos:'<path d="M12 3.5l9 16H3z"/><path d="M12 10v4.5M12 17.2v.3"/>'};
const ic=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>';

/* ---------- P. floating audio mini player + lock-screen controls (Media Session) ---------- */
const player=document.createElement("div");player.className="miniplayer";player.id="miniplayer";player.hidden=true;
player.innerHTML='<div class="mp-n" id="mpN"></div><div class="mp-txt"><div class="mp-t" id="mpT"></div><div class="mp-sub" id="mpSub" hidden></div></div>'+
  '<button type="button" class="mp-b" id="mpBack">'+ic("back15")+'</button><button type="button" class="mp-b mp-main" id="mpPlay">'+ic("pause")+'</button>'+
  '<button type="button" class="mp-b" id="mpCC" aria-pressed="false">'+ic("cc")+'</button><button type="button" class="mp-b" id="mpX">'+ic("x")+'</button>';
document.body.append(player);
let mp={s:null,btn:null,lines:[],idx:0,ttsU:null,ccOn:store.get("cc")==="1"};
// remember which sentence the phone's voice is reading (for subtitles and "back 15 s")
if("speechSynthesis" in window){const _speak=speechSynthesis.speak.bind(speechSynthesis);
  speechSynthesis.speak=function(u){mp.ttsU=u;const i=mp.lines.indexOf(u.text);if(i>=0)mp.idx=i;updateSub();return _speak(u);};}
const isRec=()=>!!(narr&&mp.s);
function playing(){if(narr)return !narr.paused;try{return speechSynthesis.speaking&&!speechSynthesis.paused;}catch(e){return false;}}
function updateSub(){const sub=$("mpSub");sub.hidden=!mp.ccOn;if(!mp.ccOn||!mp.s)return;
  let i=mp.idx;
  if(narr&&narr.duration>0){ // recorded narration: estimate the sentence from the playback position
    const tot=mp.lines.reduce((a,x)=>a+x.length,0),at=narr.currentTime/narr.duration*tot;let acc=0;i=0;
    for(;i<mp.lines.length-1;i++){acc+=mp.lines[i].length;if(acc>at)break;}}
  sub.textContent=mp.lines[i]||"";}
function updatePlayer(){
  if(!mp.s)return;
  if(!speakingBtn&&!narr){hidePlayer();return;}
  const on=playing();$("mpPlay").innerHTML=ic(on?"pause":"play");$("mpPlay").setAttribute("aria-label",u3(on?"pause":"play"));
  $("mpCC").setAttribute("aria-pressed",String(mp.ccOn));updateSub();
  if("mediaSession" in navigator)try{navigator.mediaSession.playbackState=on?"playing":"paused";}catch(e){}
}
function showPlayer(s,btn){
  mp.s=s;mp.btn=btn;mp.idx=0;mp.lines=[L10(s.name)+"."].concat(sentences(L10(s.text)));
  $("mpN").textContent=s.n?s.n:"♪";$("mpT").textContent=L10(s.name);
  for(const [id,k] of [["mpBack","back15"],["mpCC","cc"],["mpX","close"]])$(id).setAttribute("aria-label",u3(k));
  player.hidden=false;document.body.classList.add("player-on");updatePlayer();
  if("mediaSession" in navigator){try{
    navigator.mediaSession.metadata=new MediaMetadata({title:L10(s.name),artist:"K-Trip Companion",album:(current&&current.title)||"",
      artwork:[{src:"icons/icon-192.png",sizes:"192x192",type:"image/png"},{src:"icons/icon-512.png",sizes:"512x512",type:"image/png"}]});
    navigator.mediaSession.setActionHandler("play",()=>togglePlay(true));
    navigator.mediaSession.setActionHandler("pause",()=>togglePlay(false));
    navigator.mediaSession.setActionHandler("seekbackward",()=>back15());
    navigator.mediaSession.setActionHandler("stop",()=>stopSpeaking());
  }catch(e){}}
}
function hidePlayer(){mp.s=null;player.hidden=true;document.body.classList.remove("player-on");
  if("mediaSession" in navigator)try{navigator.mediaSession.playbackState="none";navigator.mediaSession.metadata=null;}catch(e){}}
function togglePlay(want){const on=playing();if(want===undefined)want=!on;
  if(narr){want?narr.play().catch(()=>{}):narr.pause();}
  else try{want?speechSynthesis.resume():speechSynthesis.pause();}catch(e){}
  setTimeout(updatePlayer,60);}
function back15(){
  if(narr){narr.currentTime=Math.max(0,narr.currentTime-15);updatePlayer();return;}
  // the phone's voice cannot seek: restart about two sentences (≈15 s) earlier
  if(!mp.s||!speakingBtn)return;const btn=speakingBtn,from=Math.max(0,mp.idx-2),rest=mp.lines.slice(from);
  if(mp.ttsU){mp.ttsU.onend=null;mp.ttsU.onerror=null;}speakQ=[];try{speechSynthesis.cancel();}catch(e){}
  const first=rest.shift()||"";const s2={name:{[lang]:first.replace(/[.。．]$/,"")},text:{[lang]:rest.join(" ")}};
  const done=()=>{if(speakingBtn===btn){btn.textContent=t("listen");speakingBtn=null;}narr=null;};
  setTimeout(()=>{speakingBtn=btn;deviceSpeak(s2,btn,done);mp.idx=from;updatePlayer();},120);
}
$("mpPlay").onclick=()=>togglePlay();$("mpBack").onclick=back15;$("mpX").onclick=()=>{stopSpeaking();hidePlayer();};
$("mpCC").onclick=()=>{mp.ccOn=!mp.ccOn;store.set("cc",mp.ccOn?"1":"0");updatePlayer();};
const _toggleSpeak=toggleSpeak;
toggleSpeak=function(s,btn){_toggleSpeak.apply(this,arguments);if(speakingBtn===btn)showPlayer(s,btn);else hidePlayer();};
setInterval(()=>{if(mp.s)updatePlayer();},400);

/* ---------- H. hiking safety: sunset gauge + one-touch 119 ---------- */
function gauge(m){
  const now=new Date(),ss=sunsetAt(m.trailhead.lat,m.trailhead.lng),need=(m.upMin*1.8+30)*6e4,ret=new Date(now.getTime()+need);
  const box=el("div","gauge");
  if(now>=ss&&now.getHours()>=12){box.classList.add("danger");box.append(el("div","g-head",u3("danger")+" · "+u3("dark")));return box;}
  const level=ret>ss?"danger":ret>new Date(ss.getTime()-36e5)?"caution":"safe";
  box.classList.add(level);
  const end=new Date(Math.max(ss.getTime(),ret.getTime())+30*6e4),span=end-now,pct=d=>Math.max(0,Math.min(100,(d-now)/span*100));
  const head=el("div","g-head");head.append(el("span","g-chip",u3(level)),document.createTextNode(" "+u3(level==="safe"?"gaugeSafe":level==="caution"?"gaugeCaution":"gaugeDanger")));
  const bar=el("div","g-bar");
  const cut1=pct(new Date(ss.getTime()-36e5)),cut2=pct(ss);
  bar.style.setProperty("--c1",cut1+"%");bar.style.setProperty("--c2",cut2+"%");
  const mk=(cls,p,label)=>{const x=el("div","g-mk "+cls);x.style.left=p+"%";x.append(el("span",null,label));return x;};
  bar.append(mk("g-ret",pct(ret),u3("back")+" "+hhmm(ret)),mk("g-ss",cut2,u3("sunset")+" "+hhmm(ss)));
  const axis=el("div","g-axis");axis.append(el("span",null,u3("now")+" "+hhmm(now)),el("span",null,hhmm(end)));
  box.append(head,bar,axis);return box;
}
function sosBlock(m){
  const wrap=el("div","sos");
  const b=el("a","sosbtn");b.href="tel:119";b.innerHTML=ic("sos");b.append(document.createTextNode(u3("sos")));
  const out=el("div","meta sos-out");
  b.addEventListener("click",()=>{ // copy first (inside the tap), then the phone dialer opens
    const p=gpsPos;
    if(p){const txt=p.lat.toFixed(5)+", "+p.lng.toFixed(5)+" ("+L10(m.name)+")";out.textContent="📍 "+txt;
      try{navigator.clipboard&&navigator.clipboard.writeText(txt).then(()=>{out.textContent="✓ "+u3("copied")+": "+txt;});}catch(e){}}
    else{out.textContent=u3("noFix");if(watchId===null&&hasConsent())$("gps").click();}
  });
  wrap.append(b,el("div","meta",u3("sosNote")),out);return wrap;
}
const _openHike=openHike;
openHike=async function(m){
  const p=_openHike.apply(this,arguments);
  // replace the plain sunset line with the gauge, and add the 119 button under it
  const line=[...guideEl.children].find(x=>/^🌇/.test(x.textContent||""));
  if(line){const g=gauge(m);line.replaceWith(g);g.after(sosBlock(m));}
  return p;
};

/* ---------- T. first-time tip before handing off to NAVER Map / Kakao Map ---------- */
const tip=document.createElement("div");tip.className="tipwrap";tip.hidden=true;
tip.innerHTML='<div class="tipbox" role="dialog" aria-modal="true"><h3 id="tipT"></h3><p id="tipN"></p><p id="tipK"></p><div class="row"><button type="button" id="tipGo"></button><button type="button" class="ghost" id="tipNo"></button></div></div>';
document.body.append(tip);
let tipTarget=null;
document.addEventListener("click",e=>{
  const a=e.target.closest&&e.target.closest("a,button");if(!a||!guideEl.contains(a))return;
  const txt=(a.textContent||"").trim();if(txt!==t("naver")&&txt!==t("kakao"))return;
  if(store.get("handoffTip")==="1")return;
  e.preventDefault();e.stopImmediatePropagation();tipTarget=a;
  $("tipT").textContent=u3("tipTitle");$("tipN").textContent=u3("tipNaver");$("tipK").textContent=u3("tipKakao");
  $("tipGo").textContent=u3("tipGo");$("tipNo").textContent=u3("tipCancel");tip.hidden=false;$("tipGo").focus();
},true);
$("tipGo").onclick=()=>{store.set("handoffTip","1");tip.hidden=true;if(tipTarget)tipTarget.click();tipTarget=null;};
$("tipNo").onclick=()=>{store.set("handoffTip","1");tip.hidden=true;tipTarget=null;};

/* ---------- M. display mode check (app / browser / desktop-site / in-app browser) ---------- */
const UI4={
 en:{desk:"Text looks small because “Desktop site” is on in your browser. Turn it off: menu ⋮ → untick “Desktop site”.",kakao:"You are in the KakaoTalk browser. For location and maps, open in Chrome: menu → “Open in other browser”.",ok:"OK"},
 ko:{desk:"브라우저의 ‘PC 버전 사이트’가 켜져 있어 글자가 작게 보입니다. 메뉴 ⋮ → ‘PC 버전 사이트’ 체크를 해제하세요.",kakao:"카카오톡 안의 브라우저입니다. 위치와 지도를 제대로 쓰려면 메뉴 → ‘다른 브라우저로 열기’로 크롬에서 여세요.",ok:"확인"},
 ja:{desk:"ブラウザの「PC版サイト」がオンのため文字が小さく表示されています。メニュー ⋮ →「PC版サイト」のチェックを外してください。",kakao:"カカオトーク内のブラウザです。位置情報と地図はChromeで開いてください：メニュー →「他のブラウザで開く」。",ok:"OK"},
 zhs:{desk:"浏览器开启了“桌面版网站”，所以文字显得很小。请在菜单 ⋮ 中取消勾选“桌面版网站”。",kakao:"您正在使用KakaoTalk内置浏览器。为正常使用定位和地图，请通过菜单 →“用其他浏览器打开”在Chrome中打开。",ok:"确定"},
 zht:{desk:"瀏覽器開啟了「電腦版網站」，所以文字顯得很小。請在選單 ⋮ 中取消勾選「電腦版網站」。",kakao:"您正在使用KakaoTalk內建瀏覽器。為正常使用定位和地圖，請透過選單 →「用其他瀏覽器開啟」在Chrome中開啟。",ok:"確定"}};
const u4=k=>(UI4[lang]||UI4.en)[k];
function displayMode(){
  const ua=navigator.userAgent||"",touch=(navigator.maxTouchPoints||0)>0;
  const standalone=matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: fullscreen)").matches||navigator.standalone===true;
  const twa=document.referrer.startsWith("android-app://");
  const desktopSite=touch&&!/Mobile|iPhone|iPad/.test(ua)&&(innerWidth>screen.width*1.25||/X11; Linux x86_64|Macintosh/.test(ua));
  const inApp=/KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|Line\//i.test(ua);
  const mode=twa?"Play app (TWA)":standalone?"installed app (PWA)":inApp?"in-app browser":desktopSite?"browser · desktop site ON":"browser (mobile)";
  return {mode,twa,standalone,desktopSite,inApp,width:innerWidth,screen:screen.width,dpr:devicePixelRatio,ua};
}
const dm=displayMode();window.__v2mode=dm;
function banner(msg,key){if(store.get(key)==="1")return;
  const b=document.createElement("div");b.className="modebanner";b.append(el("span",null,msg));
  const ok=el("button","small",u4("ok"));ok.type="button";ok.onclick=()=>{store.set(key,"1");b.remove();};b.append(ok);
  document.querySelector("main").prepend(b);}
if(dm.desktopSite)banner(u4("desk"),"tipDesk");
else if(dm.inApp)banner(u4("kakao"),"tipInApp");
if(new URLSearchParams(location.search).get("dev")==="1"){
  const d=el("div","modediag","mode: "+dm.mode+" · viewport "+dm.width+"px / screen "+dm.screen+"px · dpr "+dm.dpr);
  document.querySelector("main").prepend(d);}

/* ---------- A. place description first: "About this place" moves up under the title, folded to a few lines ---------- */
const UI5={en:["Read more","Show less"],ko:["더 보기","접기"],ja:["もっと見る","閉じる"],zhs:["展开","收起"],zht:["展開","收起"]};
const _openGuide=openGuide;
openGuide=function(it){
  const r=_openGuide.apply(this,arguments);
  try{
    const about=[...guideEl.querySelectorAll(".step")].find(x=>x.querySelector(".step-head h3")?.textContent===t("s4"));
    const head=guideEl.querySelector("h2");
    if(about&&head){
      let anchor=head.nextElementSibling;while(anchor&&anchor.classList.contains("meta"))anchor=anchor.nextElementSibling;
      about.classList.add("about-top");
      // official description first, the audio guide below it
      const body=about.children[1],off=body&&[...body.children].find(x=>x.tagName==="H3"&&x.textContent===t("officialTitle"));
      if(off){const box=off.nextElementSibling;body.prepend(off,box);off.hidden=true;   // the section title already says "About this place"
        let more=null;
        const fold=()=>{if(!box.isConnected)return;
          // visitor info (hours, closed days…) stays visible below the folded text
          const info=box.querySelector(".placeinfo");if(info)(more||box).after(info);
          if(box.dataset.fold||box.className!=="overview"||box.scrollHeight<180)return;
          box.dataset.fold="1";box.classList.add("folded");more=el("button","ghost small morebtn",(UI5[lang]||UI5.en)[0]);more.type="button";
          more.onclick=()=>{const f=box.classList.toggle("folded");more.textContent=(UI5[lang]||UI5.en)[f?0:1];};box.after(more);
          const i2=body.querySelector(".placeinfo");if(i2)more.after(i2);};
        new MutationObserver(fold).observe(box,{childList:true,attributes:true,attributeFilter:["class"]});setTimeout(fold,1500);}
      (anchor?anchor.before(about):head.after(about));
    }
  }catch(e){}
  return r;
};

/* ---------- R8. developer card only with ?dev=1 ---------- */
if(new URLSearchParams(location.search).get("dev")==="1")document.body.classList.add("dev");

/* ---------- start ---------- */
const _applyLang=applyLang;
applyLang=function(){_applyLang.apply(this,arguments);tabLabels();if(document.body.dataset.tab==="saved")renderSaved();};
window.__v2={setTab,renderSaved,setSheet};
renderChips();tabLabels();
const first=["explore","courses","hike","saved"].includes(store.get("tab"))?store.get("tab"):"explore";
setTab(first,{silent:first==="explore"});

/* ---------- FB. "Send feedback" — closed-test testers (and later users) can mail what they tried, liked and found wrong ---------- */
const FB={en:["💬 Send feedback","K-Trip feedback","What did you try?\n\nWhat worked well?\n\nWhat was confusing or wrong?\n\n"],
 ko:["💬 의견 보내기","K-Trip 의견","어떤 기능을 써 보셨나요?\n\n좋았던 점은?\n\n불편하거나 틀린 점은?\n\n"],
 ja:["💬 ご意見を送る","K-Trip ご意見","どの機能を使いましたか？\n\nよかった点は？\n\nわかりにくい点・間違いは？\n\n"],
 zhs:["💬 发送意见","K-Trip 意见","你试用了哪些功能？\n\n哪些地方好用？\n\n哪些地方不清楚或有错？\n\n"],
 zht:["💬 傳送意見","K-Trip 意見","你試用了哪些功能？\n\n哪些地方好用？\n\n哪些地方不清楚或有錯？\n\n"]};
function fbHref(place){const f=FB[lang]||FB.en;const tab=document.body.dataset.tab||"";
  const ctx="\n---\n"+["app 2026-12-02",lang,tab,place?("place: "+place):"",innerWidth+"px",/Android [\d.]+/.exec(navigator.userAgent)?.[0]||""].filter(Boolean).join(" · ");
  return "mailto:ktrip.help@gmail.com?subject="+encodeURIComponent("["+f[1]+"] "+(place||tab||""))+"&body="+encodeURIComponent(f[2]+ctx);}
function fbButton(place){const a=el("a","btn ghost small fbbtn",(FB[lang]||FB.en)[0]);a.href=fbHref(place);a.addEventListener("click",()=>{a.href=fbHref(place);});return a;}
const foot=document.querySelector("footer.foot");
if(foot){const b=fbButton();b.id="fbFoot";foot.prepend(b);
  const _al=applyLang;applyLang=function(){const r=_al.apply(this,arguments);b.textContent=(FB[lang]||FB.en)[0];return r;};}
const _openGuideFb=openGuide;
openGuide=function(it){const r=_openGuideFb.apply(this,arguments);try{const w=el("div","fbwrap");w.append(fbButton(it&&it.title));guideEl.append(w);}catch(e){}return r;};
for(const name of ["openCourse","openHike"]){const f=window[name];if(typeof f!=="function")continue;
  window[name]=function(x){const r=f.apply(this,arguments);Promise.resolve(r).then(()=>{try{if(guideEl.querySelector(":scope>.fbwrap"))return;const w=el("div","fbwrap");
    const label=typeof x==="string"?x:(x&&(L10(x.name)||x.id))||"";w.append(fbButton(label));guideEl.append(w);}catch(e){}});return r;};}

/* ---------- S. keep "Near me / Choose a place" on one line: shrink the text step by step until it fits (large system fonts, long labels) ---------- */
function fitSeg(){for(const b of document.querySelectorAll(".seg button")){
  if(b.dataset.full&&b.textContent!==b.dataset.full&&b.textContent!==b.dataset.short)delete b.dataset.full; // label changed (language switch)
  if(!b.dataset.full){b.dataset.full=b.textContent;b.dataset.short=b.textContent.replace(/^\P{L}+\s*/u,"");}
  b.textContent=b.dataset.full;b.style.fontSize="";let fs=parseFloat(getComputedStyle(b).fontSize);
  const shrink=min=>{while(b.scrollWidth>b.clientWidth+1&&fs>min){fs-=0.5;b.style.fontSize=fs+"px";}};
  shrink(12);
  if(b.scrollWidth>b.clientWidth+1){b.textContent=b.dataset.short;b.style.fontSize="";fs=parseFloat(getComputedStyle(b).fontSize);shrink(11);} // drop the icon before going smaller
}}
fitSeg();addEventListener("resize",fitSeg);
{const _al2=applyLang;applyLang=function(){const r=_al2.apply(this,arguments);try{fitSeg();}catch(e){}return r;};}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitSeg);
})();
