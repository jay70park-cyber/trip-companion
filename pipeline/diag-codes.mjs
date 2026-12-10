// One-off: which KTO classification codes mean "island", and what KTO returns for islands near Udo, Geoje and Sinan.
const KEY = process.env.TOURAPI_KEY;
async function call(sv, op, p) {
  const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", ...p });
  const t = await (await fetch(`https://apis.data.go.kr/B551011/${sv}/${op}?${qs}`)).text();
  try { const it = JSON.parse(t)?.response?.body?.items?.item; return Array.isArray(it) ? it : it ? [it] : []; } catch { console.log("raw", op, t.slice(0, 200)); return []; }
}
console.log("== categoryCode2 A0101 (ko)"); for (const x of await call("KorService2", "categoryCode2", { cat1: "A01", cat2: "A0101", numOfRows: "50" })) console.log(x.code, x.name);
console.log("== lclsSystmCode2 NA (ko)"); for (const x of await call("KorService2", "lclsSystmCode2", { lclsSystm1: "NA", numOfRows: "200" })) console.log(x.lclsSystm1Cd||"", x.lclsSystm2Cd||"", x.lclsSystm3Cd||"", x.lclsSystm3Nm||x.lclsSystm2Nm||x.name||JSON.stringify(x).slice(0,120));
for (const [label, lat, lng] of [["Udo", 33.5040, 126.9530], ["Geoje Oedo", 34.7680, 128.7080], ["Sinan Purple", 34.7380, 126.1300], ["Incheon Deokjeok", 37.2280, 126.1450], ["Ulleung", 37.4840, 130.9050]]) {
  for (const [sv, type] of [["KorService2", "12"], ["EngService2", "76"]]) {
    const items = await call(sv, "locationBasedList2", { mapX: String(lng), mapY: String(lat), radius: "20000", numOfRows: "200", pageNo: "1", arrange: "E", contentTypeId: type });
    const isl = items.filter((x) => /섬|도$|도\s|Island|-do\b|do Island/i.test(x.title) || x.cat3 === "A01011300" || /^NA04/.test(x.lclsSystm3 || ""));
    console.log(`== ${label} ${sv}: ${items.length} items; island-like:`);
    for (const x of isl.slice(0, 12)) console.log("  ", x.title, "|", x.cat3, "|", x.lclsSystm3, "|", Math.round(+x.dist));
  }
}
