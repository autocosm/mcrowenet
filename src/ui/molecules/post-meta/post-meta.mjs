// View model for molecules/post-meta.
import { formatDate, pick, postReadTime } from "../../../lib/cms.mjs";

export default ({ post: p, tags = true }, { db }) => ({
  date: p.date,
  dateLabel: formatDate(p.date),
  updated: p.updated,
  updatedLabel: formatDate(p.updated),
  readTime: postReadTime(p),
  tags: tags ? pick(db.topics, p.topics).map((t) => ({ key: t.slug, label: t.fullName || t.name, hue: t.hue ?? 215 })) : [],
});
