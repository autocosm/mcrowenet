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

export function accentFor(color) {
  if (!color) return { hue: null, accent: "", accentHi: "" };
  const hue = Number(color.hue);
  const ok = Number.isFinite(hue);
  const t = color.tokens || {};
  return {
    hue: ok ? hue : null,
    accent: COLOR.test(t.button || "") ? t.button : ok ? `oklch(0.57 0.195 ${hue})` : "",
    accentHi: COLOR.test(t["laser-shaft"] || "") ? t["laser-shaft"] : ok ? `oklch(0.85 0.16 ${hue})` : "",
  };
}

/**
 * Everything a case card or case page needs beyond the project's own
 * fields. `db` holds the loaded collections: positions, workplaces,
 * topics, colors.
 */
export function caseMeta(project, db) {
  const workplaces = bySlug(db.workplaces);

  const positions = pick(db.positions, project.positions).map((p) => {
    const workplace = workplaces.get(p.workplace);
    return {
      ...p,
      workplaceName: workplace?.name || "",
      location: workplace?.location || "",
      years: yearRange([p]),
    };
  });

  const lenses = [...new Set((project.topics || []).map((s) => LENS_OF[s]).filter(Boolean))];

  return {
    client: [...new Set(positions.map((p) => p.workplaceName).filter(Boolean))].join(", "),
    years: yearRange(positions),
    positions,
    topics: pick(db.topics, project.topics),
    lenses,
    lensTags: lenses.map((key) => ({ key, label: LENSES[key] })),
    scene: SCENE_OF[project.slug] || "",
    badge: project.status === "under-construction" ? "Draft" : "",
    ...accentFor(bySlug(db.colors).get(project.color)),
  };
}
