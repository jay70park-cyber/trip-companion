// One-off: duplicated Odii stories around Gyeongbokgung (same title listed twice)
const KEY = process.env.TOURAPI_KEY;
async function go(op, p) {
  const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", ...p });
  const j = await (await fetch(`https://apis.data.go.kr/B551011/Odii/${op}?${qs}`)).json().catch(() => null);
  const it = j?.response?.body?.items?.item; return Array.isArray(it) ? it : it ? [it] : [];
}
for (const [lc, x, y] of [["ko", "126.9770", "37.5760"], ["en", "126.9770", "37.5760"], ["ko", "127.0144", "37.2819"]]) {
  const s = await go("storyLocationBasedList", { langCode: lc, mapX: x, mapY: y, radius: "1000", numOfRows: "100", pageNo: "1" });
  const key = (a) => String(a.audioTitle || a.title).replace(/\s+/g, "");
  const by = {}; for (const a of s) (by[key(a)] ||= []).push(a);
  const d = Object.entries(by).filter(([, v]) => v.length > 1);
  console.log(`== ${lc} @${y},${x}: ${s.length} stories, ${d.length} titles listed more than once`);
  for (const [k, v] of d) console.log(`   ${k} ×${v.length}: ` + v.map((a) => `tid ${a.tid} stid ${a.stid} ${a.mapY},${a.mapX} audio:${a.audioUrl ? String(a.audioUrl).split("/").pop() : "-"} len${String(a.script || "").length} script:${String(a.script || "").replace(/\s+/g, "").slice(0, 25)}`).join(" | "));
}
