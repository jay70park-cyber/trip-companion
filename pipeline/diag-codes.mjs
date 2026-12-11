// One-off: every named / garden feature OpenStreetMap has on Bakjido and Banwoldo.
const q = `[out:json][timeout:25];(nwr(34.698,126.095,34.722,126.14)[name];nwr(34.698,126.095,34.722,126.14)[leisure=garden];nwr(34.698,126.095,34.722,126.14)[landuse~"flowerbed|farmland|meadow"];);out center tags;`;
for (const host of ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"]) {
  try {
    const r = await fetch(host, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "KTripCompanion-diag/1.0" } });
    const j = await r.json();
    for (const e of j.elements) { const c = e.center || e; console.log(`${e.type} ${(+c.lat).toFixed(5)},${(+c.lon).toFixed(5)} | ${JSON.stringify(e.tags).slice(0, 160)}`); }
    break;
  } catch (e) { console.log("err", host, e.message); }
}
