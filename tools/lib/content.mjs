// The content/ folder: the site's CMS, as files.
//
//   content/
//     site.json                    site-wide settings (any top-level .json is loaded by name)
//     <collection>/                one folder per CMS collection
//       <slug>/index.json          an item: its fields, plus
//       <slug>/<field>.md          one Markdown file per rich text field
//       <slug>/<image>             the item's own images (see "Item images" below);
//       <slug>/images/…            items with many keep them in images/
//       <slug>.json                an item with only structured fields and no
//                                  images may also be a single file (workplaces)
//
// An item's slug is its file or folder name, minus an optional date prefix:
// "20261212_building-this-portfolio" has the slug "building-this-portfolio"
// and keeps "20261212" as `filedAs` (posts require it; see DATED below).
// In an item's JSON, a string
// value that names a .md file ("problem": "problem.md") is replaced at build
// time by that file, rendered to HTML. The path is relative to the JSON file.
//
// Item images: an image that belongs to one item lives with it, not in
// src/assets/. A string value that is a relative path to an image
// ("src": "images/hero-1.png", "icon": "icon.svg") is replaced by the
// image's public URL, and so is a relative src/href in a Markdown file
// (![alt](images/diagram.png)). Paths are relative to the file that holds
// them, so editors and GitHub preview them. A path that names a missing image
// fails the build, and so does an image loose in a collection folder. Every
// image file in an item's folder is published under
// /assets/img/<collection>/<slug>/, without a leading images/:
//
//   content/projects/daysheet-app/images/hero-1.png  -> /assets/img/projects/daysheet-app/hero-1.png
//   content/posts/20261212_x/images/hero.png         -> /assets/img/posts/x/hero.png
//   content/references/steve-wooten/photo.jpg        -> /assets/img/references/steve-wooten/photo.jpg
//   content/topics/ux/icon.svg                       -> /assets/img/topics/ux/icon.svg
//
// The build copies them there (src/lib/media.mjs maps each URL back to its
// file), and tools/images.mjs makes their WebP variants like any other image.

import fs from "node:fs";
import path from "node:path";
import { markdown } from "./markdown.mjs";
import { htmlToMarkdown } from "./html-to-markdown.mjs";
import { normalizeEmbeds } from "./embeds.mjs";
import { media } from "../../src/lib/media.mjs";

const MD_REF = /^[\w./-]+\.md$/;

// The optional folder for an item's images (left out of their URLs), and what counts as an image.
export const IMAGES_DIR = "images";
const IMAGE_EXT = /\.(png|jpe?g|gif|webp|avif|svg)$/i;
// A relative path (no scheme, not root-relative, no query) ending in an image extension.
const IMAGE_REF = /^(?![a-z][\w+.-]*:|\/|#)[^\s?#"]+\.(png|jpe?g|gif|webp|avif|svg)$/i;

// yyyymmdd_ prefix that makes a folder listing sort by date.
const DATE_PREFIX = /^(\d{8})_(.+)$/;

// Collections whose items must be named yyyymmdd_<slug>, with the prefix
// matching the item's `date` field.
const DATED = new Set(["posts"]);

// Collections whose items are always folders (<slug>/index.json), even with
// no rich text, so each item's JSON and its image sit together.
export const FOLDERS = new Set(["projects", "posts", "topics", "references"]);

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

/**
 * Replace "*.md" string values with rendered Markdown, and relative image
 * paths (in values and in that Markdown) with public URLs, anywhere in the value.
 * `urlOf(absFile)` returns an item image's URL, or undefined.
 */
function resolveRefs(value, dir, file, urlOf) {
  if (typeof value === "string") {
    if (MD_REF.test(value)) {
      const mdFile = path.join(dir, value);
      if (!fs.existsSync(mdFile)) throw new Error(`${file}: "${value}" not found (looked for ${mdFile})`);
      const html = normalizeEmbeds(markdown(fs.readFileSync(mdFile, "utf8")));
      return imageUrlsIn(html, path.dirname(mdFile), mdFile, urlOf);
    }
    if (IMAGE_REF.test(value)) {
      const url = urlOf(path.join(dir, value));
      if (!url) throw new Error(`${file}: image "${value}" not found (looked for ${path.join(dir, value)}; an item's images go in its folder)`);
      return url;
    }
    return value;
  }
  if (Array.isArray(value)) return value.map((v) => resolveRefs(v, dir, file, urlOf));
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = resolveRefs(v, dir, file, urlOf);
    return out;
  }
  return value;
}

