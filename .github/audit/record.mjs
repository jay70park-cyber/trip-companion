// Record real API answers (HAR) for one Suwon scenario in 3 languages, so the layout audit can replay them offline.
import { chromium } from "playwright";
const BASE = "http://localhost:8765/index.html";
const GEO = { latitude: 37.2664, longitude: 127.0001 }; // Suwon Station
const wait = ms => new Promise(r => setTimeout(r, ms));
const b = await chromium.launch();
for (const lang of ["en", "ko", "ja"]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, geolocation: GEO, permissions: ["geolocation"],
    recordHar: { path: `.github/audit/out/${lang}.har`, urlFilter: /\/api\/|raw\.githubusercontent/ } });
  await ctx.addInitScript(l => { localStorage.setItem("lang", l); localStorage.setItem("loc_consent", "2026-10-31"); localStorage.setItem("area", "hwaseong"); localStorage.setItem("handoffTip", "1"); }, lang);
  const pg = await ctx.newPage(); pg.on("pageerror", e => console.log(lang, "pageerror", e.message));
  await pg.goto(BASE); await wait(3000);
  await pg.evaluate(() => search()); await wait(5000);
  console.log(lang, "items", await pg.evaluate(() => (lastItems || []).length));
  await pg.evaluate(() => { cat = String(t("food")); search(); }); await wait(4000);
  await pg.evaluate(() => { cat = ""; search(); }); await wait(4000);
  await pg.evaluate(() => { const i = lastItems.find(x => /Haenggung|행궁|行宮/.test(x.title)) || lastItems[0]; openGuide(i); }); await wait(8000);
  if (lang === "en") {
    await pg.evaluate(() => { const b = [...document.querySelectorAll("#guide .step button")][0]; b && b.click(); }); await wait(6000);
    await pg.evaluate(() => { const b = [...document.querySelectorAll("#guide .step button")].find(x => /walk/i.test(x.textContent)); b && b.click(); }); await wait(5000);
  }
  await pg.evaluate(() => openCourse("hwaseong")); await wait(6000);
  await pg.evaluate(async () => { const ms = await loadHikes(); openHike(ms.find(m => m.id === "gwanak") || ms[0]); }); await wait(6000);
  // far from Seoul: hiking in Gyeongju (Bulguksa)
  await pg.evaluate(() => { const s = document.getElementById("area"); s.value = "bulguksa"; s.dispatchEvent(new Event("change")); }); await wait(2500);
  await pg.evaluate(() => { cat = "hike"; renderChips(); search(); }); await wait(8000);
  console.log(lang, "gyeongju hike list:", await pg.evaluate(() => document.getElementById("count").textContent + " | " + [...document.querySelectorAll("#list li .t")].slice(0, 5).map(x => x.textContent).join(", ")));
  await ctx.close(); console.log(lang, "done");
}
await b.close();
