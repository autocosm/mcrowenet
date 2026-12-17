#!/usr/bin/env node
// Start a Writing post: content/posts/yyyymmdd_<slug>/ with index.json and body.md.
//
//   npm run new:post -- "Tokens before components"
//   npm run new:post -- "Tokens before components" --date 2026-12-20 --slug tokens-first
//   npm run new:post -- "Tokens before components" --hue 160
//
// The yyyymmdd_ prefix keeps the folder listing in date order. The build
// strips it from the slug (the URL is /writing/<slug>/) and fails if it
// doesn't match the post's `date`. The post starts as a draft (noindex).
//
// Every post stores an OKLCH `hue` (its accent). Without --hue the tool picks
// the default: the hue of the latest post dated on or before this one, plus
// the golden angle (137.5°), so neighbouring posts never look alike.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { nextHue } from "../src/lib/cms.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args.splice(i, 2)[1] : undefined;
};

const date = opt("date") || new Date().toISOString().slice(0, 10);
const slugArg = opt("slug");
const hueArg = opt("hue");
const title = args.join(" ").trim();

const hueOk = hueArg === undefined || (/^\d+(\.\d+)?$/.test(hueArg) && Number(hueArg) < 360);
if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !hueOk) {
  console.error('Usage: npm run new:post -- "Post title" [--date yyyy-mm-dd] [--slug my-post] [--hue 0-359]');
  process.exit(1);
}

const slug = (slugArg || title)
  .toLowerCase()
  .normalize("NFKD")
  .replace(/[̀-ͯ]/g, "")
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");

const postsDir = path.join(ROOT, "content/posts");
const taken = fs.existsSync(postsDir) && fs.readdirSync(postsDir).find((n) => n.replace(/^\d{8}_/, "") === slug);
if (taken) {
  console.error(`A post with the slug "${slug}" already exists: content/posts/${taken}/`);
  process.exit(1);
}

// Default hue: the previous post (by date) + the golden angle.
const prevHue = () => {
  const before = (fs.existsSync(postsDir) ? fs.readdirSync(postsDir) : [])
    .filter((n) => /^\d{8}_/.test(n) && n.slice(0, 8) <= date.replace(/-/g, ""))
    .sort()
    .map((n) => JSON.parse(fs.readFileSync(path.join(postsDir, n, "index.json"), "utf8")).hue)
    .filter(Number.isFinite);
  return before.at(-1);
};
const hue = hueArg !== undefined ? Number(hueArg) : nextHue(prevHue());

const dir = path.join(postsDir, `${date.replace(/-/g, "")}_${slug}`);
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(
  path.join(dir, "index.json"),
  `${JSON.stringify({ title, summary: "", date, hue, status: "draft", topics: [], body: "body.md" }, null, 2)}\n`,
);
fs.writeFileSync(path.join(dir, "body.md"), "Opening paragraph.\n\n## First heading\n\nBody text.\n");
console.log(`Created ${path.relative(ROOT, dir)}/ (draft, hue ${hue}). URL: /writing/${slug}/`);
console.log(`Its images go in ${path.relative(ROOT, dir)}/images/; refer to them as images/<file> ("image" field, ![alt](images/<file> "Caption") in body.md).`);
