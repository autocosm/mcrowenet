// Build-time versions of the joins the Webflow site did in the browser.
//
// On Webflow, each case card and case page carried hidden nested lists
// (linked positions, topics, color) and small scripts turned them into the
// client name, year range, lens tags and accent colors. Here the same rules
// run once, at build time, so the HTML ships finished.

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

// Illustration scene per case study (b-roll and inset art on cards/heroes).
export const SCENE_OF = {
  "saas-design-system": "cathlab",
  "daysheet-app": "nightroad",
  "martial-arts-digital-strategy": "dojang",
  "ux-wireframe-relaunch": "hospital",
  "small-biz-site": "cabin",
  "onboarding-training": "faxdesk",
};

const COLOR = /^(#[0-9a-f]{3,8}|rgba?\(|hsla?\(|oklch\()/i;

export function bySlug(items = []) {
  const map = new Map();
  for (const item of items) map.set(item.data.slug, item);
  return map;
}

function year(value) {
  if (!value) return 0;
  const m = String(value).match(/\b(19|20)\d{2}\b/);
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

export function accentFor(color) {
  if (!color) return { hue: null, accent: "", accentHi: "" };
  const hue = Number(color.hue);
  const t = color.tokens || {};
  const accent = COLOR.test(t.button || "")
    ? t.button
    : Number.isFinite(hue) ? `oklch(0.57 0.195 ${hue})` : "";
  const accentHi = COLOR.test(t["laser-shaft"] || "")
    ? t["laser-shaft"]
    : Number.isFinite(hue) ? `oklch(0.85 0.16 ${hue})` : "";
  return { hue: Number.isFinite(hue) ? hue : null, accent, accentHi };
}

/**
 * Everything a case card or case page needs beyond the project's own fields.
 * `collections` is Eleventy's collections object.
 */
export function caseMeta(project, collections) {
  const d = project.data ?? project;
  const positionsBySlug = bySlug(collections.positions);
  const workplacesBySlug = bySlug(collections.workplaces);
  const topicsBySlug = bySlug(collections.topics);
  const colorsBySlug = bySlug(collections.colors);

  const positions = (d.positions || [])
    .map((slug) => positionsBySlug.get(slug)?.data)
    .filter(Boolean)
    .map((p) => {
      const workplace = workplacesBySlug.get(p.workplace)?.data;
      return {
        ...p,
        workplaceName: workplace?.name || "",
        location: workplace?.location || "",
        years: yearRange([p]),
      };
    });

  const clients = [...new Set(positions.map((p) => p.workplaceName).filter(Boolean))];

  const topics = (d.topics || [])
    .map((slug) => topicsBySlug.get(slug)?.data)
    .filter(Boolean);

  const lenses = [...new Set((d.topics || []).map((s) => LENS_OF[s]).filter(Boolean))];

  const color = colorsBySlug.get(d.color)?.data;

  return {
    client: clients.join(", "),
    years: yearRange(positions),
    positions,
    topics,
    lenses,
    lensTags: lenses.map((key) => ({ key, label: LENSES[key] })),
    scene: SCENE_OF[d.slug] || "",
    badge: d.status === "under-construction" ? "Draft" : "",
    ...accentFor(color),
  };
}
