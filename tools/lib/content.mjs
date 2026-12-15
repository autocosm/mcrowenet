// The content/ folder: the site's CMS, as files.
//
//   content/
//     site.json                    site-wide settings (any top-level .json is loaded by name)
//     <collection>/                one folder per CMS collection
//       <slug>.json                an item with only structured fields
//       <slug>/index.json          an item with rich text: its fields, plus
//       <slug>/<field>.md          one Markdown file per rich text field
//
// An item's slug is its file or folder name, minus an optional date prefix:
// "20261212_building-this-portfolio" has the slug "building-this-portfolio"
// and keeps "20261212" as `filedAs` (posts require it; see DATED below).
// In an item's JSON, a string
// value that names a .md file ("problem": "problem.md") is replaced at build
// time by that file, rendered to HTML. The path is relative to the JSON file.

import fs from "node:fs";
import path from "node:path";
import { markdown } from "./markdown.mjs";
import { htmlToMarkdown } from "./html-to-markdown.mjs";
import { normalizeEmbeds } from "./embeds.mjs";

const MD_REF = /^[\w./-]+\.md$/;

// yyyymmdd_ prefix that makes a folder listing sort by date.
const DATE_PREFIX = /^(\d{8})_(.+)$/;

// Collections whose items must be named yyyymmdd_<slug>, with the prefix
// matching the item's `date` field.
const DATED = new Set(["posts"]);

const camel = (name) => name.replace(/-(\w)/g, (_, c) => c.toUpperCase());

export const bySort = (a, b) =>
  (a.sort ?? 999) - (b.sort ?? 999) || String(a.title ?? a.name ?? a.slug).localeCompare(String(b.title ?? b.name ?? b.slug));

function readJSON(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    throw new Error(`${file}: ${err.message}`);
  }
}

/** Replace "*.md" string values with rendered Markdown, anywhere in the value. */
function resolveMarkdown(value, dir, file) {
  if (typeof value === "string") {
    if (!MD_REF.test(value)) return value;
    const mdFile = path.join(dir, value);
    if (!fs.existsSync(mdFile)) throw new Error(`${file}: "${value}" not found (looked for ${mdFile})`);
    return normalizeEmbeds(markdown(fs.readFileSync(mdFile, "utf8")));
  }
  if (Array.isArray(value)) return value.map((v) => resolveMarkdown(v, dir, file));
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = resolveMarkdown(v, dir, file);
    return out;
  }
  return value;
}

function loadItem(file, name, collection) {
  const data = readJSON(file);
  const m = name.match(DATE_PREFIX);
  const slug = m ? m[2] : name;
  if (DATED.has(collection)) {
    const want = String(data.date || "").replace(/-/g, "");
    if (!m) throw new Error(`${file}: ${collection} are named yyyymmdd_<slug> so the folder sorts by date. Rename "${name}" to "${want || "yyyymmdd"}_${name}".`);
    if (want && m[1] !== want) throw new Error(`${file}: the name starts ${m[1]} but "date" is ${data.date}. Make them match.`);
  }
  if (data.slug && data.slug !== slug) {
    throw new Error(`${file}: "slug" is "${data.slug}" but the file is named for "${slug}". The name sets the slug; remove "slug" or rename.`);
  }
  return { slug, ...(m && { filedAs: m[1] }), ...resolveMarkdown(data, path.dirname(file), file) };
}

/**
 * Load every collection and data file under `dir`.
 * Returns { site, ...data files, ...collections }, each collection sorted by
 * `sort` then title. Hyphenated names are also available camelCased:
 * db["case-notes"] === db.caseNotes.
 */
