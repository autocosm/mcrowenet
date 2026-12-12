// View model for organisms/post-card.
import { postHue, postUrl } from "../../../lib/cms.mjs";

export default ({ post: p, kicker, compact, featured }, { db }) => ({
  post: p,
  kicker,
  compact,
  featured,
  hue: postHue(p, db),
  href: postUrl(p.slug),
  lenses: (p.topics || []).join(" "),
  title: p.title,
  summary: p.summary,
  image: p.image?.src,
  badge: p.sample ? "Sample" : p.status === "draft" ? "Draft" : null,
});
