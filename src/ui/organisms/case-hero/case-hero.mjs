// View model for organisms/case-hero.
import { gifDuration } from "../../../lib/gif.mjs";

export default ({ project: p }) => ({
  project: p,
  slug: p.slug,
  eyebrow: p.eyebrow,
  switchLabel: `${p.eyebrow}, switch case study`,
  headline: p.headline,
  tldr: p.tldr,
  thumbnail: p.images?.thumbnail?.src,
  // An animated slide (a GIF with a `still`) shows the still until it is
  // the active slide; the carousel then plays the GIF from its first frame
  // and holds the slide for the GIF's length (dwell, in ms).
  slides: (p.carousel || []).map((s) => ({
    src: s.still || s.src,
    anim: s.still ? s.src : "",
    dwell: s.still ? gifDuration(s.src) : 0,
    alt: s.alt || "",
    caption: s.caption,
    orient: String(s.orientation || "").toLowerCase(),
  })),
});
