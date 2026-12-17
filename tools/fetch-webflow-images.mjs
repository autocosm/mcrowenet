#!/usr/bin/env node
// Move the images that still load from Webflow's CDN into the repo.
//
//   npm run fetch:webflow              download, then point content/ and src/ at the copies
//   npm run fetch:webflow -- --dry-run list what it would download and where
//   npm run fetch:webflow -- --from <dir>
//                                      use files you saved yourself (e.g. from
//                                      a browser) instead of downloading them;
//                                      matched by Webflow asset id or file name
//                                      (subfolders are searched too)
//
// It finds every cdn.prod.website-files.com / uploads-ssl.webflow.com URL in
// content/ and src/ (JSON, Markdown, HTML, CSS, JS), downloads each once, and
// rewrites the references. An image that one content item uses goes with that
// item (tools/lib/content.mjs, "Item images") and is referenced by a relative path:
//
//   content/<collection>/<item>/...  content/<collection>/<item>/images/<name>   "images/<name>"
//   content/<collection>/<item>.json content/<collection>/<item>.<ext>          "<item>.<ext>"
//   anything else                    src/assets/img/webflow/<name>              "/assets/img/webflow/<name>"
//
// File names drop Webflow's 24-character asset id prefix
// ("6026ead01de6a7892f117c8e_ref-lewis.jpeg" -> "ref-lewis.jpeg"); a clash
// keeps the id. A data-only item (topic, reference) has one image, named after it. Run it where those hosts are reachable (your own machine,
// or a cloud session whose network allows them). No dependencies: Node 20+.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const IMG = path.join(ROOT, "src/assets/img");
const DRY = process.argv.includes("--dry-run");
const fromIdx = process.argv.indexOf("--from");
const FROM = fromIdx > 0 ? path.resolve(process.argv[fromIdx + 1] || ".") : null;
// Saved files by asset id and by cleaned name, so a browser's file name works.
const saved = new Map();
if (FROM) {
  // Subfolders too (e.g. one per case study).
  const list = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? list(path.join(dir, e.name)) : [path.join(dir, e.name)]);
  for (const full of list(FROM)) {
    const name = path.basename(full);
    const id = name.match(/^([0-9a-f]{24})_/);
    if (id) saved.set(id[1], full);
    saved.set(name.replace(/^[0-9a-f]{24}_/, "").replace(/[^\w.-]+/g, "-"), full);
  }
}
const savedFor = (url) => {
  const last = decodeURIComponent(new URL(url).pathname.split("/").pop());
  const id = last.match(/^([0-9a-f]{24})_/);
  return (id && saved.get(id[1])) || saved.get(nameOf(url).short) || null;
};
const URL_RE = /https:\/\/(?:cdn\.prod\.website-files\.com|uploads-ssl\.webflow\.com|assets\.website-files\.com)\/[^\s"'()<>\\]+/g;
const TEXT = /\.(json|md|html|css|mjs|js)$/;

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith(".") || e.name === "node_modules") return [];
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : TEXT.test(e.name) ? [full] : [];
  });
}

/** Where an image used by `file` goes: { dir, ref(name), named? } (named: the file name is fixed). */
function folderFor(file) {
  const rel = path.relative(ROOT, file).split(path.sep);
  if (rel[0] === "content" && rel.length >= 4) {
    const item = path.join(ROOT, "content", rel[1], rel[2]);
    return { key: item, dir: path.join(item, "images"), ref: (name) => `images/${name}` };
  }
  if (rel[0] === "content" && rel.length === 3 && rel[2].endsWith(".json")) {
    const item = rel[2].slice(0, -".json".length);
    return { key: file, dir: path.join(ROOT, "content", rel[1]), ref: (name) => name, named: item };
  }
  return { key: "webflow", dir: path.join(IMG, "webflow"), ref: (name) => `/assets/img/webflow/${name}` };
}

