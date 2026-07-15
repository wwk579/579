import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const dir = __dirname;
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript",
  ".css": "text/css",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".woff2": "font/woff2"
};

http.createServer((req, res) => {
  const url = req.url === "/" ? "/index.html" : req.url.split("?")[0];
  try {
    const decoded = decodeURIComponent(url);
    const data = fs.readFileSync(path.join(dir, decoded));
    res.writeHead(200, { "Content-Type": mime[path.extname(decoded)] || "application/octet-stream" });
    res.end(data);
  } catch (e) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("404 Not Found");
  }
}).listen(8080, "0.0.0.0", () => {
  console.log("🍅 番茄美学服务器已启动");
  console.log("➜  本地: http://localhost:8080");
  console.log("➜  手机: http://<本机IP>:8080");
});
