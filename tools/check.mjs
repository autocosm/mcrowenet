#!/usr/bin/env node
// Check the built pages in dist/ for regressions. No dependencies: Node 20+.
//
//   node tools/check.mjs              check dist/ (run the build first)
//   node tools/check.mjs --dir out    check another build folder
//   npm run check                     build, then check
//
// Per page:
//   - HTML basics: doctype, <html lang>, charset, viewport, balanced tags
//     (outside <script>, <style>, <pre>, <textarea>), no duplicate ids
//   - head: <title>, meta description, canonical, robots, og:title,
//     og:description, og:url, og:image (and that the image file is in the
//     build), twitter:card, JSON-LD that parses
//   - exactly one <h1>
//   - every <img> has an alt attribute (alt="" is fine for decoration)
//
// Exits 1 if any page fails, listing each problem as "page: problem".

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const args = process.argv.slice(2);
const dirArg = args.includes("--dir") ? args[args.indexOf("--dir") + 1] : "dist";
const DIST = path.resolve(ROOT, dirArg);

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const RAW = ["script", "style", "pre", "textarea"];
// SVG and MathML children may self-close (<path />).
const FOREIGN = new Set(["svg", "math"]);

function htmlFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return htmlFiles(full);
    return e.name.endsWith(".html") ? [full] : [];
  });
}

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return m ? (m[1] ?? m[2] ?? m[3]) : null;
};
const metaContent = (head, key, value) => {
  for (const m of head.matchAll(/<meta\b[^>]*>/gi)) if (attr(m[0], key) === value) return attr(m[0], "content");
  return null;
};

/** Blank out the bodies of raw-text elements and comments so tags inside don't count. */
function stripRaw(html) {
  let out = html.replace(/<!--[\s\S]*?-->/g, (c) => " ".repeat(c.length));
  for (const t of RAW) {
    out = out.replace(new RegExp(`(<${t}\\b[^>]*>)([\\s\\S]*?)(</${t}\\s*>)`, "gi"), (all, a, body, b) => a + " ".repeat(body.length) + b);
  }
  return out;
}

function balance(html) {
  const problems = [];
  const stack = [];
  let foreign = 0;
  for (const m of html.matchAll(/<(\/?)([a-zA-Z][\w:-]*)\b[^>]*?(\/?)>/g)) {
    const [, close, rawName, selfClose] = m;
    const name = rawName.toLowerCase();
    if (!close) {
      if (VOID.has(name)) continue;
      if (selfClose && (foreign || FOREIGN.has(name))) continue;
      if (selfClose) { problems.push(`<${name} /> is not a void element`); continue; }
      stack.push(name);
      if (FOREIGN.has(name)) foreign++;
    } else {
      if (VOID.has(name)) { problems.push(`stray </${name}>`); continue; }
      const at = stack.lastIndexOf(name);
      if (at === -1) { problems.push(`</${name}> closes nothing`); continue; }
      const unclosed = stack.splice(at);
      unclosed.shift();
      for (const u of unclosed) problems.push(`<${u}> is not closed before </${name}>`);
      if (FOREIGN.has(name)) foreign--;
    }
  }
  for (const u of stack) problems.push(`<${u}> is never closed`);
  return problems;
}

/** Map an absolute og:image URL to a file in the build (any base path). */
function imageInBuild(url) {
  let p;
  try { p = decodeURIComponent(new URL(url).pathname); } catch { return false; }
  const parts = p.split("/").filter(Boolean);
  for (let i = 0; i < Math.min(parts.length, 3); i++) {
    const f = path.join(DIST, ...parts.slice(i));
    if (fs.existsSync(f) && fs.statSync(f).isFile()) return true;
  }
  return false;
}

export function checkPage(html) {
  const problems = [];
  if (!/^<!doctype html>/i.test(html.trimStart())) problems.push("no <!doctype html>");
  if (!/<html\b[^>]*\slang="[^"]+"/i.test(html)) problems.push("<html> has no lang");

  const head = (html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i) || [])[1] || "";
  if (!head) problems.push("no <head>");
  if (!/<meta\s+charset=/i.test(head)) problems.push("no <meta charset>");
  if (!metaContent(head, "name", "viewport")) problems.push("no viewport meta");
  const title = (head.match(/<title>([\s\S]*?)<\/title>/i) || [])[1]?.trim();
  if (!title) problems.push("no <title>");
  if (!metaContent(head, "name", "description")) problems.push("no meta description");
  if (!metaContent(head, "name", "robots")) problems.push("no robots meta");
  if (!/<link\b[^>]*rel="canonical"[^>]*href="https?:\/\//i.test(head)) problems.push("no absolute canonical link");
  for (const p of ["og:title", "og:description", "og:url", "og:image", "og:type"]) {
    if (!metaContent(head, "property", p)) problems.push(`no ${p}`);
  }
  if (!metaContent(head, "name", "twitter:card")) problems.push("no twitter:card");
  const ogImage = metaContent(head, "property", "og:image");
  if (ogImage && !/^https?:\/\//.test(ogImage)) problems.push(`og:image is not absolute: ${ogImage}`);
  else if (ogImage && !imageInBuild(ogImage)) problems.push(`og:image ${ogImage} is not in the build`);
  for (const m of head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
    try { JSON.parse(m[1]); } catch (err) { problems.push(`JSON-LD doesn't parse: ${err.message}`); }
  }

  const body = stripRaw(html);
  const h1s = [...body.matchAll(/<h1\b/gi)].length;
  if (h1s !== 1) problems.push(`${h1s} <h1> elements (want exactly 1)`);

  for (const m of body.matchAll(/<img\b[^>]*>/gi)) {
    if (attr(m[0], "alt") === null) problems.push(`<img> without alt: ${attr(m[0], "src") || m[0].slice(0, 60)}`);
  }

  const ids = new Map();
  for (const m of body.matchAll(/\sid="([^"]+)"/g)) ids.set(m[1], (ids.get(m[1]) || 0) + 1);
  for (const [id, n] of ids) if (n > 1) problems.push(`id "${id}" is used ${n} times`);

  problems.push(...balance(body));
  return problems;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!fs.existsSync(DIST)) {
    console.error(`No ${path.relative(ROOT, DIST)}/ folder. Run the build first (npm run build).`);
    process.exit(1);
  }
  const files = htmlFiles(DIST);
  let failed = 0;
  for (const file of files) {
    const problems = checkPage(fs.readFileSync(file, "utf8"));
    if (!problems.length) continue;
    failed++;
    const rel = path.relative(DIST, file).split(path.sep).join("/");
    for (const p of [...new Set(problems)]) console.error(`  ${rel}: ${p}`);
  }
  if (failed) {
    console.error(`Check failed: ${failed} of ${files.length} pages have problems.`);
    process.exit(1);
  }
  console.log(`Checked ${files.length} pages: head, one <h1>, alt text, ids and tag balance are fine.`);
}
