// one-off: what does Odii hold for museums? (gallery names / numbers in titles or scripts)
const KEY = process.env.TOURAPI_KEY;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function odii(op, q, lang) {
  const u = `https://apis.data.go.kr/B551011/Odii/${op}?${new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", langCode: lang, numOfRows: "100", pageNo: "1", ...q })}`;
  for (let i = 0; i < 8; i++) { try { const r = await fetch(u, { signal: AbortSignal.timeout(20000) }); const j = await r.json(); return [].concat(j?.response?.body?.items?.item || []); } catch (e) { await sleep(2000 * (i + 1)); } }
  return [];
}
const M = [["국립중앙박물관", 37.5239, 126.9803], ["국립경주박물관", 35.8298, 129.2280], ["국립민속박물관", 37.5815, 126.9789], ["국립고궁박물관", 37.5765, 126.9752]];
for (const [n, la, lo] of M) for (const lang of ["ko", "en"]) {
  const it = await odii("storyLocationBasedList", { mapX: String(lo), mapY: String(la), radius: "400" }, lang);
  const groups = {}; for (const x of it) (groups[x.tid + "/" + x.tlid] ||= []).push(x);
  console.log(`== ${n} ${lang}: ${it.length} stories, ${Object.keys(groups).length} theme-places`);
  for (const [g, xs] of Object.entries(groups)) {
    console.log(`  [${g}] at ${xs[0].mapY},${xs[0].mapX} · same point: ${new Set(xs.map((x) => x.mapX + x.mapY)).size === 1}`);
    for (const x of xs.slice(0, 40)) console.log(`    ${x.stid}/${x.stlid} | ${x.title} | ${x.audioTitle} | ${String(x.script || "").replace(/\s+/g, " ").slice(0, 140)}`);
  }
}
// theme list for the museum (tid) — does the theme itself carry gallery info?
const th = await odii("themeLocationBasedList", { mapX: "126.9803", mapY: "37.5239", radius: "400" }, "ko");
for (const x of th) console.log("THEME", JSON.stringify(x).slice(0, 400));
