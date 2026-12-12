// One-off: how many Odii stories are there per language (for pre-translating Korean scripts into ja/zh)?
const KEY = process.env.TOURAPI_KEY;
async function go(op, p) {
  const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", ...p });
  const t = await (await fetch(`https://apis.data.go.kr/B551011/Odii/${op}?${qs}`)).text();
  try { const j = JSON.parse(t); const it = j?.response?.body?.items?.item; return { n: j?.response?.body?.totalCount, items: Array.isArray(it) ? it : it ? [it] : [] }; } catch { return { n: "ERR " + t.slice(0, 150), items: [] }; }
}
for (const lc of ["ko", "en", "ja", "zh"]) {
  const s = await go("storyBasedList", { langCode: lc, numOfRows: "3", pageNo: "1" });
  const th = await go("themeBasedList", { langCode: lc, numOfRows: "1", pageNo: "1" });
  console.log(`LANG ${lc}: stories=${s.n} themes=${th.n} sample=${s.items.map((x) => x.tid + "/" + x.stid + " " + x.title + " len" + String(x.script || "").length).join(" ; ")}`);
}
const big = await go("storyBasedList", { langCode: "ko", numOfRows: "1000", pageNo: "1" });
const L = big.items.map((x) => String(x.script || "").length);
console.log(`KO page1 got=${big.items.length} avgScript=${Math.round(L.reduce((a, b) => a + b, 0) / Math.max(1, L.length))} chars, withAudio=${big.items.filter((x) => x.audioUrl).length}`);
