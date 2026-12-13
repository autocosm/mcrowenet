// View model for organisms/post-card.
import { POST_PLACEHOLDER, postHue, postUrl } from "../../../lib/cms.mjs";

export default ({ post: p, kicker, compact, featured }, { db }) => ({
  post: p,
  kicker,
  compact,
  featured,
  hue: postHue(p, db),
  href: postUrl(p.slug),
  // Posts with no topic filter under "Other" (organisms/post-cards).
  lenses: p.topics?.length ? p.topics.join(" ") : "other",
  title: p.title,
  summary: p.summary,
  image: p.image?.src || POST_PLACEHOLDER,
  placeholder: !p.image?.src,
  badge: p.sample ? "Sample" : p.status === "draft" ? "Draft" : null,
});
