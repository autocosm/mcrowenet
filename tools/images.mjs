#!/usr/bin/env node
// Make responsive WebP variants of the site's images. A local tool, run by
// hand like og-images.mjs, never by the build: it needs an image encoder
// installed on this machine, and the build must not.
//
//   npm run images                 make missing variants, update images.json
//   npm run images -- --force      remake every variant
//   npm run images -- --dry-run    list what it would make
//   npm run images -- --clean      delete variants/ and images.json
//   npm run images -- --quality 75 WebP quality (default 80)
//
// Encoders, the first one found on PATH: ImageMagick 7 (`magick`),
// ImageMagick 6 (`convert`), libwebp (`cwebp`), FFmpeg (`ffmpeg`).
// macOS: `brew install webp` (cwebp) or `brew install imagemagick`.
// Windows: `winget install ImageMagick.ImageMagick`.
//
// For each PNG, JPEG or WebP in src/assets/img/ (not og/, brand/, icons/ or
// variants/), it writes WebP copies at 480, 960, 1440 and 2000 px wide,
// skipping any width that isn't smaller than the original, plus a
// full-width WebP when the original isn't one. Files go to
// src/assets/img/variants/<same path>/<name>-<width>.webp, and
// src/assets/img/images.json lists them. Commit both. The build reads
// images.json and adds srcset/sizes (tools/lib/images.mjs). Originals are
// never changed; they stay the src fallback. Animated GIFs are skipped.

import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { MANIFEST, VARIANTS_DIR, imageSize, loadManifest } from "./lib/images.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const IMG = path.join(ROOT, "src/assets/img");
const OUT = path.join(IMG, VARIANTS_DIR);
const MANIFEST_FILE = path.join(IMG, MANIFEST);
const WIDTHS = [480, 960, 1440, 2000];
const SKIP_DIRS = new Set(["og", "brand", "icons", VARIANTS_DIR]);
// Below this, a variant saves too little to be worth a request's worth of markup.
const MIN_BYTES = 40 * 1024;

const args = process.argv.slice(2);
const has = (f) => args.includes(`--${f}`);
const quality = Number(args.includes("--quality") ? args[args.indexOf("--quality") + 1] : 80);

if (has("clean")) {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.rmSync(MANIFEST_FILE, { force: true });
  console.log(`Removed ${path.relative(ROOT, OUT)}/ and ${path.relative(ROOT, MANIFEST_FILE)}`);
  process.exit(0);
}

// ------------------------------------------------------------ encoder

const onPath = (cmd) => spawnSync(cmd, ["-version"], { stdio: "ignore" }).error === undefined;

function findEncoder() {
  if (onPath("magick")) return { name: "ImageMagick 7", run: (i, o, w) => ["magick", [`${i}[0]`, "-resize", `${w}x>`, "-strip", "-quality", String(quality), "-define", "webp:method=6", o]] };
  // `convert` on Windows is a disk tool, so check that this one is ImageMagick.
  const im6 = spawnSync("convert", ["-version"], { encoding: "utf8" });
  if (!im6.error && /ImageMagick/.test(im6.stdout)) return { name: "ImageMagick 6", run: (i, o, w) => ["convert", [`${i}[0]`, "-resize", `${w}x>`, "-strip", "-quality", String(quality), "-define", "webp:method=6", o]] };
  if (spawnSync("cwebp", ["-version"], { stdio: "ignore" }).error === undefined) return { name: "cwebp", run: (i, o, w, full) => ["cwebp", ["-quiet", "-q", String(quality), "-m", "6", "-metadata", "none", ...(full ? [] : ["-resize", String(w), "0"]), i, "-o", o]] };
  if (onPath("ffmpeg")) return { name: "FFmpeg", run: (i, o, w) => ["ffmpeg", ["-v", "error", "-y", "-i", i, "-vf", `scale='min(${w},iw)':-2`, "-frames:v", "1", "-c:v", "libwebp", "-quality", String(quality), o]] };
  return null;
}

