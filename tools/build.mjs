#!/usr/bin/env node
// Build the static site into dist/. No dependencies: Node 20+ only.
//
//   node tools/build.mjs                    site served from /
//   node tools/build.mjs --base /mcrowenet  site served from a sub-path (GitHub Pages project site)
//   node tools/build.mjs --out public_html  another output folder
//
// What it does, in order:
//
//   1. Loads content/ (JSON items, Markdown rich text) into `db`.
//   2. Copies src/assets/ to dist/assets/, bundling each stylesheet's local
//      @imports into one file, so the browser makes one request for CSS.
//   3. Builds every page in src/pages/ (HTML with front matter; other files
//      there are copied as they are) and one page per
//      item for each collection template in src/templates/collections/.
//   4. Replaces component tags (<site-header></site-header>…) with their HTML
//      from src/templates/components/, and {{ site.x }} with values.
//   5. Wraps each page in src/templates/layout.mjs and writes it out, plus
//      sitemap.xml. With --base, root-relative URLs get the prefix.
//
// Every page is complete HTML: nothing is rendered in the browser.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { performance } from "node:perf_hooks";
import { loadContent } from "./lib/content.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const DIR = {
  content: path.join(ROOT, "content"),
  pages: path.join(ROOT, "src/pages"),
  assets: path.join(ROOT, "src/assets"),
  templates: path.join(ROOT, "src/templates"),
};

// ---------------------------------------------------------------- helpers

/** Every file under dir, as paths relative to it (forward slashes). */
function walk(dir, base = dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith(".")) return [];
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full, base) : [path.relative(base, full).split(path.sep).join("/")];
  });
}

function write(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
}

const importFresh = (file) => import(pathToFileURL(file).href);

/** Front matter: `key: value` lines between --- fences at the top. # starts a comment. */
function frontMatter(src, file) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { data: {}, body: src };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const kv = line.match(/^([\w-]+):\s*(.*)$/);
    if (!kv) throw new Error(`${file}: front matter line isn't "key: value": ${line}`);
    const v = kv[2].trim();
    data[kv[1]] = v === "true" ? true : v === "false" ? false : v;
  }
  return { data, body: src.slice(m[0].length) };
}

const listOf = (v) => (Array.isArray(v) ? v : String(v || "").split(/[\s,]+/).filter(Boolean));

// ---------------------------------------------------------------- CSS

