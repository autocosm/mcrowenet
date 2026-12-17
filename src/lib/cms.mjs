// Joins between collections: what the Webflow pages used to do with hidden
// nested lists. Runs at build time; `db` is the loaded content/ folder
// (tools/lib/content.mjs), with collections sorted by `sort`.
//
// Items refer to each other by slug (a project's `topics: ["ds", "ux"]`),
// as described in docs/cms-model.md.

/** slug -> item lookup for one collection. */
export const bySlug = (items = []) => new Map(items.map((item) => [item.slug, item]));

/** Multi-reference field: slugs -> items, in field order. */
export const pick = (items, slugs = []) => {
  const map = bySlug(items);
  return (slugs || []).map((slug) => map.get(slug)).filter(Boolean);
};

/** A case study's URL. */
export const projectUrl = (slug) => `/project/${slug}/`;

/** Projects that appear on the site (Webflow "Portfolio status" != Hidden). */
export const caseStudies = (projects) => projects.filter((p) => p.status !== "hidden");

// ------------------------------------------------------------------ joins

// Topic slug -> "lens" (the hiring filter on the home page).
export const LENS_OF = {
  ds: "systems",
  ux: "research",
  service: "service",
  dev: "frontend",
  product: "strategy",
  process: "strategy",
  writing: "content",
  seo: "content",
};

export const LENSES = {
  systems: "Design systems",
  research: "User experience",
  service: "Service design",
  frontend: "Front-end",
  strategy: "Product strategy",
  content: "Content design",
};

const COLOR = /^(#[0-9a-f]{3,8}|rgba?\(|hsla?\(|oklch\()/i;

function year(value) {
  const m = String(value ?? "").match(/\b(19|20)\d{2}\b/);
  return m ? Number(m[0]) : 0;
}

export function yearRange(positions) {
  let start = 0;
  let end = 0;
  let open = false;
  for (const p of positions) {
    const a = year(p.start);
    const b = year(p.end);
    if (a && (!start || a < start)) start = a;
    if (b && b > end) end = b;
    if (a && !b) open = true;
  }
  if (!start) return "";
  if (open) return `${start}–present`;
  return end && end !== start ? `${start}–${end}` : String(start);
}

/**
 * A project's `color` ({ hue, accent, accentHi, glow }) -> the accent values
 * the templates use. A missing swatch falls back to the hue model.
 */
export function accentFor(color) {
  if (!color) return { hue: null, accent: "", accentHi: "", glow: "" };
  const hue = Number(color.hue);
  const ok = Number.isFinite(hue);
  const swatch = (v) => (COLOR.test(v || "") ? v : "");
  return {
    hue: ok ? hue : null,
    accent: swatch(color.accent) || (ok ? `oklch(0.57 0.195 ${hue})` : ""),
    accentHi: swatch(color.accentHi) || (ok ? `oklch(0.85 0.16 ${hue})` : ""),
    glow: swatch(color.glow),
  };
}

/**
 * Every position, flattened out of the workplaces that hold them, each with
 * its workplace's slug, name and location. Position slugs are unique across
 * workplaces, so a project's `positions: ["mami-design-director"]` finds one.
 */
export function allPositions(workplaces = []) {
  const out = [];
  const seen = new Set();
  for (const w of workplaces) {
    for (const p of w.positions || []) {
      if (!p.slug) throw new Error(`content/workplaces/${w.slug}: a position has no "slug"`);
      if (seen.has(p.slug)) throw new Error(`content/workplaces: two positions are named "${p.slug}"`);
      seen.add(p.slug);
      out.push({ ...p, workplace: w.slug, workplaceName: w.name || "", location: w.location || "" });
    }
  }
  return out;
}

/**
 * Everything a case card or case page needs beyond the project's own
 * fields. `db` holds the loaded collections: workplaces (with their
 * positions) and topics.
 */
export function caseMeta(project, db) {
  const positions = pick(allPositions(db.workplaces), project.positions).map((p) => ({ ...p, years: yearRange([p]) }));

  const lenses = [...new Set((project.topics || []).map((s) => LENS_OF[s]).filter(Boolean))];

  return {
    client: [...new Set(positions.map((p) => p.workplaceName).filter(Boolean))].join(", "),
    years: yearRange(positions),
    positions,
    topics: pick(db.topics, project.topics),
    lenses,
    lensTags: lenses.map((key) => ({ key, label: LENSES[key] })),
    badge: project.status === "under-construction" ? "Draft" : "",
    ...accentFor(project.color),
  };
}

// ---------------------------------------------------------------- posts

export const postUrl = (slug) => `/writing/${slug}/`;

/** Posts that get a page, newest first. */
export const publishedPosts = (posts = []) =>
  posts.filter((p) => p.status !== "hidden").sort((a, b) => String(b.date).localeCompare(String(a.date)));

/**
 * Reading time, computed from a post's rendered body so it never goes stale.
 * Counts words in the text (tags, code-free markup and entities stripped) at
 * WORDS_PER_MINUTE, the average adult silent reading rate for non-fiction
 * (Brysbaert 2019), plus SECONDS_PER_FIGURE for each image. Rounds up; never
 * less than 1 minute. A `readTime` in index.json is ignored.
 */
export const WORDS_PER_MINUTE = 238;
export const SECONDS_PER_FIGURE = 10;
export function readingMinutes(htmlText = "") {
  const text = String(htmlText)
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[#\w]+;/g, " ");
  const words = (text.match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu) || []).length;
  const figures = (String(htmlText).match(/<img\b/gi) || []).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE + (figures * SECONDS_PER_FIGURE) / 60));
}
const readCache = new WeakMap();
/** A post's reading time as minutes (cached per post object). */
export function postReadMinutes(post) {
  if (!readCache.has(post)) readCache.set(post, readingMinutes(post.body));
  return readCache.get(post);
}
/** "7 min read" for post cards and the post header. */
export const postReadTime = (post) => `${postReadMinutes(post)} min read`;

