#!/usr/bin/env node
// Build the static site into dist/. No dependencies: Node 20+ only.
//
//   node tools/build.mjs                    site served from /
//   node tools/build.mjs --base /mcrowenet  site served from a sub-path (GitHub Pages project site)
//   node tools/build.mjs --out public_html  another output folder
//   node tools/build.mjs --site-url https://autocosm.github.io/mcrowenet
//                                           absolute URL of the host serving this
//                                           build, for link previews (og:image, og:url);
//                                           canonical links stay on site.json `url`
//
// What it does, in order:
//
//   1. Loads content/ (JSON items, Markdown rich text) into `db`, and the
//      components in src/ui/ (tools/lib/ui.mjs checks their contracts).
//   2. Copies src/assets/ (images, fonts, documents) to dist/assets/, and each
//      content item's own images (content/<collection>/<item>/images/…) to
//      the URL tools/lib/content.mjs gave them (/assets/img/<collection>/<slug>/…). Bundles
//      every stylesheet in src/ui/ into dist/assets/css/main.css in Atomic
//      Design order (tokens, base, atoms, molecules, organisms, templates),
//      so the browser makes one request for CSS, and copies the components'
//      browser modules to dist/assets/ui/.
//   3. Builds every page in src/pages/ (HTML with front matter; other files
//      there are copied as they are) and one page per item for each
//      collection template (a src/ui/templates/<name>/<name>.mjs that
//      exports `collection`).
//   4. Replaces component tags (<site-header></site-header>…) with the
//      component's HTML, and {{ site.x }} with values.
//   5. Wraps each page in src/ui/templates/layout/layout.mjs, gives images
//      listed in src/assets/img/images.json a srcset of their WebP variants
//      (made beforehand by tools/images.mjs, not by the build), and writes it
//      out, plus sitemap.xml and llms.txt. With --base, root-relative URLs
//      get the prefix.
//
// Every page is complete HTML: nothing is rendered in the browser.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { performance } from "node:perf_hooks";
import { loadContent } from "./lib/content.mjs";
import { loadUi } from "./lib/ui.mjs";
import { MANIFEST, loadManifest, responsiveImages } from "./lib/images.mjs";
import { specimens } from "./lib/specimens.mjs";
import { indent } from "../src/lib/html.mjs";
import { media } from "../src/lib/media.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const DIR = {
  content: path.join(ROOT, "content"),
  pages: path.join(ROOT, "src/pages"),
  assets: path.join(ROOT, "src/assets"),
  ui: path.join(ROOT, "src/ui"),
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

// ---------------------------------------------------------------- assets

/** Copy src/assets/ (images, fonts, documents) as they are. */
function copyAssets(out) {
  let count = 0;
  for (const f of walk(DIR.assets)) {
    if (f.endsWith("README.md") || f === `img/${MANIFEST}`) continue;
    const to = path.join(out, "assets", f);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(path.join(DIR.assets, f), to);
    count++;
  }
  return count;
}

/** Copy content item images (registered by loadContent) to their public URLs. */
function copyMedia(out) {
  for (const [url, file] of media) {
    const to = path.join(out, url);
    if (fs.existsSync(to)) throw new Error(`${path.relative(ROOT, file)} and src${url} are both published at ${url}. Keep one.`);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(file, to);
  }
  return media.size;
}

/** One stylesheet from every component, in cascade order, and the browser modules. */
function writeUi(out, ui) {
  const css = ui
    .cssFiles()
    .map((file) => `/* ${path.relative(DIR.ui, file).split(path.sep).join("/")} */\n${fs.readFileSync(file, "utf8").trim()}\n`)
    .join("\n");
  write(path.join(out, "assets/css/main.css"), css);
  const js = ui.jsFiles();
  for (const file of js) {
    const to = path.join(out, "assets/ui", path.relative(DIR.ui, file));
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(file, to);
  }
  return 1 + js.length;
}

