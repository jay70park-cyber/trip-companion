// one-off: how many results does KTO keyword search return, and where do the big ones sit in title order?
const KEY = process.env.TOURAPI_KEY; const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function kw(svc, q, rows, arrange) {
  const u = `https://apis.data.go.kr/B551011/${svc}/searchKeyword2?${new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", keyword: q, numOfRows: String(rows), pageNo: "1", arrange })}`;
  for (let i = 0; i < 8; i++) { try { const t0 = Date.now(); const r = await fetch(u, { signal: AbortSignal.timeout(30000) }); const txt = await r.text(); const j = JSON.parse(txt);
    return { total: j.response.body.totalCount, items: [].concat(j.response.body.items?.item || []), kb: Math.round(txt.length / 1024), ms: Date.now() - t0 }; } catch (e) { await sleep(2000 * (i + 1)); } }
  return { total: -1, items: [] };
}
for (const [svc, q, find] of [["KorService2", "박물관", /^국립/], ["KorService2", "미술관", /^국립|리움|서울시립/], ["KorService2", "시장", /광장시장|남대문|자갈치/], ["KorService2", "궁", /경복궁|창덕궁/], ["EngService2", "museum", /National/], ["EngService2", "market", /Gwangjang|Namdaemun|Jagalchi/], ["JpnService2", "博物館", /国立/]]) {
  const r = await kw(svc, q, 1000, "O");
  const pos = r.items.map((x, i) => [i + 1, x.title, x.contenttypeid, x.firstimage ? "img" : "-"]).filter((x) => find.test(x[1]));
  console.log(`== ${svc} "${q}": total ${r.total}, got ${r.items.length}, ${r.kb} KB, ${r.ms} ms`);
  console.log("   types:", JSON.stringify(r.items.reduce((m, x) => (m[x.contenttypeid] = (m[x.contenttypeid] || 0) + 1, m), {})));
  console.log("   first 8:", r.items.slice(0, 8).map((x) => x.title).join(" / "));
  console.log("   big ones at:", pos.slice(0, 14).map((x) => x.join(":")).join(" / "));
}
