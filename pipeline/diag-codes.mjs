// One-off: how many KTO restaurants does Kakao no longer list (closed), and are the "gone" ones really gone?
import { alive } from "../netlify/lib/alive.mjs";
const KEY = process.env.TOURAPI_KEY, K = process.env.KAKAO_REST_KEY;
async function go(p) {
  const qs = new URLSearchParams({ serviceKey: KEY, MobileOS: "ETC", MobileApp: "KTrip", _type: "json", ...p });
  const j = await (await fetch(`https://apis.data.go.kr/B551011/KorService2/locationBasedList2?${qs}`)).json().catch(() => null);
  const it = j?.response?.body?.items?.item; return Array.isArray(it) ? it : it ? [it] : [];
}
const spots = [["Haenggung", 37.2819, 127.0144], ["Gyeongbokgung", 37.5760, 126.9769], ["Anseong market", 37.0080, 127.2690], ["Jeonju hanok", 35.8150, 127.1530], ["Busan Haeundae", 35.1587, 129.1604], ["Gyeongju", 35.8380, 129.2100], ["Myeongdong", 37.5636, 126.9850], ["Insadong", 37.5740, 126.9850], ["Hongdae", 37.5563, 126.9236], ["Gangneung", 37.7710, 128.9470], ["Yeosu", 34.7440, 127.7370], ["Jeju city", 33.5120, 126.5290]];
let tot = 0, gone = 0, unk = 0;
for (const [label, lat, lng] of spots) {
  const items = await go({ mapX: String(lng), mapY: String(lat), radius: "1000", contentTypeId: "39", numOfRows: "12", pageNo: "1", arrange: "E" });
  console.log(`== ${label}: ${items.length}`);
  for (const x of items) {
    const r = await alive(x.title, { lat: +x.mapy, lng: +x.mapx }, K); tot++; if (r.s === "gone") gone++; if (r.s === "unknown") unk++;
    console.log(`   ${r.s.padEnd(7)} ${x.title} | modified ${String(x.modifiedtime || "").slice(0, 8)} | ${r.s === "ok" ? "kakao: " + r.kakao + " " + r.m + "m" : "near: " + (r.seen || []).join(", ")}`);
  }
}
console.log(`TOTAL ${tot}, gone ${gone} (${Math.round(gone / tot * 100)}%), unknown ${unk}`);
