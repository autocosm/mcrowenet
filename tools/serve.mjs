#!/usr/bin/env node
// Local preview server for public/. No dependencies, no build.
//
//   node tools/serve.mjs            http://localhost:8080
//   PORT=3000 node tools/serve.mjs
//
// Serves files as they are, plus the same rewrites as public/_redirects:
// /project/<slug>/ and /work-sample/<slug>/ get their collection template.
// Missing paths get public/404.html with a 404 status.

import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(fileURLToPath(new URL("../public", import.meta.url)));
const PORT = Number(process.env.PORT) || 8080;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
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
  ".md": "text/plain; charset=utf-8",
};

// Same rules as public/_redirects.
const REWRITES = [
  [/^\/project\/[^/]+\/?$/, "/project/index.html"],
  [/^\/work-sample\/[^/]+\/?$/, "/work-sample/index.html"],
];

async function resolve(urlPath) {
  const file = path.join(ROOT, path.normalize(urlPath));
  if (!file.startsWith(ROOT)) return null;
  try {
    const stat = await fs.stat(file);
    if (stat.isDirectory()) {
      await fs.access(path.join(file, "index.html"));
      return path.join(file, "index.html");
    }
    return file;
  } catch {
    return null;
  }
}

http
  .createServer(async (req, res) => {
    let urlPath;
    try {
      urlPath = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    } catch {
      res.writeHead(400).end("Bad request");
      return;
    }

    let status = 200;
    let file = await resolve(urlPath);
    if (file && (await fs.stat(file)).isDirectory()) file = null;
    if (!file) {
      const rule = REWRITES.find(([re]) => re.test(urlPath));
      if (rule) file = path.join(ROOT, rule[1]);
    }
    // A directory without a trailing slash: redirect so relative URLs work.
    if (file && !urlPath.endsWith("/") && file.endsWith(`${path.sep}index.html`) && !urlPath.endsWith("index.html")) {
      res.writeHead(301, { Location: `${urlPath}/` }).end();
      return;
    }
    if (!file) {
      status = 404;
      file = path.join(ROOT, "404.html");
    }

    try {
      const body = await fs.readFile(file);
      res.writeHead(status, {
        "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream",
        "Cache-Control": "no-store",
      });
      res.end(req.method === "HEAD" ? undefined : body);
    } catch {
      res.writeHead(500).end("Server error");
    }
    console.log(status, req.method, req.url);
  })
  .listen(PORT, () => console.log(`Serving public/ at http://localhost:${PORT}`));
