// Serves ./out for local previews. Usage: npm run preview [port]
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
const root = resolve("out"), port = Number(process.argv[2] ?? 3000);
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".txt": "text/plain", ".json": "application/json" };
createServer(async (req, res) => {
  let path;
  try { path = normalize(join(root, decodeURIComponent(new URL(req.url, "http://x").pathname))); } catch { res.writeHead(400).end(); return; }
  if (path !== root && !path.startsWith(root + sep)) { res.writeHead(403).end(); return; }
  if (!extname(path)) path = join(path, "index.html");
  try { const body = await readFile(path); res.writeHead(200, { "content-type": types[extname(path)] ?? "application/octet-stream" }).end(body); }
  catch { res.writeHead(404, { "content-type": "text/html; charset=utf-8" }).end(await readFile(join(root, "404.html")).catch(() => "Not found")); }
}).listen(port, () => console.log(`Preview on http://localhost:${port}`));
