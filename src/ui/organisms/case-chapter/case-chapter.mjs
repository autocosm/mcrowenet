// View model for organisms/case-chapter. Personas show after Insight (their
// problem) and after Impact (what changed for them). References (testimonials)
// close the Validation chapter; they are not a chapter, so not in the subnav.
// Aspiration (the speculative next phase) sits on a full-bleed aurora band.
import { raw } from "../../../lib/html.mjs";

const PERSONAS_AFTER = { insight: false, impact: true };

export default ({ chapter: c, personas, references }) => {
  const outcome = PERSONAS_AFTER[c.id];
  const show = outcome !== undefined && personas.length > 0;
  return {
    id: c.id,
    overview: c.id === "overview",
    aspiration: c.id === "aspiration",
    num: c.num,
    label: c.label,
    html: raw(c.html),
    gallery: (c.gallery || []).map((g) => ({ eyebrow: g.eyebrow, title: g.title, content: g.content })),
    personas: show ? personas.map((persona) => ({ persona, outcome })) : [],
    personaKind: outcome ? "outcome" : "problem",
    personaHeading: outcome ? "What changed for them" : "Who I designed for",
    references: c.id === "validation" ? references.map((reference) => ({ reference })) : [],
  };
};
