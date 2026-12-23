# 12/24: opens famous places on the live dev site like a visitor and prints what the first card and its page show.
# Run by hand or when this file changes (.github/workflows/smoke.yml). Fails when a place shows another title, or on a script error.
import os, sys
from playwright.sync_api import sync_playwright
BASE = os.environ.get("BASE", "https://dev--classy-puffpuff-3becd9.netlify.app")
CASES = [("jamsil","ko","롯데월드"),("jamsil","en","Lotte World"),("changdeok","ko","창덕궁"),("changdeok","ja","昌徳宮"),("bukchon","en","Bukchon"),("bukchon","ja","北村"),
 ("deoksu","ko","덕수궁"),("icn","ko","인천국제공항"),("icn","en","Incheon"),("jeonju","ko","전주"),("hahoe","zhs","河回"),("namsan","en","Seoul Tower"),
 ("pop_25855305","en","Morning Calm"),("pop_19530471","ko","순천만"),("pop_1376284106","en","KINTEX"),("hwaseong","ko","화성")]
CARD = """()=>{const l=document.querySelector('#list li');if(!l)return null;const i=l.querySelector('img');
 return {title:(l.querySelector('.name,h3,b,strong')||l).innerText.split('\\n')[0],text:l.innerText.replace(/\\s+/g,' ').slice(0,120),img:!!(i&&i.naturalWidth),n:document.querySelectorAll('#list li').length}}"""
PAGE = """()=>{const g=document.querySelector('#guide');const im=[...g.querySelectorAll('img')].some(i=>i.naturalWidth>40);
 return {img:im,len:g.innerText.length,walks:[...g.querySelectorAll('.courselink button')].map(b=>b.innerText).slice(0,4),food:[...g.querySelectorAll('ul.food>li')].slice(0,3).map(x=>x.innerText.replace(/\\s+/g,' '))}}"""
bad = 0
with sync_playwright() as p:
  b = p.chromium.launch()
  for area, lang, want in CASES:
    ctx = b.new_context(viewport={"width": 390, "height": 860}, geolocation={"latitude": 37.5665, "longitude": 126.9780}, permissions=["geolocation"])
    ctx.route("**/oapi.map.naver.com/**", lambda r: r.abort())
    ctx.add_init_script(f"localStorage.setItem('lang','{lang}');localStorage.setItem('loc_consent','2026-10-31');localStorage.setItem('area','{area}');localStorage.setItem('lastArea','{area}');localStorage.setItem('handoffTip','1');")
    pg = ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
    c = g = None
    try:
      pg.goto(BASE + "/index.html")
      for _ in range(12):
        pg.wait_for_timeout(2500); c = pg.evaluate(CARD)
        if c and c["n"] > 1: break
      pg.wait_for_timeout(4000); c = pg.evaluate(CARD)
      pg.evaluate("()=>{const l=document.querySelector('#list li');[...l.querySelectorAll('button')].find(b=>!b.classList.contains('savebtn'))?.click()}")
      pg.wait_for_timeout(9000); g = pg.evaluate(PAGE)
    except Exception as e: errs.append("step: " + str(e).splitlines()[0][:140])
    ok = bool(c) and want.lower() in c["text"].lower() and not errs
    bad += not ok
    print("S", "ok " if ok else "BAD", area, lang, "| card:", c, "| page:", g, "| errors:", errs, flush=True)
    ctx.close()
  b.close()
print("S RESULT:", "PASS" if not bad else f"FAIL {bad}"); sys.exit(1 if bad else 0)
