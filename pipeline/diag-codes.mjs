// one-off (12/24): verify every KTO_PIN id through the dev site's proxy before the production release
import fs from "node:fs";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const html = fs.readFileSync("index.html", "utf8");
const a = html.indexOf("const KTO_PIN="), src = html.slice(a, html.indexOf("};", a) + 2).replace(/\/\/[^\n]*/g, "");
const PIN = new Function(src + "\nreturn KTO_PIN;")();
const SV = { ko: "KorService2", en: "EngService2", ja: "JpnService2", zhs: "ChsService2", zht: "ChtService2" };
const BASE = "https://dev--classy-puffpuff-3becd9.netlify.app";
async function get(svc, op, p) { const qs = new URLSearchParams({ MobileOS: "ETC", MobileApp: "TripCompanion", _type: "json", ...p }); let err = "";
  for (let i = 0; i < 4; i++) { try { const r = await fetch(`${BASE}/api/tour/${svc}/${op}?${qs}`, { signal: AbortSignal.timeout(20000) }); const j = await r.json(); if (!j?.response?.body) throw new Error("no body " + r.status); const it = j.response.body.items?.item || []; return Array.isArray(it) ? it : [it]; } catch (e) { err = String(e); await sleep(2000 * (i + 1)); } } console.log("V ERR", svc, p.contentId, err); return null; }
console.log("V sw", (await (await fetch(BASE + "/sw.js")).text()).match(/tc-shell-v\d+/)?.[0]);
for (const [id, m] of Object.entries(PIN)) { let ref = null;
  for (const [l, cid] of Object.entries(m)) { const r = await get(SV[l], "detailCommon2", { contentId: cid }); if (r === null) continue; const d = r[0];
    if (!d) { console.log(`V BAD ${id} ${l} ${cid} empty`); continue; }
    if (!ref) ref = d; const km = Math.hypot((d.mapy - ref.mapy) * 111, (d.mapx - ref.mapx) * 88);
    console.log(`V ${km > 1.5 ? "FAR" : "ok"} ${id} ${l} ${cid} ${d.title} | type ${d.contenttypeid} | ${km.toFixed(2)} km | img:${d.firstimage ? "y" : "n"} | intro:${(d.overview || "").length}`); } }
