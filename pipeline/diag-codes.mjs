// One-off: how many places can be searched, by type and language (KTO totals) — plus what we add ourselves
const KEY = process.env.TOURAPI_KEY;
async function n(sv, p) {
  const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", numOfRows: "1", pageNo: "1", ...p });
  for (let i = 0; i < 3; i++) { try { const j = await (await fetch(`https://apis.data.go.kr/B551011/${sv}/areaBasedList2?${qs}`)).json(); return +j?.response?.body?.totalCount || 0; } catch (e) { await new Promise((r) => setTimeout(r, 2000)); } }
  return -1;
}
const SV = { ko: "KorService2", en: "EngService2", ja: "JpnService2", zhs: "ChsService2", zht: "ChtService2" };
const rows = [
  ["관광지", { ko: "12", f: "76" }], ["문화시설", { ko: "14", f: "78" }], ["축제·행사", { ko: "15", f: "85" }], ["레포츠", { ko: "28", f: "75" }],
  ["숙박", { ko: "32", f: "80" }], ["쇼핑", { ko: "38", f: "79" }], ["음식점", { ko: "39", f: "82" }], ["교통(외국어만)", { ko: null, f: "77" }],
];
const out = {};
for (const [label, t] of rows) {
  const r = {};
  for (const [l, sv] of Object.entries(SV)) { const ct = l === "ko" ? t.ko : t.f; r[l] = ct ? await n(sv, { contentTypeId: ct }) : null; }
  out[label] = r; console.log(`ROW ${label} ${JSON.stringify(r)}`);
}
for (const [label, p] of [["사찰(HS0301)", { lclsSystm1: "HS", lclsSystm2: "HS03", lclsSystm3: "HS030100" }], ["산(NA010100)", { lclsSystm1: "NA", lclsSystm2: "NA01", lclsSystm3: "NA010100" }], ["섬(NA020500)", { lclsSystm1: "NA", lclsSystm2: "NA02", lclsSystm3: "NA020500" }]]) {
  const r = {}; for (const [l, sv] of Object.entries(SV)) r[l] = await n(sv, p); console.log(`ROW ${label} ${JSON.stringify(r)}`);
}
// our own data on the data branch
const raw = async (p) => { try { return await (await fetch("https://raw.githubusercontent.com/jay70park-cyber/trip-companion/data/" + p)).json(); } catch { return null; } };
const isl = await raw("islands/index.json"), hk = await raw("hikes/index.json"), ci = await raw("courses/index.json"), pk = await raw("picks/index.json");
console.log("OWN islands", isl?.islands?.length, "hikes", (hk?.hikes || hk?.mountains || []).length, "courses", JSON.stringify(ci ? Object.keys(ci).slice(0, 5) : null), "picks", (pk?.picks || pk || []).length);
if (ci) console.log("OWN courses detail", JSON.stringify(ci).slice(0, 400));
