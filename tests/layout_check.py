"""Layout check for K-Trip Companion (12/19, Jay: "fix the layout rules so problems stop coming back").

Runs the app in Chromium at the phone widths we support and checks the rules in redesign/LAYOUT.md.
Every rule here has broken at least once before; the comment on each says which.

  BASE=https://dev--classy-puffpuff-3becd9.netlify.app python3 tests/layout_check.py      # live dev site (CI)
  BASE=http://localhost:8765 HAR=/tmp/har python3 tests/layout_check.py ko en ja           # local, recorded data

Exit code 1 when any rule fails. Screenshots go to OUT (default layout-out/) for a human look.
"""
import json, os, sys
from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE", "http://localhost:8765").rstrip("/")
HAR = os.environ.get("HAR")                     # folder with <lang>.har (local runs only)
OUT = os.environ.get("OUT", "layout-out"); os.makedirs(OUT, exist_ok=True)
LANGS = sys.argv[1:] or ["ko", "en", "ja", "zhs", "zht"]
WIDTHS = [int(w) for w in os.environ.get("WIDTHS", "270,293,360,390,411").split(",")]
SHOTS = {("ko", 293), ("en", 293), ("ko", 411), ("en", 390)}    # screenshots kept for review
GEO = {"latitude": 37.2818, "longitude": 127.0140}               # public landmark: Hwaseong Haenggung

