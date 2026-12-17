#!/usr/bin/env node
/**
 * Import Webflow CMS items into content/<collection>/
 *
 * Usage:
 *   node tools/import-webflow-cms.mjs <export-dir>
 *
 * <export-dir> holds one JSON file per collection, each an array of Webflow
 * CMS items exactly as the Webflow Data API returns them
 * (GET /v2/collections/:id/items → .items), named:
 *
 *   projects.json  personas.json  topics.json  positions.json
 *   workplaces.json  semantic-colors.json  references.json
 *
 * Each item becomes a file in its collection's folder, named for its slug:
 *
 *   content/projects/daysheet-app/index.json   structured fields
 *   content/projects/daysheet-app/problem.md   one Markdown file per rich text field
 *   content/topics/ds/index.json               an item with no rich text (topics and
 *                                              references are folders, for their image)
 *   content/workplaces/mami.json               ...or a single file (workplaces)
 *
 * Webflow field slugs are mapped to clearer names (see FIELD MAPS below and
 * docs/cms-model.md). Rich text (HTML) is converted to Markdown; anything
 * Markdown can't express, such as Webflow figures and embeds, stays as HTML
 * inside the .md file. References between collections are rewritten from
 * Webflow item IDs to item slugs, so `"topics": ["ds", "ux"]` instead of IDs.
 *
 * Some Webflow collections are folded into others, as in docs/cms-model.md:
 * a project's Semantic color (Hue° and the swatches in use) and its personas
 * are stored in the project; positions are stored in their workplace.
 *
 * Re-running overwrites the items that are in the export and leaves every
 * other file alone, so hand-made items survive. No dependencies: Node 20+.
 *
 * References are imported without their Phone and Email fields: those are
 * private contact details of real people and never enter the repo.
 *
 * Not imported on purpose:
 *   - Posts (Webflow template placeholder posts; template page unpublished)
 *   - Dynamic colors (legacy, superseded by Semantic colors)
 *   - Work samples and Sample categories (retired)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { writeItem } from "./lib/content.mjs";
import { htmlToMarkdown } from "./lib/html-to-markdown.mjs";

const exportDir = process.argv[2];
if (!exportDir) {
  console.error("Usage: node tools/import-webflow-cms.mjs <export-dir>");
  process.exit(1);
}
const outRoot = fileURLToPath(new URL("../content", import.meta.url));

// Rich text fields per collection (after mapping), written as Markdown files.
const RICH_TEXT = {
  projects: ["sections.*", "sections.gallery.*.content"],
};

const load = (name) => {
  const f = path.join(exportDir, `${name}.json`);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : [];
};

const raw = {
  projects: load("projects"),
  personas: load("personas"),
  topics: load("topics"),
  positions: load("positions"),
  workplaces: load("workplaces"),
  colors: load("semantic-colors"),
  references: load("references"),
};

// Webflow item ID → slug, across every collection.
const slugById = new Map();
for (const items of Object.values(raw)) {
  for (const it of items) slugById.set(it.id, it.fieldData.slug);
}
const ref = (id) => (id ? slugById.get(id) ?? null : null);
const refs = (ids) => (Array.isArray(ids) ? ids.map(ref).filter(Boolean) : []);

// Option field IDs → readable values (from the collection schemas).
const OPTIONS = {
  "00c3f1355778dfaa33e57d05a86cd569": "ready",
  "4bf5099e40a209a037bea4c9ac755c36": "under-construction",
  a19c6836b2f5f0a9ca7acec42e471278: "hidden",
  "73e520deaf4d0bccff046a7a4dbb330e": "mobile",
  "59300b565ad28b2a0c029eff8e5c31b3": "desktop",
  "8630b56f1bf2410c73296613afc32fd7": "employer",
  "2fc17ddf6b025411ec4878585f205dd7": "client",
  a82f2aa71cb433382fad667d998229f9: "school",
  "9349f7acd1aba68f729f90d39354a842": "volunteer",
  "3cc00fc72c53c8a1e125d74f1cb44941": "personal",
};
const opt = (id) => (id ? OPTIONS[id] ?? id : null);

const img = (v) => (v && v.url ? { src: v.url, alt: v.alt ?? "" } : null);

/** Put block-level tags on their own lines so the HTML diffs well. */
const html = (s) =>
  typeof s === "string" && s.trim()
    ? s
        .replace(/(<\/(p|h[1-6]|ul|ol|li|blockquote|figure|figcaption|table|thead|tbody|tr|div)>)/g, "$1\n")
        .replace(/ id=""/g, "")
        .replace(/\n{2,}/g, "\n")
        .trim() + "\n"
    : null;

