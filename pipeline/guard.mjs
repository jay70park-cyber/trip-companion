// Safety check for the monthly rebuild (stage 2).   usage: node pipeline/guard.mjs <data-worktree>
// Runs after build-stories / build-hikes / build-islands have rewritten files in the data worktree, before the commit.
// Small changes (route re-snapped, a few metres, new photo) go out by themselves. Big changes are held back:
// the old file is put back and the change is reported on Telegram, so a bad map lookup never reaches travellers.
//   walk:   distance changed by more than 10 %, a stop disappeared, or a stop moved more than 150 m
//   hike / island: an entry or a point disappeared, or a point moved more than 300 m
// Tested 12/23 on a copy: +25 % distance and a 1.1 km point move were held, a +3 % change went out.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { notify } from "./notify.mjs";

const OUT = path.resolve(process.argv[2] || "out");
const git = (...a) => execFileSync("git", ["-C", OUT, ...a], { encoding: "utf8" });
const old = (f) => { try { return JSON.parse(git("show", `HEAD:${f}`)); } catch { return null; } };
const cur = (f) => { try { return JSON.parse(fs.readFileSync(path.join(OUT, f), "utf8")); } catch { return null; } };
const restore = (f) => git("checkout", "HEAD", "--", f);
const R = 6371000, rad = (d) => (d * Math.PI) / 180;
const dist = (a, b) => { const x = rad(b.lat - a.lat), y = rad(b.lng - a.lng); const h = Math.sin(x / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(y / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const ko = (x) => (x && typeof x === "object" ? x.ko || x.en || "" : String(x || ""));

const changed = git("status", "--porcelain").split("\n").map((l) => l.slice(3).trim()).filter(Boolean);
const held = [], passed = [];

// ---------- walks
const heldIds = new Set();
for (const f of changed.filter((f) => /^courses\/[^/]+\.json$/.test(f) && !f.endsWith("index.json"))) {
  const a = old(f), b = cur(f);
  if (!a || !b) continue; // new course or removed on purpose: not the guard's business
  const why = [];
  if (a.distanceM && b.distanceM && Math.abs(b.distanceM - a.distanceM) / a.distanceM > 0.1) why.push(`거리 ${a.distanceM}→${b.distanceM} m`);
  if ((b.stops || []).length < (a.stops || []).length) why.push(`지점 ${a.stops.length}→${b.stops.length}개`);
  (a.stops || []).forEach((s, i) => { const t = (b.stops || [])[i]; if (t && s.lat && t.lat && dist(s, t) > 150) why.push(`${ko(s.name)} ${Math.round(dist(s, t))} m 이동`); });
  if (why.length) { restore(f); heldIds.add(b.id); held.push(`코스 ${ko(b.name)}: ${why.join(", ")}`); }
  else passed.push(f);
}
// keep index.json in step with the walks put back
if (heldIds.size && changed.includes("courses/index.json")) {
  const a = old("courses/index.json"), b = cur("courses/index.json");
  if (a && b) {
    b.zones = b.zones.map((z) => (heldIds.has(z.id) ? a.zones.find((y) => y.id === z.id) || z : z));
    fs.writeFileSync(path.join(OUT, "courses/index.json"), JSON.stringify(b, null, 1) + "\n");
  }
}

// ---------- hikes / islands (one index file each)
for (const [f, key, word] of [["hikes/index.json", "mountains", "산행"], ["islands/index.json", "islands", "섬"]]) {
  if (!changed.includes(f)) continue;
  const a = old(f), b = cur(f);
  if (!a || !b) continue;
  const why = [];
  for (const x of a[key] || []) {
    const y = (b[key] || []).find((z) => z.id === x.id);
    if (!y) { why.push(`${ko(x.name)} 항목 사라짐`); continue; }
    const pa = x.points || [], pb = y.points || [];
    if (pb.length < pa.length) why.push(`${ko(x.name)} 지점 ${pa.length}→${pb.length}개`);
    pa.forEach((p, i) => { const q = pb[i]; if (q && p.lat && q.lat && dist(p, q) > 300) why.push(`${ko(x.name)} · ${ko(p.name)} ${Math.round(dist(p, q))} m 이동`); });
  }
  if (why.length) { restore(f); held.push(`${word} 안내: ${why.slice(0, 5).join(", ")}${why.length > 5 ? ` 외 ${why.length - 5}건` : ""}`); }
  else passed.push(f);
}

const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
console.log(`passed ${passed.length} file(s), held ${held.length}`);
held.forEach((h) => console.log("  ⚠ held:", h));
const msg = [
  `🔄 K-Trip 월간 자동 갱신 (${today})`,
  `자동 반영 ${passed.length}개 파일 (경로·거리·좌표 재확인)`,
  ...(held.length ? ["", `⚠ 큰 변화라 반영 보류 ${held.length}건 (이전 자료 유지):`, ...held.map((h) => "• " + h), "", "확인하려면 Claude에게 \"월간 갱신 보류 건 확인해줘\"라고 하세요."] : ["✅ 보류 건 없음"]),
];
if (process.env.NOTIFY !== "0") await notify(msg.join("\n"));