RULES = r"""(scope)=>{
 const out=[];const W=innerWidth;
 const vis=e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;
   for(let x=e;x;x=x.parentElement){const cs=getComputedStyle(x);if(cs.display==='none'||cs.visibility==='hidden'||x.hidden)return false;}return true;};
 const name=e=>(e.getAttribute('aria-label')||e.textContent||e.id||e.className||'').trim().replace(/\s+/g,' ').slice(0,28);
 // R1 nothing wider than the screen (sideways scrolling)
 if(document.documentElement.scrollWidth>W+1){let w=null;for(const e of document.body.querySelectorAll('*')){if(!vis(e))continue;const r=e.getBoundingClientRect();if(r.right>W+1&&(!w||w.contains(e)))w=e;}
   out.push('R1 page wider than screen: '+document.documentElement.scrollWidth+'px'+(w?' — widest: <'+w.tagName.toLowerCase()+(w.className&&typeof w.className==='string'?'.'+w.className.split(' ').join('.'):'')+'> '+name(w):''));}
 for(const e of document.querySelectorAll('button,a.btn,select,input,.chips button')){if(!vis(e))continue;const r=e.getBoundingClientRect();
   // R2 every control fully on screen
   if(r.right>W+1||r.left<-1)out.push('R2 off-screen: '+name(e));
   // R3 no cut button text (one-line buttons must fit or shrink on purpose)
   const cs=getComputedStyle(e);
   if(e.scrollWidth>e.clientWidth+2&&cs.whiteSpace==='nowrap'&&cs.textOverflow!=='ellipsis')out.push('R3 cut text: '+name(e));
   // R4 a control never sticks out of its card / row / sheet
   const box=e.parentElement&&e.parentElement.closest('li,.card,.step,.sheet');if(box){const b=box.getBoundingClientRect();if(r.right>b.right+1||r.left<b.left-1)out.push('R4 outside its box: '+name(e));}
   // R5 tap targets at least 30x30 (save/map icons are 36)
   if(r.width<30||r.height<30)out.push('R5 tiny target: '+name(e)+' '+Math.round(r.width)+'x'+Math.round(r.height));}
 // R6 place cards: guide / map / save on ONE full-width row under photo+text, save present (12/19: stacked buttons, no save)
 for(const li of document.querySelectorAll('ol.places>li')){if(!vis(li))continue;const a=li.querySelector('.acts');if(!a)continue;
   const t=name(li.querySelector('.t')||li);
   if(a.parentElement!==li)out.push('R6 buttons not on their own row: '+t);
   const tops=[...a.children].filter(vis).map(c=>{const r=c.getBoundingClientRect();return Math.round(r.top+r.height/2)});
   if(tops.length&&Math.max(...tops)-Math.min(...tops)>4)out.push('R6 buttons on two lines: '+t);
   if(li.closest('#list')&&scope!=='hike'&&!a.querySelector('.savebtn'))out.push('R6 no save button: '+t);}
 // R7 category chips: All on its own row; every other chip same size, icon and text start at the same x (12/19)
 const ch=document.getElementById('chips');
 if(ch&&vis(ch)){const bs=[...ch.querySelectorAll('button:not(.allchip)')].filter(vis);
   const all=ch.querySelector('.allchip');
   if(all){for(const im of all.querySelectorAll('img'))if(!(im.complete&&im.naturalWidth))out.push('R7 All chip picture missing');
     const ims=[...all.querySelectorAll('img')].map(i=>Math.round(i.getBoundingClientRect().width));if(new Set(ims).size>1)out.push('R7 All chip circles differ: '+ims);
     // 12/22: photo and flag sit the same distance from their edge and at the same height (photo was 28-33 px in, flag 5 px)
     const A=all.getBoundingClientRect(),av=all.querySelector('.chipav'),fl=all.querySelector('.chipflag');
     if(av&&fl){const a=av.getBoundingClientRect(),f=fl.getBoundingClientRect();
       if(Math.abs((a.left-A.left)-(A.right-f.right))>2)out.push('R7 All chip photo/flag edge gap differs: '+Math.round(a.left-A.left)+' vs '+Math.round(A.right-f.right));
       if(Math.abs(a.top-f.top)>2)out.push('R7 All chip photo/flag height differs');}}
   const ix=new Set(),tx=new Set(),rows={};
   for(const b of bs){const r=b.getBoundingClientRect(),s=b.querySelector('svg');const tn=[...b.childNodes].find(n=>n.nodeType===3);
     if(s)ix.add(Math.round(s.getBoundingClientRect().left-r.left));
     if(tn){const g=document.createRange();g.selectNodeContents(tn);const q=g.getBoundingClientRect();tx.add(Math.round(q.left-r.left));if(q.right>r.right-2)out.push('R7 chip text cut: '+name(b));}
     const k=Object.keys(rows).find(y=>Math.abs(y-r.top)<4)||Math.round(r.top);rows[k]=(rows[k]||0)+1;}
   if(ix.size>1)out.push('R7 chip icons start at different x: '+[...ix]);
   if(tx.size>1)out.push('R7 chip text starts at different x: '+[...tx]);
   const counts=Object.keys(rows).sort((a,b)=>a-b).map(k=>rows[k]);if(counts.length>1&&counts.slice(0,-1).some(c=>c!==counts[0]))out.push('R7 uneven chip rows: '+counts);}
 // R8 a number and its unit never split across lines ("71" / "m") (12/19)
 const root=document.querySelector('.sheet:not([hidden])')||document.querySelector('main')||document.body;
 const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while((n=tw.nextNode())){const s=n.nodeValue;if(!/\d/.test(s))continue;const el=n.parentElement;if(!el||!vis(el))continue;
   const re=/\d[\d.,]*[ \u00a0](?:m|km|min|분|分钟|分鐘|分|km²)(?![A-Za-z])/g;let m;
   while((m=re.exec(s))){const g=document.createRange();g.setStart(n,m.index);g.setEnd(n,m.index+m[0].length);
     const rs=[...g.getClientRects()].filter(r=>r.width>0);if(rs.length>1&&Math.abs(rs[0].top-rs[rs.length-1].top)>3){out.push('R8 number/unit split: '+m[0]+' in '+name(el));}}}
 // R9 a status badge before a name sits on its own line, so the name is not broken around it (12/19 festival)
 for(const b of document.querySelectorAll('#list .t>.badge.ev')){if(!vis(b))continue;const t=b.parentElement;const tn=[...t.childNodes].find(x=>x.nodeType===3&&x.nodeValue.trim());
   if(!tn)continue;const g=document.createRange();g.selectNodeContents(tn);const q=g.getClientRects()[0];if(q&&q.top<b.getBoundingClientRect().bottom-2)out.push('R9 badge shares the name line: '+name(t));}
 // R11 restaurant rows: name line + info line; distance with walking time on the right of the name line;
 //     a badge never stands alone without saying what it means (12/23 "백년가게 삼우정 / 한식")
 for(const li of document.querySelectorAll('ul.food>li')){if(!vis(li))continue;const nm=name(li.querySelector('a')||li);
   const d=li.querySelector('.dist');if(!d||!d.querySelector('small'))out.push('R11 no walking time: '+nm);
   else{const a=li.querySelector('a');if(a&&Math.abs(d.getBoundingClientRect().top-a.getBoundingClientRect().top)>6)out.push('R11 distance not on the name line: '+nm);
     if(d.getBoundingClientRect().right>li.getBoundingClientRect().right+1)out.push('R11 distance outside the row: '+nm);}
   if(li.querySelector('.badge')&&!li.querySelector('.pm'))out.push('R11 badge without an info line: '+nm);}
 // R12 text grows with its box: minimum text sizes from 360 px up (12/24, raised 12/29)
 if(innerWidth>=360){const need=(q,px,what)=>{for(const e of document.querySelectorAll(q)){if(!vis(e))continue;const f=parseFloat(getComputedStyle(e).fontSize);if(f<px-.1){out.push('R12 '+what+' text '+f+' px, needs '+px);break;}}};
   need('#chips button:not(.allchip)',17.5,'chip');need('#chips .allchip',20,'All chip');need('.tabbar button',14.5,'tab');need('ol.places>li>.acts>*:not(.savebtn)',16.5,'card button');
   need('.grid select',17.5,'select');need('#placeQ',19,'search input');need('#placeGo,#search',18,'search button');need('.seg button',14.5,'location switch');need('ol.places>li .info .t',19,'place name');need('ol.places>li .info .a',15,'address');   // 12/29 largest safe sizes
   const sm=document.querySelector('#chips .chiptext small');if(sm&&vis(sm)&&sm.getBoundingClientRect().height>parseFloat(getComputedStyle(sm).fontSize)*1.8)out.push('R12 All chip small text on two lines');}
 // R10 Korean/CJK words are not broken in the middle; no justified text
 for(const e of document.querySelectorAll('.t,.dl,.a,.pm,h2,h3,p,.meta')){if(!vis(e))continue;const cs=getComputedStyle(e);
   if(cs.textAlign==='justify')out.push('R10 justified text: '+name(e));}
 return out;}"""

