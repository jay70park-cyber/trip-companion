// temporary: confirm the production deploy (12/18), then restored
for (const site of ["https://classy-puffpuff-3becd9.netlify.app", "https://dev--classy-puffpuff-3becd9.netlify.app"]) {
  for (const f of ["sw.js", "index.html", "redesign/v2.css"]) {
    try { const t = await (await fetch(`${site}/${f}?x=${Date.now()}`)).text();
      console.log(site.split("//")[1].split(".")[0], f, (t.match(/tc-shell-v\d+|FIND_SHOW=20|odiiGalMore|openOnly\(items\);|footer\.foot::before/g) || []).filter((v, i, a) => a.indexOf(v) === i).join(" "));
    } catch (e) { console.log(site, f, "error", e.message); }
  }
}
const r = await fetch("https://classy-puffpuff-3becd9.netlify.app/api/config"); console.log("config", r.status, (await r.text()).slice(0, 120));
