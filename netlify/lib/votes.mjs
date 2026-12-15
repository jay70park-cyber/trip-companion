// 👍/👎 from visitors for restaurants and stays (Netlify Blobs store "votes").
// Rules: only near the place (≤ 250 m between the visitor and the place), one vote per device per place (can be changed),
// at most 30 votes per device per day, no free text. A device is a random id made on the phone; only its hash is kept.
// Read: counts are returned only once a place has ≥ 5 votes; a place with ≥ 3 "closed" votes outnumbering 👍 is reported gone.
import crypto from "node:crypto";

export const NEAR_M = 250, DAY_MAX = 30, SHOW_MIN = 5, CLOSED_MIN = 3;
const ID = /^(\d{1,10}|bn:\d{1,14}|pick:[\w-]{1,40})$/, VID = /^[a-f0-9-]{20,40}$/;
const REASONS = new Set(["bad", "closed", "wrong"]);
const dist = (a, b) => { const R = 6371000, r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r;
  const s = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(s)); };
const inKorea = (p) => Array.isArray(p) && +p[0] > 32 && +p[0] < 39 && +p[1] > 124 && +p[1] < 132;
const hash = (s) => crypto.createHash("sha256").update("ktrip-vote:" + s).digest("hex").slice(0, 16);
const kstDay = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
const empty = () => ({ up: 0, down: 0, bad: 0, closed: 0, wrong: 0, by: {} });

// store: { get(key) → object|null, set(key, object) }
export async function vote(store, b) {
  const id = String(b?.id || ""), v = b?.v, r = b?.r || "", vid = String(b?.vid || "");
  if (!ID.test(id) || !VID.test(vid) || !["up", "down"].includes(v)) return { error: "bad request", status: 400 };
  if (v === "down" && r && !REASONS.has(r)) return { error: "bad reason", status: 400 };
  if (!inKorea(b.at) || !inKorea(b.p)) return { error: "bad position", status: 400 };
  if (dist(b.at.map(Number), b.p.map(Number)) > NEAR_M) return { error: "too far", status: 403 };
  const who = hash(vid), dayKey = `d/${who}/${kstDay()}`;
  const n = (await store.get(dayKey))?.n || 0;
  if (n >= DAY_MAX) return { error: "limit", status: 429 };
  const key = "p/" + id.replace(":", "_"), rec = (await store.get(key)) || empty();
  const old = rec.by[who];
  if (old) { const [ov, or] = old.split(":"); rec[ov]--; if (or) rec[or]--; }
  rec[v]++; if (v === "down" && r) rec[r]++;
  rec.by[who] = v + (v === "down" && r ? ":" + r : "");
  await store.set(key, rec);
  await store.set(dayKey, { n: n + 1 });
  return { ok: true, ...view(rec) };
}
export function view(rec) {
  const total = rec.up + rec.down, o = {};
  if (total >= SHOW_MIN) { o.u = rec.up; o.d = rec.down; }
  if (rec.closed >= CLOSED_MIN && rec.closed > rec.up) o.gone = true;
  return o;
}
export async function votes(store, ids) {
  const list = [...new Set(String(ids || "").split(",").filter((x) => ID.test(x)))].slice(0, 60);
  const out = {};
  await Promise.all(list.map(async (id) => { const rec = await store.get("p/" + id.replace(":", "_")); if (rec) { const v = view(rec); if (Object.keys(v).length) out[id] = v; } }));
  return out;
}