/** "2026-11-20" -> "Nov 20, 2026" (UTC, so the build machine's zone can't shift the day). */
export const formatDate = (iso) =>
  iso ? new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : "";

/**
 * Post hues (OKLCH degrees). Every post stores its own `hue` in index.json.
 * The default for a new post is the previous post's hue plus the golden
 * angle (137.5°), so neighbours in the Writing list never share a colour and
 * the sequence never repeats. `npm run new:post` writes that default (or
 * `--hue`); POST_HUE_START seeds the very first post.
 */
export const GOLDEN_ANGLE = 137.5;
export const POST_HUE_START = 300;
export const nextHue = (prev) => (Number.isFinite(prev) ? Math.round((prev + GOLDEN_ANGLE) % 360) : POST_HUE_START);

/**
 * slug -> hue for every post, oldest first. A post without a `hue` gets the
 * sequence default (and a build warning), so a hand-made post still renders.
 */
export function postHues(posts = []) {
  const hues = new Map();
  let prev;
  const sorted = [...posts].sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.slug).localeCompare(String(b.slug)));
  for (const post of sorted) {
    let hue = Number(post.hue);
    if (post.hue === undefined || post.hue === "" || !Number.isFinite(hue)) {
      hue = nextHue(prev);
      warnOnce(`content/posts/${post.filedAs ? `${post.filedAs}_` : ""}${post.slug}: no "hue", using ${hue} (previous + ${GOLDEN_ANGLE}°)`);
    }
    hues.set(post.slug, ((hue % 360) + 360) % 360);
    prev = hue;
  }
  return hues;
}

const warned = new Set();
function warnOnce(message) {
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(`warn: ${message}`);
}

const hueCache = new WeakMap();
/** A post's accent hue: its own `hue`, or the sequence default (postHues). */
export function postHue(post, db) {
  if (!hueCache.has(db.posts)) hueCache.set(db.posts, postHues(db.posts));
  return hueCache.get(db.posts).get(post.slug) ?? POST_HUE_START;
}

/** "Showing h2s as a contents list": give each <h2> an id and list them. */
export function headingsOf(htmlText = "") {
  const seen = new Map();
  const items = [];
  const out = String(htmlText).replace(/<h2>([\s\S]*?)<\/h2>/g, (all, inner) => {
    const label = inner.replace(/<[^>]+>/g, "").trim();
    let id = label.toLowerCase().replace(/&[a-z]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
    const n = seen.get(id) || 0;
    seen.set(id, n + 1);
    if (n) id += `-${n + 1}`;
    items.push({ href: `#${id}`, label });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return { html: out, items };
}

/**
 * Captioned images in post bodies. A Markdown image alone in its paragraph,
 * ![alt](src "Caption"), becomes <figure class="post-figure"> with the title
 * as its <figcaption>. Inline images and HTML figures are left alone.
 */
export const figuresOf = (htmlText = "") =>
  String(htmlText).replace(
    /<p>\s*<img src="([^"]*)" alt="([^"]*)"(?: title="([^"]*)")?>\s*<\/p>/g,
    (all, src, alt, caption) =>
      `<figure class="post-figure"><img src="${src}" alt="${alt}" loading="lazy" decoding="async">${caption ? `<figcaption>${caption}</figcaption>` : ""}</figure>`,
  );

/** Card art for posts with no hero image (tinted per post in post-card.css). */
export const POST_PLACEHOLDER = "/assets/img/posts/placeholder.png";

/** A post's one related case study (`project`, a slug), or null. */
export function postProject(post, db) {
  if (Array.isArray(post.projects)) throw new Error(`content/posts/${post.slug}: "projects" is now "project", one slug`);
  if (!post.project) return null;
  const p = bySlug(db.projects).get(post.project);
  if (!p) throw new Error(`content/posts/${post.slug}: no project "${post.project}"`);
  return p.status === "hidden" ? null : p;
}

/**
 * A project's `references: [{ name, relationship }]` -> the matching
 * content/references items, each with the project's `relationship`.
 * Joined by name; an unknown name fails the build.
 */
export function referencesFor(project, db) {
  const byName = new Map((db.references || []).map((r) => [r.name.trim(), r]));
  return (project.references || []).map(({ name, relationship }) => {
    const ref = byName.get(String(name).trim());
    if (!ref) throw new Error(`${project.slug}: reference "${name}" is not in content/references/`);
    return { ...ref, relationship: relationship || "" };
  });
}
