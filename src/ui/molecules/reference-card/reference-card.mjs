// View model for molecules/reference-card.
export default ({ reference: r }) => ({
  name: r.name,
  href: /^https:\/\//.test(r.linkedin || "") ? r.linkedin : "",
  photo: r.photo?.src,
  relationship: r.relationship,
  paragraphs: (r.body || []).filter((p) => String(p).trim()).map((text) => ({ text })),
});