// ------------------------------------------------------------ files

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith(".")) return [];
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return dir === IMG && SKIP_DIRS.has(e.name) ? [] : walk(full);
    return /\.(png|jpe?g|webp)$/i.test(e.name) ? [full] : [];
  });
}

const urlOf = (file) => `/assets/img/${path.relative(IMG, file).split(path.sep).join("/")}`;

function plan(file) {
  const size = imageSize(file);
  if (!size) return { file, skip: "unknown size" };
  const bytes = fs.statSync(file).size;
  if (bytes < MIN_BYTES) return { file, skip: "small file" };
  const rel = path.relative(IMG, file);
  const base = path.join(OUT, path.dirname(rel), path.basename(rel, path.extname(rel)));
  const isWebp = /\.webp$/i.test(file);
  const widths = WIDTHS.filter((w) => w < size.width);
  if (!isWebp) widths.push(size.width);
  return { file, size, outputs: widths.map((w) => ({ width: w, out: `${base}-${w}.webp`, full: w === size.width })) };
}

// ------------------------------------------------------------ run

const encoder = findEncoder();
if (!encoder && !has("dry-run")) {
  console.error("No image encoder found. Install one of: ImageMagick (magick or convert), libwebp (cwebp) or FFmpeg (ffmpeg), then run this again.");
  process.exit(1);
}

const files = walk(IMG);
const manifest = {};
const old = loadManifest(MANIFEST_FILE);
let made = 0;
let kept = 0;
let before = 0;
let after = 0;

for (const file of files) {
  const p = plan(file);
  if (p.skip) continue;
  const url = urlOf(file);
  const variants = [];
  for (const o of p.outputs) {
    const fresh = fs.existsSync(o.out) && fs.statSync(o.out).mtimeMs >= fs.statSync(file).mtimeMs;
    if (fresh && !has("force")) kept++;
    else if (has("dry-run")) console.log(`  would make ${path.relative(ROOT, o.out)}`);
    else {
      fs.mkdirSync(path.dirname(o.out), { recursive: true });
      const [cmd, argv] = encoder.run(file, o.out, o.width, o.full);
      try {
        execFileSync(cmd, argv, { stdio: ["ignore", "ignore", "pipe"] });
      } catch (err) {
        console.error(`  failed: ${path.relative(ROOT, file)} at ${o.width}px: ${String(err.stderr || err.message).trim()}`);
        continue;
      }
      made++;
    }
    if (!fs.existsSync(o.out)) continue;
    // A variant that isn't smaller than the original is dropped.
    const bytes = fs.statSync(o.out).size;
    if (o.full && bytes >= fs.statSync(file).size) { fs.rmSync(o.out); continue; }
    variants.push({ src: urlOf(o.out), width: o.width });
    if (o.full) { before += fs.statSync(file).size; after += bytes; }
  }
  if (variants.length) manifest[url] = { width: p.size.width, height: p.size.height, variants };
}

// Variants of images that no longer exist.
if (!has("dry-run") && fs.existsSync(OUT)) {
  const wanted = new Set(Object.values(manifest).flatMap((e) => e.variants.map((v) => v.src)));
  for (const f of walk(OUT)) {
    if (!wanted.has(urlOf(f))) fs.rmSync(f);
  }
}

if (!has("dry-run")) {
  const sorted = Object.fromEntries(Object.keys(manifest).sort().map((k) => [k, manifest[k]]));
  fs.writeFileSync(MANIFEST_FILE, `${JSON.stringify(sorted, null, 2)}\n`);
}
const mb = (n) => `${(n / 1048576).toFixed(1)} MB`;
const dropped = Object.keys(old).filter((k) => !manifest[k]).length;
console.log(
  `${has("dry-run") ? "Dry run" : `Images (${encoder?.name}, quality ${quality})`}: ${Object.keys(manifest).length} images with variants; made ${made}, kept ${kept}` +
    (dropped ? `, dropped ${dropped} stale` : "") +
    (after ? `. Full-size WebP copies: ${mb(after)} for ${mb(before)} of originals.` : "."),
);
