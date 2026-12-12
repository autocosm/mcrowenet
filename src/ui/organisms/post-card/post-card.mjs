// View model for organisms/post-card.
import { postUrl } from "../../../lib/cms.mjs";

export default ({ post: p, kicker, compact }) => ({
  post: p,
  kicker,
  compact,
  href: postUrl(p.slug),
  lenses: (p.topics || []).join(" "),
  title: p.title,
  summary: p.summary,
  badge: p.sample ? "Sample" : p.status === "draft" ? "Draft" : null,
});
