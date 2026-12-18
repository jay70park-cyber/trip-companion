const B="https://classy-puffpuff-3becd9.netlify.app/";
const chk=async(p,re)=>{for(let i=0;i<20;i++){const r=await fetch(B+p+"?t="+Date.now());const t=await r.text();const ok=re.test(t);if(ok){console.log("OK",p,r.status);return}await new Promise(s=>setTimeout(s,15000))}console.log("FAIL",p)};
await chk("sw.js",/tc-shell-v48/);
await chk("redesign/v2.js",/allchip/);
await chk("index.html",/courseLinks/);
const r=await fetch(B+"icons/guide-jay.webp");console.log("icon",r.status,(await r.arrayBuffer()).byteLength);
