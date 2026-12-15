// One-off probe #2: the KQ list behind korean.visitkorea.or.kr/other/other_map.do and kq.visitkorea.or.kr. Logs only.
const UA = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36" };
const get = async (u, o = {}) => { try { const r = await fetch(u, { headers: { ...UA, ...(o.headers || {}) }, method: o.method || "GET", body: o.body, signal: AbortSignal.timeout(30000) }); const t = await r.text(); console.log(`${o.method || "GET"} ${u} → ${r.status} ${t.length} ${r.headers.get("content-type")}`); return t; } catch (e) { console.log(`GET ${u} → ${e.message}`); return ""; } };
const h = await get("https://korean.visitkorea.or.kr/other/other_map.do");
for (const m of h.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)) if (/ajax|\.do|url/i.test(m[1])) console.log("INLINE:", m[1].replace(/\s+/g, " ").slice(0, 3000));
const k = await get("http://kq.visitkorea.or.kr");
console.log("KQ:", k.replace(/\s+/g, " ").slice(0, 1500));
for (const m of k.matchAll(/href=["']([^"']+)["']/g)) if (/list|search|map|stay|cert/i.test(m[1])) console.log("  href:", m[1]);
for (const m of k.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)) if (/ajax|\.do|url/i.test(m[1])) console.log("KQ INLINE:", m[1].replace(/\s+/g, " ").slice(0, 2000));