export function loadContent(dir) {
  const db = {};
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isFile() && entry.name.endsWith(".json")) {
      const name = entry.name.slice(0, -5);
      db[name] = db[camel(name)] = resolveMarkdown(readJSON(full), dir, full);
    } else if (entry.isDirectory() && !entry.name.startsWith(".") && !entry.name.startsWith("_")) {
      const items = [];
      for (const it of fs.readdirSync(full, { withFileTypes: true })) {
        if (it.name.startsWith(".") || it.name.startsWith("_")) continue;
        if (it.isFile() && it.name.endsWith(".json")) items.push(loadItem(path.join(full, it.name), it.name.slice(0, -5), entry.name));
        else if (it.isDirectory() && fs.existsSync(path.join(full, it.name, "index.json"))) items.push(loadItem(path.join(full, it.name, "index.json"), it.name, entry.name));
      }
      const seen = new Set();
      for (const item of items) {
        if (seen.has(item.slug)) throw new Error(`${full}: two items are named "${item.slug}" (a .json file and a folder?)`);
        seen.add(item.slug);
      }
      db[entry.name] = db[camel(entry.name)] = items.sort(bySort);
    }
  }
  return db;
}

// ---------------------------------------------------------------- writing (importer)

const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

function getPath(obj, keys) {
  return keys.reduce((o, k) => (o == null ? undefined : o[k]), obj);
}
function setPath(obj, keys, value) {
  const last = keys.at(-1);
  const parent = keys.slice(0, -1).reduce((o, k) => o[k], obj);
  parent[last] = value;
}

/** Expand "sections.*" and "sections.gallery.*.content" against an item into concrete key paths. */
function expand(item, pattern) {
  let paths = [[]];
  for (const part of pattern.split(".")) {
    const next = [];
    for (const p of paths) {
      if (part === "*") {
        const v = getPath(item, p);
        if (v && typeof v === "object") for (const k of Object.keys(v)) next.push([...p, Array.isArray(v) ? Number(k) : k]);
      } else {
        next.push([...p, part]);
      }
    }
    paths = next;
  }
  return paths.filter((p) => typeof getPath(item, p) === "string");
}

/**
 * Default file name for a rich text field: sections.problem -> problem.md,
 * gallery.0.content -> gallery-1.md, and for a list item that has a slug,
 * positions.0.inDepth -> <slug>-in-depth.md.
 */
function mdName(keys, data) {
  const named = keys.filter((k) => typeof k === "string");
  const at = keys.findIndex((k) => typeof k === "number");
  if (at !== -1) {
    const slug = getPath(data, keys.slice(0, at + 1))?.slug;
    if (typeof slug === "string" && slug) return `${slug}-${kebab(named.at(-1))}.md`;
    return `${kebab(String(keys[at - 1]))}-${keys[at] + 1}.md`;
  }
  return `${kebab(named.at(-1))}.md`;
}

/**
 * Write one item into content/<collection>/. Fields matching `richText`
 * patterns (HTML strings) become Markdown files next to an index.json;
 * an item without rich text is a single <slug>.json. `nameFor(keys)` may
 * return a file name for a field (else mdName decides). Returns the files written.
 */
export function writeItem(dir, collection, item, richText = [], nameFor = () => null) {
  const { slug, ...data } = structuredClone(item);
  const colDir = path.join(dir, collection);
  const folder = path.join(colDir, slug);
  const md = new Map();

  for (const pattern of richText) {
    for (const keys of expand(data, pattern)) {
      const html = getPath(data, keys);
      const name = nameFor(keys) || mdName(keys, data);
      md.set(name, htmlToMarkdown(html));
      setPath(data, keys, name);
    }
  }

  fs.mkdirSync(colDir, { recursive: true });
  const json = `${JSON.stringify(data, null, 2)}\n`;
  const written = [];

  if (md.size || fs.existsSync(path.join(folder, "index.json"))) {
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(path.join(folder, "index.json"), json);
    written.push(path.join(folder, "index.json"));
    for (const [name, text] of md) {
      fs.writeFileSync(path.join(folder, name), text);
      written.push(path.join(folder, name));
    }
    fs.rmSync(path.join(colDir, `${slug}.json`), { force: true });
  } else {
    fs.writeFileSync(path.join(colDir, `${slug}.json`), json);
    written.push(path.join(colDir, `${slug}.json`));
  }
  return written;
}
