import sys, json, os
from playwright.sync_api import sync_playwright
OUT="/tmp/aud"; os.makedirs(OUT,exist_ok=True)
GEO={"latitude":37.2664,"longitude":127.0001}
CHECK="""(name)=>{
 const out=[];const W=innerWidth;
 const vis=e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;const cs=getComputedStyle(e);return cs.visibility!=='hidden'&&cs.display!=='none'};
 if(document.documentElement.scrollWidth>W+1)out.push('page wider than screen: '+document.documentElement.scrollWidth);
 for(const e of document.querySelectorAll('button,a.btn,.chips button,select,input')){if(!vis(e))continue;const r=e.getBoundingClientRect();
   if(r.right>W+1||r.left<-1)out.push('off-screen: '+(e.textContent||e.getAttribute('aria-label')||e.id).trim().slice(0,30));
   if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).whiteSpace==='nowrap')out.push('cut text: '+e.textContent.trim().slice(0,30));
   const box=e.closest('li,.card,.step,.sheet');if(box&&box!==e){const b=box.getBoundingClientRect();if(r.right>b.right+1)out.push('outside its box: '+(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,30));}
   if(r.height<30&&r.width<30&&r.height>0)out.push('tiny target: '+(e.textContent||e.getAttribute('aria-label')||e.className).trim().slice(0,30)+' '+Math.round(r.width)+'x'+Math.round(r.height));}
 return out;}"""
def run(lang,width,steps):
  with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={"width":width,"height":800},device_scale_factor=2,geolocation=GEO,permissions=["geolocation"])
    ctx.route_from_har(f"/tmp/har/{lang}.har",url="**/api/**",not_found="abort")
    ctx.route_from_har(f"/tmp/har/{lang}.har",url="**/raw.githubusercontent.com/**",not_found="fallback")
    ctx.route("**/leaflet.min.js",lambda r:r.fulfill(path="/tmp/package/dist/leaflet.js",content_type="application/javascript"))
    ctx.route("**/leaflet.min.css",lambda r:r.fulfill(path="/tmp/package/dist/leaflet.css",content_type="text/css"))
    ctx.route("**/oapi.map.naver.com/**",lambda r:r.abort())
    ctx.route("**/tile.openstreetmap.org/**",lambda r:r.abort())
    ctx.add_init_script(f"localStorage.setItem('lang','{lang}');localStorage.setItem('loc_consent','2026-10-31');localStorage.setItem('area','hwaseong');localStorage.setItem('handoffTip','1');")
    pg=ctx.new_page();errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8765/index.html");pg.wait_for_timeout(2500)
    rep={}
    for name,js,wait,shot in steps:
      if js:pg.evaluate(js)
      pg.wait_for_timeout(wait)
      if shot:pg.screenshot(path=f"{OUT}/{lang}_{width}_{name}.png")
      rep[name]=pg.evaluate(CHECK,name)
    rep["_errors"]=errs
    b.close();return rep
STEPS=[
 ("explore",None,500,True),
 ("list","()=>{search();}",3500,False),
 ("list2","()=>document.getElementById('list').scrollIntoView()",600,True),
 ("guide","()=>{const i=lastItems.find(x=>/Haenggung|행궁|行宮/.test(x.title))||lastItems[0];openGuide(i)}",5000,True),
 ("guidefull","()=>window.__v2.setSheet('full')",800,True),
 ("transit","()=>{const b=[...document.querySelectorAll('#guide .step button')][0];b&&b.click()}",3500,True),
 ("transit2","()=>{const s=document.querySelector('.sheet');const x=s.querySelector('.step');x&&x.scrollIntoView()}",600,True),
 ("guidebottom","()=>{const g=document.getElementById('guide');g.lastElementChild&&g.lastElementChild.scrollIntoView()}",800,True),
 ("close","()=>document.getElementById('mapClose').click()",600,False),
 ("walks","()=>window.__v2.setTab('courses')",1200,True),
 ("course","()=>openCourse('hwaseong')",3500,True),
 ("coursefull","()=>window.__v2.setSheet('full')",800,True),
 ("close2","()=>document.getElementById('mapClose').click()",600,False),
 ("hiking","()=>window.__v2.setTab('hike')",2500,True),
 ("hike","async()=>{const ms=await loadHikes();openHike(ms.find(m=>m.id==='gwanak')||ms[0])}",3500,True),
 ("hikefull","()=>window.__v2.setSheet('full')",800,True),
 ("close3","()=>document.getElementById('mapClose').click()",600,False),
 ("saved","()=>{try{document.querySelector('#list li .savebtn')?.click()}catch(e){};window.__v2.setTab('saved')}",1200,True),
]
if __name__=="__main__":
  res={}
  for lang,w in [(l,int(w)) for l,w in (a.split(":") for a in sys.argv[1:])]:
    res[f"{lang}_{w}"]=run(lang,w,STEPS)
  json.dump(res,open(f"{OUT}/report.json","w"),ensure_ascii=False,indent=1)
  for k,v in res.items():
    print("==",k)
    for n,issues in v.items():
      if issues:print("  ",n,sorted(set(issues))[:12])
