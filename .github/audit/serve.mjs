// Local server for the UI audit: static files + the same /api relay as Netlify (keys from env).
import http from "node:http"; import fs from "node:fs"; import path from "node:path";
import api from "../../netlify/functions/api.mjs";
const root = path.resolve(process.argv[2] || "."), port = +(process.argv[3] || 8765);
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".mp3": "audio/mpeg" };
http.createServer(async (req, res) => {
  const u = new URL(req.url, `http://localhost:${port}`);
  if (u.pathname.startsWith("/api/")) {
    const body = req.method === "POST" ? await new Promise(r => { let b = ""; req.on("data", c => b += c); req.on("end", () => r(b)); }) : undefined;
    const h = new Headers(); for (const [k, v] of Object.entries(req.headers)) if (k !== "origin") h.set(k, String(v));
    const out = await api(new Request(u, { method: req.method, headers: h, body }));
    res.writeHead(out.status, Object.fromEntries(out.headers)); res.end(Buffer.from(await out.arrayBuffer())); return;
  }
  let f = path.join(root, decodeURIComponent(u.pathname)); if (f.endsWith("/")) f += "index.html";
  if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
}).listen(port, () => console.log("serving", root, port));