const nameOf = (url) => {
  const last = decodeURIComponent(new URL(url).pathname.split("/").pop());
  return { short: last.replace(/^[0-9a-f]{24}_/, "").replace(/[^\w.-]+/g, "-"), full: last.replace(/[^\w.-]+/g, "-") };
};

// url -> { folder, refs: Set(file) }. An image used by more than one item goes to src/assets/img/webflow/.
const found = new Map();
const files = [...walk(path.join(ROOT, "content")), ...walk(path.join(ROOT, "src"))];
for (const file of files) {
  const text = fs.readFileSync(file, "utf8");
  for (const m of text.matchAll(URL_RE)) {
    const url = m[0].replace(/[.,;]+$/, "");
    const folder = folderFor(file);
    if (!found.has(url)) found.set(url, { folder, refs: new Set() });
    else if (found.get(url).folder.key !== folder.key) found.get(url).folder = folderFor(path.join(ROOT, "src"));
    found.get(url).refs.add(file);
  }
}

if (!found.size) {
  console.log("No Webflow CDN references left in content/ or src/.");
  process.exit(0);
}

// Pick a local file and a reference for each URL.
const taken = new Set();
const target = new Map();
for (const [url, info] of found) {
  const { short, full } = nameOf(url);
  const { dir, ref, named } = info.folder;
  let name = named ? `${named}${path.extname(short)}` : short;
  if (!named && (taken.has(path.join(dir, name)) || (fs.existsSync(path.join(dir, name)) && !DRY))) name = full;
  taken.add(path.join(dir, name));
  target.set(url, { dest: path.join(dir, name), ref: ref(name) });
}

// uploads-ssl.webflow.com redirects to the newer CDN; try that first.
const candidates = (url) => [url.replace("https://uploads-ssl.webflow.com/", "https://cdn.prod.website-files.com/"), url];

let ok = 0;
const failed = [];
for (const [url, { dest }] of target) {
  if (DRY) {
    console.log(`  ${url}\n    -> ${path.relative(ROOT, dest)}`);
    continue;
  }
  if (fs.existsSync(dest)) { ok++; continue; }
  let bytes = null;
  let reason = "";
  if (FROM) {
    const local = savedFor(url);
    if (local) bytes = fs.readFileSync(local);
    else reason = `not in ${path.relative(ROOT, FROM) || FROM}`;
  }
  for (const u of FROM ? [] : [...new Set(candidates(url))]) {
    try {
      const res = await fetch(u, { redirect: "follow" });
      if (!res.ok) { reason = `HTTP ${res.status}`; continue; }
      bytes = Buffer.from(await res.arrayBuffer());
      break;
    } catch (err) {
      reason = err.cause?.code || err.message;
    }
  }
  if (!bytes) { failed.push(`${url} (${reason})`); continue; }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, bytes);
  ok++;
}

if (DRY) {
  console.log(`Dry run: ${target.size} images referenced from ${new Set([...found.values()].flatMap((i) => [...i.refs])).size} files.`);
  process.exit(0);
}

// Rewrite references, only for files that downloaded.
const done = new Map([...target].filter(([url, t]) => fs.existsSync(t.dest)).map(([url, t]) => [url, t.ref]));
let rewritten = 0;
for (const file of files) {
  const text = fs.readFileSync(file, "utf8");
  const next = text.replace(URL_RE, (m) => {
    const url = m.replace(/[.,;]+$/, "");
    const ref = done.get(url);
    return ref ? `${ref}${m.slice(url.length)}` : m;
  });
  if (next !== text) { fs.writeFileSync(file, next); rewritten++; }
}

console.log(`Downloaded or found ${ok} of ${target.size} images; updated ${rewritten} files.`);
if (failed.length) {
  console.error(`Could not download ${failed.length}:\n${failed.map((f) => `  ${f}`).join("\n")}`);
  process.exit(1);
}
console.log("Next: npm run images (WebP variants), then npm run check.");
