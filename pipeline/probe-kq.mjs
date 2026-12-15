// One-off probe: where does the official 한국관광 품질인증 (KQ) list come from? Logs only.
const UA = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36" };
const get = async (u, o = {}) => { try { const r = await fetch(u, { headers: { ...UA, ...(o.headers || {}) }, method: o.method || "GET", body: o.body, signal: AbortSignal.timeout(30000) }); const t = await r.text(); console.log(`GET ${u} → ${r.status} ${t.length}`); return t; } catch (e) { console.log(`GET ${u} → ${e.message}`); return ""; } };
for (const page of ["https://korean.visitkorea.or.kr/other/other_map.do", "https://www.koreaquality.or.kr/", "https://koreaquality.visitkorea.or.kr/"]) {
  const h = await get(page);
  const base = new URL(page).origin;
  for (const m of h.matchAll(/[\w\/.\-]+\.do\b[^"'\s]*/g)) console.log("  do:", m[0]);
  for (const m of h.matchAll(/(url|ajax|\$\.post|\$\.get|fetch)\s*[:(]\s*['"]([^'"]+)['"]/g)) console.log("  call:", m[2]);
  const scripts = [...h.matchAll(/<script[^>]+src=["']([^"']+)["']/g)].map((m) => new URL(m[1], page).href).filter((u) => !/jquery|swiper|gtag|google|kakao|naver|facebook|polyfill/i.test(u));
  for (const s of scripts.slice(0, 15)) {
    const js = await get(s);
    for (const m of js.matchAll(/['"`]([^'"`\s]*(quality|Quality|cert|Cert|kq|KQ|otd|Map|map)[^'"`\s]*\.(do|json)[^'"`\s]*)['"`]/g)) console.log("    js:", m[1]);
  }
  const idx = h.search(/quality|품질인증/); if (idx > 0) console.log("  ctx:", h.slice(Math.max(0, idx - 300), idx + 600).replace(/\s+/g, " "));
}
// KTO TourAPI: any certification field on lodging?
const KEY = process.env.TOURAPI_KEY;
const q = (op, x) => get(`https://apis.data.go.kr/B551011/KorService2/${op}?${new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", ...x })}`);
const st = await q("searchStay2", { numOfRows: "2", pageNo: "1", arrange: "A" }); console.log(st.slice(0, 1500));
const st2 = await q("searchStay2", { numOfRows: "2", pageNo: "1", goodstay: "1" }); console.log("goodstay:", st2.slice(0, 600));
const st3 = await q("searchStay2", { numOfRows: "2", pageNo: "1", hanOk: "1" }); console.log("hanOk:", st3.slice(0, 600));