/** Inline local @imports, recursively, fixing relative url()s along the way. */
function bundleCss(file, outFile, seen = new Set()) {
  if (seen.has(file)) return "";
  seen.add(file);
  const css = fs.readFileSync(file, "utf8");
  const rebased = css.replace(/url\(\s*(["']?)(?!data:|https?:|\/|#)([^"')]+)\1\s*\)/g, (all, q, rel) => {
    const abs = path.resolve(path.dirname(file), rel);
    const fromOut = path.relative(path.dirname(outFile), abs).split(path.sep).join("/");
    return `url(${q}${fromOut}${q})`;
  });
  return rebased.replace(/@import\s+(?:url\(\s*)?(["'])([^"']+)\1\s*\)?\s*;/g, (all, q, href) => {
    if (/^(https?:)?\/\//.test(href)) return all;
    const target = path.resolve(path.dirname(file), href);
    if (!fs.existsSync(target)) throw new Error(`${file}: @import "${href}" not found`);
    return `/* ${path.relative(DIR.assets, target).split(path.sep).join("/")} */\n${bundleCss(target, outFile, seen)}`;
  });
}

function copyAssets(out) {
  const files = walk(DIR.assets);
  const css = files.filter((f) => f.endsWith(".css"));
  // Stylesheets pulled in by another stylesheet's @import are bundled into it.
  const imported = new Set();
  for (const f of css) {
    const src = fs.readFileSync(path.join(DIR.assets, f), "utf8");
    for (const m of src.matchAll(/@import\s+(?:url\(\s*)?["']([^"']+)["']/g)) {
      imported.add(path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1])));
    }
  }
  let count = 0;
  for (const f of files) {
    if (f.endsWith("README.md") || imported.has(f)) continue;
    const from = path.join(DIR.assets, f);
    const to = path.join(out, "assets", f);
    if (f.endsWith(".css")) write(to, bundleCss(from, to));
    else {
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(from, to);
    }
    count++;
  }
  return count;
}

// ---------------------------------------------------------------- components

async function loadComponents() {
  const dir = path.join(DIR.templates, "components");
  const components = new Map();
  for (const f of walk(dir).filter((f) => f.endsWith(".mjs") && !f.includes("/"))) {
    const name = f.slice(0, -4);
    if (!name.includes("-")) throw new Error(`components/${f}: component names need a hyphen, like custom elements`);
    components.set(name, (await importFresh(path.join(dir, f))).default);
  }
  return components;
}

const attrsOf = (s = "") => {
  const out = {};
  for (const m of s.matchAll(/([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) {
    out[m[1]] = m[2] ?? m[3] ?? m[4] ?? "";
  }
  return out;
};

/** Replace <name ...></name> and <name ... /> with each component's output. */
function expandComponents(htmlText, components, ctx, where) {
  if (!components.size) return htmlText;
  const names = [...components.keys()].map((n) => n.replace(/[-]/g, "\\-")).join("|");
  const re = new RegExp(`<(${names})(\\s[^>]*?)?(?:\\/>|>([\\s\\S]*?)<\\/\\1\\s*>)`, "g");
  let out = htmlText;
  for (let depth = 0; depth < 10; depth++) {
    let changed = false;
    out = out.replace(re, (all, name, attrs, children) => {
      changed = true;
      try {
        const result = components.get(name)({ ...attrsOf(attrs), children: children ?? "" }, ctx);
        return result == null || result === false ? "" : (Array.isArray(result) ? result.join("") : String(result)).trim();
      } catch (err) {
        throw new Error(`${where}: <${name}>: ${err.message}`);
      }
    });
    if (!changed) return out;
  }
  throw new Error(`${where}: components nest more than 10 deep (one may include itself)`);
}

// {{ site.linkedin }}, {{ page.title }}: escaped values from the build context.
const escape = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
function interpolate(text, ctx, where) {
  return text.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (all, expr) => {
    const value = expr.split(".").reduce((o, k) => (o == null ? undefined : o[k]), ctx);
    if (value == null) throw new Error(`${where}: {{ ${expr} }} has no value`);
    return escape(value);
  });
}

// ---------------------------------------------------------------- URLs

/** Prefix root-relative URLs (href="/x", src="/x", url(/x)) with the base path. */
function withBase(text, base) {
  if (!base) return text;
  return text
    .replace(/(\s(?:href|src|action|poster|data-src)\s*=\s*)(["'])\/(?!\/)/gi, `$1$2${base}/`)
    .replace(/(\ssrcset\s*=\s*)(["'])([^"']*)\2/gi, (all, attr, q, list) => `${attr}${q}${list.replace(/(^|,\s*)\/(?!\/)/g, `$1${base}/`)}${q}`)
    .replace(/url\(\s*(["']?)\/(?!\/)/gi, `url($1${base}/`);
}

const outputFile = (urlPath) => (urlPath.endsWith("/") ? `${urlPath}index.html` : urlPath).replace(/^\//, "");

function pagePath(rel) {
  if (rel === "index.html") return "/";
  if (rel.endsWith("/index.html")) return `/${rel.slice(0, -"index.html".length)}`;
  return `/${rel}`;
}

/** Warn about links to pages or files that the build didn't produce. */
function checkLinks(out, pages, base) {
  const problems = [];
  for (const page of pages) {
    const file = path.join(out, outputFile(page.path));
    const text = fs.readFileSync(file, "utf8");
    for (const m of text.matchAll(/\s(?:href|src)="([^"#?]*)/g)) {
      let url = m[1];
      if (!url.startsWith("/") || url.startsWith("//")) continue;
      if (base) {
        if (!url.startsWith(`${base}/`)) continue;
        url = url.slice(base.length);
      }
      const target = path.join(out, decodeURIComponent(url));
      const ok = fs.existsSync(target) && (fs.statSync(target).isFile() || fs.existsSync(path.join(target, "index.html")));
      if (!ok) problems.push(`${page.path} links to ${m[1]}, which isn't in the build`);
    }
  }
  return [...new Set(problems)];
}

// ---------------------------------------------------------------- build

export async function build({ base = "", out = path.join(ROOT, "dist") } = {}) {
  const t0 = performance.now();
  base = base.replace(/\/+$/, "");
  if (base && !base.startsWith("/")) base = `/${base}`;

  const db = loadContent(DIR.content);
  const site = db.site;
  if (!site) throw new Error("content/site.json is missing");

  fs.rmSync(out, { recursive: true, force: true });
  const assetCount = copyAssets(out);

  const components = await loadComponents();
  const layout = (await importFresh(path.join(DIR.templates, "layout.mjs"))).default;
  const pages = [];

  // Hand-written pages. Other files there (robots.txt, CNAME…) are copied as they are.
  for (const rel of walk(DIR.pages).filter((f) => !f.endsWith(".html"))) {
    fs.mkdirSync(path.dirname(path.join(out, rel)), { recursive: true });
    fs.copyFileSync(path.join(DIR.pages, rel), path.join(out, rel));
  }
  for (const rel of walk(DIR.pages).filter((f) => f.endsWith(".html"))) {
    const file = path.join(DIR.pages, rel);
    const { data, body } = frontMatter(fs.readFileSync(file, "utf8"), `src/pages/${rel}`);
    if (!data.title) throw new Error(`src/pages/${rel}: front matter needs a title`);
    const page = { ...data, scripts: listOf(data.scripts), path: data.path || pagePath(rel), source: `src/pages/${rel}` };
    page.body = interpolate(body, { site, page, db }, page.source);
    pages.push(page);
  }

  // Collection pages: one per included item.
  const colDir = path.join(DIR.templates, "collections");
  for (const f of walk(colDir).filter((f) => f.endsWith(".mjs") && !f.includes("/"))) {
    const tpl = await importFresh(path.join(colDir, f));
    const items = db[tpl.collection];
    if (!items) throw new Error(`templates/collections/${f}: no collection "${tpl.collection}" in content/`);
    for (const item of items.filter(tpl.include || (() => true))) {
      const source = `content/${tpl.collection}/${item.slug}`;
      try {
        const result = tpl.default(item, { site, db });
        pages.push({ ...result, scripts: listOf(result.scripts), body: String(result.body), path: tpl.path(item), source });
      } catch (err) {
        throw new Error(`templates/collections/${f} with ${source}: ${err.message}`);
      }
    }
  }

  // Two pages can't share an address.
  const byPath = new Map();
  for (const page of pages) {
    if (byPath.has(page.path)) throw new Error(`${page.source} and ${byPath.get(page.path).source} both build ${page.path}`);
    byPath.set(page.path, page);
  }

  for (const page of pages) {
    const ctx = { site, db, page };
    const body = expandComponents(page.body, components, ctx, page.source);
    const doc = String(layout({ ...page, body }, ctx));
    write(path.join(out, outputFile(page.path)), withBase(doc, base));
  }
  if (base) {
    for (const f of walk(path.join(out, "assets")).filter((f) => f.endsWith(".css"))) {
      const file = path.join(out, "assets", f);
      fs.writeFileSync(file, withBase(fs.readFileSync(file, "utf8"), base));
    }
  }

  // sitemap.xml lists the canonical addresses (site.json url), not the preview host.
  const listed = pages.filter((p) => !p.noindex).map((p) => p.path).sort();
  write(
    path.join(out, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed
      .map((p) => `  <url><loc>${escape(site.url + p)}</loc></url>`)
      .join("\n")}\n</urlset>\n`,
  );

  write(path.join(out, "llms.txt"), llmsTxt(site, pages));

  const warnings = checkLinks(out, pages, base);
  return { pages: pages.length, assets: assetCount, warnings, ms: Math.round(performance.now() - t0), out, base };
}

// ---------------------------------------------------------------- llms.txt

/**
 * llms.txt (llmstxt.org): a plain Markdown summary of the site for AI tools
 * that read it. Search engines don't need it; it's cheap and can't hurt.
 * Built from the same titles and descriptions as the <head>, so it never drifts.
 */
function llmsTxt(site, pages) {
  const p = site.person || {};
  const listed = pages.filter((pg) => !pg.noindex);
  const line = (pg) => `- [${pg.ogTitle || pg.title}](${site.url}${pg.path}): ${pg.description || site.description}`;
  const cases = listed.filter((pg) => pg.path.startsWith("/project/"));
  const other = listed.filter((pg) => pg.path !== "/" && !pg.path.startsWith("/project/"));
  return [
    `# ${p.name || site.title}`,
    "",
    `> ${site.description}`,
    "",
    [p.jobTitle, p.locality && `${p.locality}, ${p.region}`, p.knowsAbout && `Focus: ${p.knowsAbout.slice(0, 4).join(", ")}`]
      .filter(Boolean)
      .join(". ") + ".",
    "",
    "## Case studies",
    "",
    ...cases.map(line),
    "",
    "## About and contact",
    "",
    `- [Portfolio home](${site.url}/): who I am, selected work, approach and contact`,
    site.resumeUrl && `- [Résumé (PDF)](${site.url}${site.resumeUrl})`,
    ...(p.sameAs || []).map((u) => `- [${new URL(u).hostname.replace(/^www\./, "")}](${u})`),
    "",
    ...(other.length ? ["## Optional", "", ...other.map(line), ""] : []),
  ]
    .filter((l) => l !== false && l !== undefined)
    .join("\n");
}

// ---------------------------------------------------------------- CLI

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (name) => {
    const i = args.indexOf(`--${name}`);
    if (i >= 0) return args[i + 1];
    const eq = args.find((a) => a.startsWith(`--${name}=`));
    return eq ? eq.slice(name.length + 3) : undefined;
  };
  const base = opt("base") ?? process.env.BASE_PATH ?? "";
  const out = opt("out") ? path.resolve(opt("out")) : path.join(ROOT, "dist");
  try {
    const r = await build({ base, out });
    for (const w of r.warnings) console.warn(`  warning: ${w}`);
    console.log(`Built ${r.pages} pages and ${r.assets} assets into ${path.relative(process.cwd(), r.out) || "."}/${r.base ? ` for ${r.base}/` : ""} in ${r.ms} ms`);
  } catch (err) {
    console.error(`Build failed: ${err.message}`);
    process.exit(1);
  }
}
