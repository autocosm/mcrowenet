#!/usr/bin/env node
// Local preview: builds the site, serves dist/, and rebuilds when anything in
// content/ or src/ changes (refresh the browser to see it). No dependencies.
//
//   node tools/serve.mjs              http://localhost:8080
//   PORT=3000 node tools/serve.mjs
//   node tools/serve.mjs --no-watch   serve dist/ as it is, no rebuilds
//
// Missing paths get dist/404.html with a 404 status, as on GitHub Pages.

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const DIST = path.join(ROOT, "dist");
const PORT = Number(process.env.PORT) || 8080;
const WATCH = !process.argv.includes("--no-watch");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
  ".txt": "text/plain; charset=utf-8",
};

// Each build runs in a fresh Node process, so edited templates are re-read.
function build() {
  const r = spawnSync(process.execPath, [path.join(ROOT, "tools/build.mjs")], { stdio: "inherit" });
  return r.status === 0;
}

if (WATCH) {
  build();
  let timer;
  const rebuild = (dir) => (event, file) => {
    if (file && /(^|[\\/])\.|~$|\.swp$/.test(file)) return; // editor temp files
    clearTimeout(timer);
    timer = setTimeout(() => {
      console.log(`Changed: ${path.join(dir, file || "")}`);
      build();
    }, 80);
  };
  for (const dir of ["content", "src"]) fs.watch(path.join(ROOT, dir), { recursive: true }, rebuild(dir));
} else if (!fs.existsSync(DIST)) {
  build();
}

function resolve(urlPath) {
  const file = path.join(DIST, path.normalize(urlPath));
  if (!file.startsWith(DIST)) return null;
  try {
    const stat = fs.statSync(file);
    if (stat.isFile()) return { file };
    if (stat.isDirectory() && fs.existsSync(path.join(file, "index.html"))) {
      // A folder without a trailing slash: redirect, as GitHub Pages does.
      return urlPath.endsWith("/") ? { file: path.join(file, "index.html") } : { redirect: `${urlPath}/` };
    }
  } catch {}
  return null;
}

http
  .createServer((req, res) => {
    let url;
    try {
      url = new URL(req.url, "http://localhost");
      decodeURIComponent(url.pathname);
    } catch {
      res.writeHead(400).end("Bad request");
      return;
    }
    const found = resolve(decodeURIComponent(url.pathname));
    if (found?.redirect) {
      res.writeHead(301, { Location: found.redirect + url.search }).end();
      return;
    }
    const status = found ? 200 : 404;
    const file = found ? found.file : path.join(DIST, "404.html");
    fs.readFile(file, (err, body) => {
      if (err) {
        res.writeHead(500).end("Server error");
        return;
      }
      res.writeHead(status, {
        "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream",
        "Cache-Control": "no-store",
      });
      res.end(req.method === "HEAD" ? undefined : body);
    });
    if (status !== 200) console.log(status, req.method, req.url);
  })
  .listen(PORT, () => console.log(`Serving dist/ at http://localhost:${PORT}${WATCH ? " (rebuilds on change)" : ""}`));
