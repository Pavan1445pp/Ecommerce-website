// Small web server for Docker. Vercel doesn't use this file.
// It serves the site's files and runs api/coupon.js the way Vercel would.
const http = require("http");
const fs = require("fs");
const path = require("path");
const coupon = require("./api/coupon.js");

const PUBLIC = path.join(__dirname, "public");
const PORT = process.env.PORT || 3000;
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
};

const fail = (res, status, text) => {
  res.writeHead(status, { "Content-Type": "text/plain" });
  res.end(text);
};

const server = http.createServer((req, res) => {
  let url, pathname;
  try {
    url = new URL(req.url, "http://localhost");
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return fail(res, 400, "Bad request");
  }

  if (pathname === "/api/coupon") {
    // the helpers Vercel adds to req and res
    req.query = Object.fromEntries(url.searchParams);
    res.status = code => { res.statusCode = code; return res; };
    res.json = data => {
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify(data));
    };
    return coupon(req, res);
  }

  const file = path.join(PUBLIC, pathname === "/" ? "index.html" : pathname);
  if (pathname.includes("\0") || !file.startsWith(PUBLIC + path.sep)) return fail(res, 404, "Not found");
  fs.readFile(file, (err, data) => {
    if (err) return fail(res, 404, "Not found");
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream" });
    res.end(data);
  });
});

server.listen(PORT, () => console.log(`Lumen store running on port ${PORT}`));

// stop quickly on "docker stop" or Ctrl+C
for (const signal of ["SIGTERM", "SIGINT"]) process.on(signal, () => process.exit(0));
