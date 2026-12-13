// View model for organisms/post-cards: published posts, newest first, and
// the topics they use (for the filter chips).
import { pick, publishedPosts } from "../../../lib/cms.mjs";

export default ({ limit, filter, feature, label = "Filter by topic" }, { db }) => {
  const all = publishedPosts(db.posts);
  const posts = limit ? all.slice(0, limit) : all;
  const used = [...new Set(posts.flatMap((p) => p.topics || []))];
  return {
    items: posts.map((post, i) => ({ post, featured: Boolean(feature && i === 0 && posts.length > 2) })),
    filter: filter && posts.length > 1,
    label,
    chips: [
      ...pick(db.topics, used).map((t) => ({ key: t.slug, label: t.fullName || t.name })),
      // Posts with no topic (personal, not about work) get their own chip.
      ...(posts.some((p) => !p.topics?.length) ? [{ key: "other", label: "Other" }] : []),
    ],
    empty: posts.length === 0,
  };
};
