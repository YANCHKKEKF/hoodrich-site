const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 3000);
const DATA_FILE = path.join(ROOT, "data", "stats.json");

function readStats() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, "utf8")); }
  catch { return {
    family: "SPORTlK", server: "Chiliad", source: "VZP Stats",
    updatedAt: null, syncStatus: "not_configured",
    message: "Синхронизация ещё не настроена. См. README.md",
    metrics: {}, players: [], battles: [], history: []
  }; }
}
function send(res, status, body, type="application/json; charset=utf-8") {
  res.writeHead(status, {"Content-Type": type, "Cache-Control":"no-store"});
  res.end(body);
}
const server = http.createServer((req,res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  if (url.pathname === "/api/stats") return send(res, 200, JSON.stringify(readStats()));
  if (url.pathname === "/api/health") return send(res, 200, JSON.stringify({ok:true, service:"hoodrich"}));
  let requested = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const target = path.resolve(ROOT, "public", "." + requested);
  if (!target.startsWith(path.resolve(ROOT, "public") + path.sep)) return send(res,404,"Not found","text/plain");
  fs.readFile(target,(err,data) => {
    if (err) return send(res,404,"Not found","text/plain");
    const ext = path.extname(target);
    const types = {".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".svg":"image/svg+xml"};
    send(res,200,data,types[ext] || "application/octet-stream");
  });
});

server.listen(PORT, () => {
  console.log(`HOODRICH running at http://localhost:${PORT}`);
  console.log("VZP sync disabled.");
});