// ---------------------------------------------------------------- components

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
  // A tag alone on its line takes that line's indent (every line of its HTML
  // lines up under it), and a tag that renders nothing leaves no blank line.
  const re = new RegExp(`([ \\t]*)<(${names})(\\s[^>]*?)?(?:\\/>|>([\\s\\S]*?)<\\/\\2\\s*>)([ \\t]*\\r?\\n)?`, "g");
  let out = htmlText;
  for (let depth = 0; depth < 10; depth++) {
    let changed = false;
    out = out.replace(re, (all, pad, name, attrs, children, eol, offset, text) => {
      changed = true;
      try {
        const result = components.get(name)({ ...attrsOf(attrs), children: children ?? "" }, ctx);
        const html = result == null || result === false ? "" : (Array.isArray(result) ? result.join("") : String(result)).trim();
        const alone = (offset === 0 || text[offset - 1] === "\n") && (eol || offset + all.length === text.length);
        if (alone) return html ? `${pad}${indent(html, pad)}${eol || ""}` : "";
        return `${pad}${html}${eol || ""}`;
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

// Attributes that hold one URL. A new URL-bearing attribute goes here (and
// nowhere else): withBase prefixes it, and tools/check.mjs checks it.
// `content` is not here: meta tags carry absolute URLs (lib/seo.mjs `live`).
export const URL_ATTRS = ["href", "src", "action", "formaction", "poster", "data", "data-src", "data-href", "data-poster", "data-anim", "xlink:href"];
// Attributes that hold a comma-separated list of "url descriptor" entries.
export const URL_LIST_ATTRS = ["srcset", "imagesrcset", "data-srcset"];

const esc = (s) => s.replace(/[-:]/g, (c) => `\\${c}`);
const ONE_URL = new RegExp(`(\\s(?:${URL_ATTRS.map(esc).join("|")})\\s*=\\s*)(["'])\\/(?!\\/)`, "gi");
const URL_LIST = new RegExp(`(\\s(?:${URL_LIST_ATTRS.map(esc).join("|")})\\s*=\\s*)(["'])([^"']*)\\2`, "gi");

/** Prefix root-relative URLs (URL_ATTRS, URL_LIST_ATTRS, CSS url()) with the base path. */
export function withBase(text, base) {
  if (!base) return text;
  return text
    .replace(ONE_URL, `$1$2${base}/`)
    .replace(URL_LIST, (all, attr, q, list) => `${attr}${q}${list.replace(/(^|,\s*)\/(?!\/)/g, `$1${base}/`)}${q}`)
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

export async function build({ base = "", out = path.join(ROOT, "dist"), siteUrl = "" } = {}) {
  const t0 = performance.now();
  base = base.replace(/\/+$/, "");
  if (base && !base.startsWith("/")) base = `/${base}`;

  const db = loadContent(DIR.content);
  if (!db.site) throw new Error("content/site.json is missing");
  // The contact form posts straight from the browser, so only a Formspree form
  // endpoint is accepted: a typo or a stray http:// link fails the build here.
  const formAction = db.site.contactFormAction || "";
  if (formAction && !/^https:\/\/formspree\.io\/f\/[A-Za-z0-9]{6,12}$/.test(formAction)) {
    throw new Error(`content/site.json contactFormAction must look like https://formspree.io/f/<form id>, got "${formAction}"`);
  }
  // deployUrl: where this build is served, for link previews (lib/seo.mjs `live`).
  if (siteUrl && !/^https?:\/\/[^/]+/.test(siteUrl)) throw new Error(`--site-url must be an absolute URL, got "${siteUrl}"`);
  const site = (db.site = { ...db.site, deployUrl: siteUrl.replace(/\/+$/, "") || db.site.url });

  const ui = await loadUi(DIR.ui);

  fs.rmSync(out, { recursive: true, force: true });
  const assetCount = copyAssets(out) + copyMedia(out) + writeUi(out, ui);

  // WebP variants made by tools/images.mjs (optional): srcset/sizes on <img>.
  const images = loadManifest(path.join(DIR.assets, "img", MANIFEST));

  const components = ui.tags();
  // Built in: the design system page's specimens, generated from the contracts.
  components.set("ui-specimens", (attrs, ctx) => specimens(ui, ctx));
  const layout = (await importFresh(path.join(DIR.ui, "templates/layout/layout.mjs"))).default;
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

  // Collection pages: one per included item. A collection template is a
  // src/ui/templates/<name>/<name>.mjs that exports `collection`; it renders
  // components with ui(name, props).
  for (const c of [...ui.components.values()].filter((c) => c.level === "templates")) {
    const file = path.join(c.folder, `${c.short}.mjs`);
    if (!fs.existsSync(file) || c.short === "layout") continue;
    const tpl = await importFresh(file);
    if (!tpl.collection) continue;
    const f = `src/ui/${c.name}/${c.short}.mjs`;
    const items = db[tpl.collection];
    if (!items) throw new Error(`${f}: no collection "${tpl.collection}" in content/`);
    for (const item of items.filter(tpl.include || (() => true))) {
      const source = `content/${tpl.collection}/${item.slug}`;
      const render = (name, props) => ui.render(name, props, { site, db, page: { source } });
      try {
        const result = tpl.default(item, { site, db, ui: render });
        pages.push({ ...result, scripts: listOf(result.scripts), body: String(result.body), path: tpl.path(item), source });
      } catch (err) {
        throw new Error(`${f} with ${source}: ${err.message}`);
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
    const doc = responsiveImages(String(layout({ ...page, body }, ctx)), images);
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
  const siteUrl = opt("site-url") ?? process.env.SITE_URL ?? "";
  const out = opt("out") ? path.resolve(opt("out")) : path.join(ROOT, "dist");
  try {
    const r = await build({ base, out, siteUrl });
    for (const w of r.warnings) console.warn(`  warning: ${w}`);
    console.log(`Built ${r.pages} pages and ${r.assets} assets into ${path.relative(process.cwd(), r.out) || "."}/${r.base ? ` for ${r.base}/` : ""} in ${r.ms} ms`);
  } catch (err) {
    console.error(`Build failed: ${err.message}`);
    process.exit(1);
  }
}