/** Relative src/href/… attribute values in rendered Markdown that name an item image -> its URL. */
function imageUrlsIn(html, dir, file, urlOf) {
  return html.replace(/(\s[\w:-]+\s*=\s*)(["'])([^"']*)\2/g, (all, attr, q, value) => {
    let rel;
    try {
      rel = decodeURI(value.replace(/&amp;/g, "&"));
    } catch {
      return all;
    }
    if (!IMAGE_REF.test(rel)) return all;
    const url = urlOf(path.join(dir, rel));
    if (!url) throw new Error(`${file}: image "${value}" not found (looked for ${path.join(dir, rel)})`);
    return `${attr}${q}${url}${q}`;
  });
}

/** Every file under dir, as paths relative to it (forward slashes). */
function walkFiles(dir, base = dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith(".")) return [];
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walkFiles(full, base) : [path.relative(base, full).split(path.sep).join("/")];
  });
}

/**
 * Register an item's images in src/lib/media.mjs `media` (URL -> file) and
 * `byFile` (file -> URL): every image file anywhere in a folder item.
 * A single-file item has none.
 */
function registerImages(collection, colDir, it, slug, byFile) {
  const add = (file, url) => {
    if (media.has(url) && media.get(url) !== file) throw new Error(`${file} and ${media.get(url)} would both be published at ${url}`);
    media.set(url, file);
    byFile.set(file, url);
  };
  if (!it.isDirectory()) return;
  const dir = path.join(colDir, it.name);
  for (const rel of walkFiles(dir).filter((f) => IMAGE_EXT.test(f))) {
    const at = rel.startsWith(`${IMAGES_DIR}/`) ? rel.slice(IMAGES_DIR.length + 1) : rel;
    add(path.join(dir, rel), `/assets/img/${collection}/${slug}/${at}`);
  }
}

function loadItem(file, name, collection, urlOf) {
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
  return { slug, ...(m && { filedAs: m[1] }), ...resolveRefs(data, path.dirname(file), file, urlOf) };
}

/**
 * Load every collection and data file under `dir`.
 * Returns { site, ...data files, ...collections }, each collection sorted by
 * `sort` then title. Hyphenated names are also available camelCased:
 * db["case-notes"] === db.caseNotes.
 */
export function loadContent(dir) {
  dir = path.resolve(dir);
  const db = {};
  media.clear();
  const byFile = new Map();
  const urlOf = (file) => byFile.get(path.resolve(file));
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isFile() && entry.name.endsWith(".json")) {
      const name = entry.name.slice(0, -5);
      db[name] = db[camel(name)] = resolveRefs(readJSON(full), dir, full, urlOf);
    } else if (entry.isDirectory() && !entry.name.startsWith(".") && !entry.name.startsWith("_")) {
      const items = [];
      const entries = fs.readdirSync(full, { withFileTypes: true }).filter((it) => !it.name.startsWith(".") && !it.name.startsWith("_"));
      const isItem = (it) => (it.isFile() && it.name.endsWith(".json")) || (it.isDirectory() && fs.existsSync(path.join(full, it.name, "index.json")));
      const slugOf = (it) => {
        const name = it.isFile() ? it.name.slice(0, -".json".length) : it.name;
        return name.match(DATE_PREFIX)?.[2] ?? name;
      };
      // Images first, so an item can name another item's image.
      for (const it of entries.filter(isItem)) registerImages(entry.name, full, it, slugOf(it), byFile);
      for (const it of entries.filter(isItem)) {
        if (it.isFile() && FOLDERS.has(entry.name)) {
          const name = it.name.slice(0, -".json".length);
          throw new Error(`${path.join(full, it.name)}: ${entry.name} items are folders. Move it to content/${entry.name}/${name}/index.json.`);
        }
        if (it.isFile()) items.push(loadItem(path.join(full, it.name), it.name.slice(0, -5), entry.name, urlOf));
        else items.push(loadItem(path.join(full, it.name, "index.json"), it.name, entry.name, urlOf));
      }
      // An image loose in the collection folder belongs to no item.
      for (const it of entries) {
        if (it.isFile() && IMAGE_EXT.test(it.name)) {
          throw new Error(`${path.join(full, it.name)}: images belong to an item. Move it into that item's folder (content/${entry.name}/<slug>/).`);
        }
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
 * an item without rich text is a single <slug>.json, unless its collection
 * is in FOLDERS. `nameFor(keys)` may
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

  if (md.size || FOLDERS.has(collection) || fs.existsSync(path.join(folder, "index.json"))) {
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
