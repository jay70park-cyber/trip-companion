// Is this restaurant still open? KTO keeps closed restaurants for months or years, Kakao Map drops them quickly.
// A KTO restaurant counts as open when Kakao's search for its name finds a place
//   · within 30 m (Kakao matched the query: "No Words" → 노워즈, "전주콩나물해장국" → 전주콩나물국밥), or
//   · within 200 m with a similar name, or
//   · within 500 m with (nearly) the same name — KTO pins some places off (라브리 at Kyobo Building: 355 m).
// "gone" only when Kakao answered and nothing similar is there; any error → "unknown" (the app keeps showing it).
const norm = (x) => String(x || "").replace(/\([^)]*\)|（[^）]*）|\[[^\]]*\]/g, "").replace(/[\s·.,'’\-&]/g, "").toLowerCase();
// "광화문한옥집 본점" → "광화문한옥집"; "모던샤브하우스 광화문D타워점" → "모던샤브하우스"
export const core = (x) => { let s = String(x || "").replace(/\([^)]*\)|（[^）]*）/g, " ").trim();
  s = s.replace(/\s+\S*(본점|지점|점|호점)$/, "").replace(/(본점|직영점)$/, ""); return norm(s); };
const grams = (s) => { const g = new Set(); for (let i = 0; i < s.length - 1; i++) g.add(s.slice(i, i + 2)); return g; };
export function similar(a, b) {
  const x = core(a), y = norm(b);
  if (!x || !y) return 0;
  if (y.includes(x) || (y.length >= 3 && x.includes(core(b)))) return 1;
  const gx = grams(x), gy = grams(y); let n = 0; for (const g of gx) if (gy.has(g)) n++;
  return gx.size ? n / gx.size : 0;
}
const dist = (a, b) => { const R = 6371000, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r;
  const s = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(s)); };
export async function alive(name, at, key) {
  const q = core(name).length >= 2 ? String(name).replace(/\([^)]*\)|（[^）]*）/g, " ").trim() : name;
  try {
    // one more try when Kakao isn't reached (an error means "unknown", and the app then keeps the row)
    const url = `https://dapi.kakao.com/v2/local/search/keyword.json?size=15&sort=distance&x=${at.lng}&y=${at.lat}&radius=500&query=${encodeURIComponent(q)}`;
    let r = null;
    for (let i = 0; i < 2 && !r; i++) { try { r = await fetch(url, { headers: { Authorization: `KakaoAK ${key}` }, signal: AbortSignal.timeout(4000) }); } catch (e) { if (i) throw e; } }
    if (!r.ok) { if (process.env.ALIVE_DEBUG) console.log("kakao", r.status, (await r.text()).slice(0, 200)); return { s: "unknown" }; }
    const docs = ((await r.json()).documents || []).map((d) => ({ name: d.place_name, cat: d.category_group_code || "", lat: +d.y, lng: +d.x }));
    let best = null;
    for (const d of docs) {
      const m = dist(at, d), sc = similar(name, d.name);
      // 12/17: "within 30 m" alone let another shop in the same building keep a closed restaurant — some name in common now
      const okHere = (m <= 30 && sc >= 0.3) || (m <= 200 && sc >= 0.6) || (m <= 500 && sc >= 0.9);
      if (okHere && (!best || sc > best.sc || (sc === best.sc && m < best.m))) best = { sc, m: Math.round(m), name: d.name };
    }
    return best ? { s: "ok", kakao: best.name, m: best.m } : { s: "gone", seen: docs.slice(0, 3).map((d) => d.name) };
  } catch (e) { if (process.env.ALIVE_DEBUG) console.log("alive error", e.message); return { s: "unknown" }; }
}
