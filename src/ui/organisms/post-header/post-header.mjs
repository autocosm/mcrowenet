// View model for organisms/post-header.
export default ({ post: p }) => ({ post: p, title: p.title, summary: p.summary, badge: p.sample ? "Sample" : p.status === "draft" ? "Draft" : null });
