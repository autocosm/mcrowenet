// View model for organisms/case-chapter. Personas show after Insight (their
// problem) and after Impact (what changed for them).
import { raw } from "../../../lib/html.mjs";

const PERSONAS_AFTER = { insight: false, impact: true };

export default ({ chapter: c, personas }) => {
  const outcome = PERSONAS_AFTER[c.id];
  const show = outcome !== undefined && personas.length > 0;
  return {
    id: c.id,
    overview: c.id === "overview",
    num: c.num,
    label: c.label,
    html: raw(c.html),
    gallery: (c.gallery || []).map((g) => ({ eyebrow: g.eyebrow, title: g.title, content: g.content })),
    personas: show ? personas.map((persona) => ({ persona, outcome })) : [],
    personaKind: outcome ? "outcome" : "problem",
    personaHeading: outcome ? "What changed for them" : "Who I designed for",
  };
};