STEPS = [  # name, js, wait ms, scope
 ("home",   None, 600, "explore"),
 ("list",   "()=>{cat='';renderChips();search();}", 5000, "explore"),
 ("listend","()=>document.getElementById('list').lastElementChild?.scrollIntoView()", 500, "explore"),
 ("festival","()=>{const c=t('cats');const k=Object.keys(c).find(k=>k==='15'||k==='85');if(k){cat=k;renderChips();search();}}", 5000, "explore"),
 ("food",   "()=>{const c=t('cats');const k=Object.keys(c).find(k=>k==='39'||k==='82');if(k){cat=k;renderChips();search();}}", 6000, "explore"),
 ("guide",  "()=>{cat='';renderChips();const i=(lastItems||[]).find(x=>/Haenggung|행궁|行宮/.test(x.title))||(lastItems||[])[0];i&&openGuide(i)}", 5000, "guide"),
 ("guidefull","()=>window.__v2&&window.__v2.setSheet('full')", 800, "guide"),
 ("guidefood","()=>{const f=document.querySelector('#guide ul.food');f&&f.scrollIntoView({block:'center'})}", 2500, "guide"),   # 12/23 restaurant rows (R11)
 ("close",  "()=>document.getElementById('mapClose')?.click()", 600, "explore"),
 ("walks",  "()=>window.__v2.setTab('courses')", 1500, "courses"),
 ("walksmore","()=>{const d=document.querySelector('#coursecard details.morewalks');if(d)d.open=true}", 800, "courses"),   # 12/22 walks in other areas
 ("course", "()=>openCourse('hwaseong')", 4000, "course"),
 ("coursefar","()=>openCourse('hwaseong_gungpyeong_sunset')", 4000, "course"),
 ("neighbours","()=>document.querySelector('#guide .neighbours')?.scrollIntoView()", 600, "course"),   # 12/22 episode neighbours   # 12/21: start is far from the test position → "to the start" block
 ("coursefull","()=>window.__v2&&window.__v2.setSheet('full')", 800, "course"),
 ("close2", "()=>document.getElementById('mapClose')?.click()", 600, "courses"),
 ("hiking", "()=>window.__v2.setTab('hike')", 3000, "hike"),
 ("saved",  "()=>{window.__v2.setTab('explore');document.querySelector('#list li .savebtn')?.click();window.__v2.setTab('saved')}", 1500, "saved"),
]