/**
 * Rich text -> an array of strings, one per bullet (or per paragraph when it
 * has no bullets). Inline Markdown such as **bold** and links stays in the text.
 */
const listItems = (s) => {
  if (typeof s !== "string" || !s.trim()) return [];
  const md = htmlToMarkdown(s);
  const bullet = /^\s*[-*+]\s+/;
  const lines = md.split("\n");
  if (lines.some((l) => bullet.test(l))) return lines.filter((l) => bullet.test(l)).map((l) => l.replace(bullet, "").trim());
  return md.split(/\n\s*\n/).map((p) => p.replace(/<br>\s*$/, "").replace(/\s*\n\s*/g, " ").trim()).filter(Boolean);
};

const clean = (o) => {
  if (Array.isArray(o)) return o.map(clean);
  if (o && typeof o === "object") {
    const out = {};
    for (const [k, v] of Object.entries(o)) {
      if (v === null || v === undefined || v === "") continue;
      if (Array.isArray(v) && v.length === 0) continue;
      const c = clean(v);
      if (c && typeof c === "object" && !Array.isArray(c) && Object.keys(c).length === 0) continue;
      out[k] = c;
    }
    return out;
  }
  return o;
};

let written = 0;

// Project chapter files are numbered in page order: 0-overview.md … 4a-gallery.md … 8-reflection.md.
const PROJECT_MD = { overview: "0", problem: "1", insight: "2", decision: "3", delivery: "5", validation: "6", impact: "7", reflection: "8" };
const MD_NAMES = {
  projects: (keys) => {
    if (keys[0] !== "sections") return null;
    if (keys[1] === "gallery") return `4${"abcdefgh"[keys[2]]}-gallery.md`;
    return PROJECT_MD[keys[1]] ? `${PROJECT_MD[keys[1]]}-${keys[1]}.md` : null;
  },
};

function write(collection, item, data) {
  written += writeItem(outRoot, collection, clean({ ...data, webflowId: item.id }), RICH_TEXT[collection], MD_NAMES[collection]).length;
}

// ---------------------------------------------------------------- FIELD MAPS

// Semantic color item -> the Hue° and the swatches the pages use. Field slugs
// look like "c-7-button": a hex-ish prefix, then the role name.
const colorById = new Map(
  raw.colors.map((it) => {
    const f = it.fieldData;
    const swatch = (role) => Object.entries(f).find(([k]) => k.replace(/^[0-9a-f]-[0-9a-f]-/, "") === role)?.[1];
    return [it.id, { hue: f.huedeg, accent: swatch("button"), accentHi: swatch("laser-shaft"), glow: swatch("laser-glow") }];
  }),
);

const personasOf = (projectId) =>
  raw.personas
    .filter((it) => it.fieldData["case-study-project"] === projectId)
    .sort((a, b) => (a.fieldData.sort ?? 999) - (b.fieldData.sort ?? 999))
    .map((it) => {
      const f = it.fieldData;
      return {
        name: f.name,
        role: f.role,
        avatar: img(f.avatar),
        problemShort: f["problem-short"],
        outcomeShort: f["outcome-short"],
        jobToBeDone: f["jobs-to-be-done-statement"],
      };
    });

