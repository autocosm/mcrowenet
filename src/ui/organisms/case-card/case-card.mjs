// View model for organisms/case-card. The Webflow card filled client, years,
// tags and accent in the browser from hidden nested lists; caseMeta() in
// src/lib/cms.mjs does the same joins at build time.
import { caseMeta, projectUrl } from "../../../lib/cms.mjs";

export default ({ project: p, kicker, wide, compact }, { db }) => {
  const m = caseMeta(p, db);
  return {
    kicker,
    wide,
    compact,
    href: projectUrl(p.slug),
    lenses: m.lenses.join(" "),
    scene: m.scene,
    style: [m.accent && `--card-accent: ${m.accent};`, m.accentHi && `--card-accent-hi: ${m.accentHi};`].filter(Boolean).join(" "),
    thumbnail: p.images?.thumbnail?.src,
    badge: m.badge,
    client: p.eyebrow || m.client,
    years: m.years,
    headline: p.headline || p.title,
    tldr: p.tldr,
    facts: [
      p.card?.role && { label: "My role", value: p.card.role, compact: true, variant: "plain" },
      p.card?.result && { label: "Result", value: p.card.result, compact: true, variant: "result" },
    ].filter(Boolean),
    lensTags: m.lensTags,
    cta: m.badge === "Draft" ? "Read the draft" : "Read the case study",
    readTime: p.card?.readTime,
  };
};