def run(lang, width, b):
  ctx = b.new_context(viewport={"width": width, "height": 860}, device_scale_factor=2, geolocation=GEO, permissions=["geolocation"])
  if HAR:
    har = os.path.join(HAR, lang + ".har")
    if os.path.exists(har):
      ctx.route_from_har(har, url="**/api/**", not_found="abort")
      ctx.route_from_har(har, url="**/raw.githubusercontent.com/**", not_found="fallback")
    else:
      ctx.route("**/api/**", lambda r: r.fulfill(json={"ok": True}))
    ctx.route(lambda u: not u.startswith(BASE) and "githubusercontent" not in u, lambda r: r.abort())
  ctx.route("**/oapi.map.naver.com/**", lambda r: r.abort())
  ctx.add_init_script(f"localStorage.setItem('lang','{lang}');localStorage.setItem('loc_consent','2026-10-31');localStorage.setItem('area','hwaseong');localStorage.setItem('handoffTip','1');localStorage.removeItem('saved');")
  pg = ctx.new_page(); errs = []
  pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
  pg.goto(BASE + "/index.html"); pg.wait_for_timeout(3000)
  rep = {}
  for name, js, wait, scope in STEPS:
    try:
      if js: pg.evaluate(js)
      pg.wait_for_timeout(wait)
      rep[name] = sorted(set(pg.evaluate(RULES, scope)))
      if (lang, width) in SHOTS: pg.screenshot(path=f"{OUT}/{lang}_{width}_{name}.png")
    except Exception as e:
      rep[name] = ["step failed: " + str(e).splitlines()[0][:140]]
  if errs: rep["script errors"] = sorted(set(errs))
  ctx.close()
  return {k: v for k, v in rep.items() if v}

if __name__ == "__main__":
  res = {}
  with sync_playwright() as p:
    b = p.chromium.launch()
    for lang in LANGS:
      for w in WIDTHS:
        res[f"{lang}_{w}"] = run(lang, w, b)
        print(f"{lang} {w}: {sum(len(v) for v in res[f'{lang}_{w}'].values())} issue(s)", flush=True)
    b.close()
  json.dump(res, open(f"{OUT}/report.json", "w"), ensure_ascii=False, indent=1)
  bad = {k: v for k, v in res.items() if v}
  for k, v in bad.items():
    print("==", k)
    for step, issues in v.items():
      for i in issues[:8]: print("  ", step, "·", i)
  print("RESULT:", "PASS" if not bad else f"FAIL ({len(bad)} of {len(res)} screens)")
  sys.exit(1 if bad else 0)
