// View model for organisms/post-header.
import { pick } from "../../../lib/cms.mjs";

export default ({ post: p, hue }, { db }) => ({
  post: p,
  hue,
  title: p.title,
  summary: p.summary,
  kicker: pick(db.topics, p.topics).map((t) => t.name).join(" · "),
  image: p.image?.src && { src: p.image.src, alt: p.image.alt || "", credit: p.image.credit },
  badge: p.sample ? "Sample" : p.status === "draft" ? "Draft" : null,
});