for (const it of raw.projects) {
  const f = it.fieldData;
  write("projects", it, {
    title: f.name,
    slug: f.slug,
    sort: f.sort,
    status: opt(f["portfolio-status"]),
    eyebrow: f.eyebrow,
    headline: f["h1-headline"],
    tldr: f.subtitle,
    differentiator: f.differentiator,
    color: colorById.get(f["color-3"]) ?? null,
    positions: refs(f["which-job-2-2"]),
    topics: refs(f.topics),
    card: {
      role: f["card-my-role"],
      result: f["card-result-2"],
      readTime: f["card-read-time-2"],
    },
    images: {
      thumbnail: img(f["main-project-image"]),
      hero: img(f["hero-banner-pic"]),
      screens: img(f["screens-pic"]),
    },
    carousel: [
      { ...img(f["carousel-image-1-mobile"]), caption: f["carousel-image-1-text"], orientation: "mobile" },
      { ...img(f["carousel-image-2-desktop"]), caption: f["carousel-image-2-text"], orientation: "desktop" },
      { ...img(f["carousel-image-3"]), caption: f["carousel-image-3-text"], orientation: opt(f["carousel-image-3-orientation"]) ?? "desktop" },
    ].filter((s) => s.src),
    outcomes: [
      { value: f["outcome-1-huge-numeric"], label: f["outcome-1-stated-metric"], method: f["outcome-1-methodology"] },
      { value: f["outcome-2-huge-numeric"], label: f["outcome-2-stated-metric"], method: f["outcome-2-methodology"] },
    ].filter((o) => o.value || o.label),
    personas: personasOf(it.id),
    sections: {
      overview: html(f["stage-content"]),
      problem: html(f["1-problem"]),
      insight: html(f["2-research-insight"]),
      decision: html(f["3-decisions"]),
      gallery: [1, 2, 3, 4]
        .map((n) => ({
          eyebrow: f[`gallery-${n}-eyebrow`],
          title: f[`gallery-${n}-title`],
          content: html(f[`gallery-${n}-content`]),
        }))
        .filter((g) => g.title || g.content),
      delivery: html(f["4-build"]),
      validation: html(f["5-proof"]),
      impact: html(f["6-reflection"]),
      reflection: html(f.conclusion),
    },
  });
}

for (const it of raw.topics) {
  const f = it.fieldData;
  write("topics", it, {
    name: f.name,
    slug: f.slug,
    fullName: f["full-name"],
    sort: f["sort-order"],
    statement: f["lede-2"],
    // One canonical SVG per topic; fade it with CSS (.tag_icon.is-faded).
    // The importer keeps Webflow's URL; `npm run fetch:webflow` saves it in
    // content/topics/<slug>/ (rename it icon.svg, like the others).
    icon: f.icon?.url,
  });
}

const positionsOf = (workplaceId) =>
  raw.positions
    .filter((it) => (it.fieldData["workplace-2"] ?? null) === workplaceId)
    .sort((a, b) => String(b.fieldData["date-start"] ?? "").localeCompare(String(a.fieldData["date-start"] ?? "")))
    .map((it) => {
      const f = it.fieldData;
      return {
        slug: f.slug,
        name: f.name,
        jobTitle: f["job-title"],
        dek: f.dek,
        type: opt(f["type-of-work"]),
        current: f.current ?? false,
        start: f["date-start"],
        end: f["date-end"],
        withinOneYear: f["range-within-1-year"] ?? false,
        hideWorkLinks: f["hide-work-links"] ?? false,
        highlights: listItems(f.highlights),
        webflowId: it.id,
      };
    });

for (const it of raw.workplaces) {
  const f = it.fieldData;
  write("workplaces", it, {
    name: f.name,
    slug: f.slug,
    location: f["city-state"],
    description: f["company-description"],
    startYear: f["start-year"],
    positions: positionsOf(it.id),
  });
}

// Positions with no workplace (personal projects) go under "Independent".
const loose = positionsOf(null);
if (loose.length) {
  written += writeItem(outRoot, "workplaces", clean({ slug: "independent", name: "Independent", positions: loose })).length;
}

// References: name, LinkedIn, photo, and the quote as paragraphs. The Phone
// and Email fields are dropped here on purpose (private contact details).
for (const it of raw.references) {
  const f = it.fieldData;
  write("references", it, {
    name: String(f.name || "").replace(/[\u200b-\u200d\ufeff]/g, ""),
    slug: f.slug,
    linkedin: f["linkedin-profile"],
    photo: f.photo?.url ? { src: f.photo.url, alt: `Portrait of ${f.name}` } : null,
    body: listItems(f["body-2"]),
  });
}

const counts = Object.entries(raw).map(([k, v]) => `${k}: ${v.length}`).join(", ");
console.log(`Imported into ${path.relative(process.cwd(), outRoot) || "."}/ (${counts}); wrote ${written} files.`);
console.log("Run `npm run build` to see the result.");
