// View model for organisms/case-row. Same joins as organisms/case-card
// (caseMeta in src/lib/cms.mjs), laid out as one wide row.
import { bySlug, caseMeta, projectUrl } from "../../../lib/cms.mjs";

export default ({ project, slug, kicker = "Related case study", headingLevel = "h2" }, { db }) => {
  const p = project || bySlug(db.projects).get(slug);
  if (!p) throw new Error(`no project "${slug}"`);
  const m = caseMeta(p, db);
  return {
    kicker,
    h2: headingLevel !== "h3",
    href: projectUrl(p.slug),
    style: [m.accent && `--card-accent: ${m.accent};`, m.accentHi && `--card-accent-hi: ${m.accentHi};`].filter(Boolean).join(" "),
    thumbnail: p.images?.thumbnail?.src,
    client: p.eyebrow || m.client,
    years: m.years,
    headline: p.headline || p.title,
    tldr: p.tldr,
    readTime: p.card?.readTime,
    cta: m.badge === "Draft" ? "Read the draft" : "Read the case study",
  };
};
