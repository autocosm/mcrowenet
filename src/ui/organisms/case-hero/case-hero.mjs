// View model for organisms/case-hero.
export default ({ project: p }) => ({
  project: p,
  slug: p.slug,
  eyebrow: p.eyebrow,
  switchLabel: `${p.eyebrow}, switch case study`,
  headline: p.headline,
  tldr: p.tldr,
  thumbnail: p.images?.thumbnail?.src,
  slides: (p.carousel || []).map((s) => ({
    src: s.src,
    alt: s.alt || "",
    caption: s.caption,
    orient: String(s.orientation || "").toLowerCase(),
  })),
});
