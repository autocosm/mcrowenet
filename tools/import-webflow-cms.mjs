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
 *   projects.json  work-samples.json  personas.json  topics.json
 *   positions.json workplaces.json    semantic-colors.json
 *   sample-categories.json
 *
 * Each item becomes a file in its collection's folder, named for its slug:
 *
 *   content/projects/daysheet-app/index.json   structured fields
 *   content/projects/daysheet-app/problem.md   one Markdown file per rich text field
 *   content/topics/ds.json                     an item with no rich text
 *
 * Webflow field slugs are mapped to clearer names (see FIELD MAPS below and
 * docs/cms-model.md). Rich text (HTML) is converted to Markdown; anything
 * Markdown can't express, such as Webflow figures and embeds, stays as HTML
 * inside the .md file. References between collections are rewritten from
 * Webflow item IDs to item slugs, so `"topics": ["ds", "ux"]` instead of IDs.
 *
 * Re-running overwrites the items that are in the export and leaves every
 * other file alone, so hand-made items survive. No dependencies: Node 20+.
 *
 * Not imported on purpose:
 *   - References (contains private phone numbers and emails of real people)
 *   - Posts (Webflow template placeholder posts; template page unpublished)
 *   - Dynamic colors (legacy, superseded by Semantic colors)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { writeItem } from "./lib/content.mjs";

const exportDir = process.argv[2];
if (!exportDir) {
  console.error("Usage: node tools/import-webflow-cms.mjs <export-dir>");
  process.exit(1);
}
const outRoot = fileURLToPath(new URL("../content", import.meta.url));

// Rich text fields per collection (after mapping), written as Markdown files.
const RICH_TEXT = {
  projects: ["sections.*", "gallery.*.content"],
  "work-samples": ["embed"],
  personas: ["problemLong", "outcomeLong"],
  topics: ["lede"],
  positions: ["highlights", "inDepth"],
};

const load = (name) => {
  const f = path.join(exportDir, `${name}.json`);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : [];
};

const raw = {
  projects: load("projects"),
  workSamples: load("work-samples"),
  personas: load("personas"),
  topics: load("topics"),
  positions: load("positions"),
  workplaces: load("workplaces"),
  colors: load("semantic-colors"),
  sampleCategories: load("sample-categories"),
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

function write(collection, item, data) {
  written += writeItem(outRoot, collection, clean({ ...data, webflowId: item.id }), RICH_TEXT[collection]).length;
}

// ---------------------------------------------------------------- FIELD MAPS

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
    color: ref(f["color-3"]),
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
    sections: {
      overview: html(f["stage-content"]),
      problem: html(f["1-problem"]),
      insight: html(f["2-research-insight"]),
      decision: html(f["3-decisions"]),
      delivery: html(f["4-build"]),
      validation: html(f["5-proof"]),
      impact: html(f["6-reflection"]),
      reflection: html(f.conclusion),
    },
    gallery: [1, 2, 3, 4]
      .map((n) => ({
        eyebrow: f[`gallery-${n}-eyebrow`],
        title: f[`gallery-${n}-title`],
        content: html(f[`gallery-${n}-content`]),
      }))
      .filter((g) => g.title || g.content),
  });
}

for (const it of raw.workSamples) {
  const f = it.fieldData;
  write("work-samples", it, {
    title: f.name,
    slug: f.slug,
    hidden: f.hide ?? false,
    category: ref(f["work-category"]),
    positions: refs(f["from-which-job"]),
    topics: refs(f.topics),
    project: ref(f["related-project"]),
    summary: f.summary,
    embedUrl: f["embed-url"],
    embed: html(f.embed),
  });
}

for (const it of raw.personas) {
  const f = it.fieldData;
  write("personas", it, {
    name: f.name,
    slug: f.slug,
    project: ref(f["case-study-project"]),
    sort: f.sort,
    role: f.role,
    avatar: img(f.avatar),
    problemShort: f["problem-short"],
    problemLong: html(f["problem-long"]),
    outcomeShort: f["outcome-short"],
    outcomeLong: html(f["outcome-long"]),
    jobToBeDone: f["jobs-to-be-done-statement"],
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
    lede: html(f.desc),
    icons: {
      default: img(f.icon),
      faded: img(f["icon-black-50"]),
      large: img(f["icon-enormous"]),
    },
  });
}

for (const it of raw.positions) {
  const f = it.fieldData;
  write("positions", it, {
    name: f.name,
    slug: f.slug,
    jobTitle: f["job-title"],
    dek: f.dek,
    workplace: ref(f["workplace-2"]),
    type: opt(f["type-of-work"]),
    current: f.current ?? false,
    start: f["date-start"],
    end: f["date-end"],
    withinOneYear: f["range-within-1-year"] ?? false,
    hideWorkLinks: f["hide-work-links"] ?? false,
    projects: refs(f.projects),
    workSamples: refs(f["work-samples"]),
    highlights: html(f.highlights),
    inDepth: html(f["what-i-learned"]),
  });
}

for (const it of raw.workplaces) {
  const f = it.fieldData;
  write("workplaces", it, {
    name: f.name,
    slug: f.slug,
    location: f["city-state"],
    description: f["company-description"],
    startYear: f["start-year"],
    positions: refs(f.positions),
  });
}

for (const it of raw.colors) {
  const f = it.fieldData;
  // Field slugs look like "c-7-button": a hex-ish prefix, then the role name.
  const tokens = {};
  for (const [k, v] of Object.entries(f)) {
    if (["name", "slug", "huedeg"].includes(k) || typeof v !== "string") continue;
    tokens[k.replace(/^[0-9a-f]-[0-9a-f]-/, "")] = v;
  }
  write("colors", it, { name: f.name, slug: f.slug, hue: f.huedeg, tokens });
}

for (const it of raw.sampleCategories) {
  const f = it.fieldData;
  write("sample-categories", it, {
    name: f.name,
    slug: f.slug,
    defaultSample: ref(f["default-landing-sample"]),
  });
}

const counts = Object.entries(raw).map(([k, v]) => `${k}: ${v.length}`).join(", ");
console.log(`Imported into ${path.relative(process.cwd(), outRoot) || "."}/ (${counts}); wrote ${written} files.`);
console.log("Run `npm run build` to see the result.");
