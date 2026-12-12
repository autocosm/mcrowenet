// View model for organisms/case-summary: one fact list per position, the
// outcome metrics, and the topic tags.
import { caseMeta } from "../../../lib/cms.mjs";

export default ({ project: p }, { db }) => {
  const m = caseMeta(p, db);
  const outcomes = p.outcomes || [];
  return {
    roles: m.positions.map((pos) =>
      [
        { label: "Role", value: pos.jobTitle },
        pos.workplaceName && { label: "Company", value: pos.workplaceName },
        pos.location && { label: "Where", value: pos.location },
        pos.years && { label: "Timeline", value: pos.years },
      ].filter(Boolean),
    ),
    outcomes: outcomes.map((o) => ({ value: o.value, label: o.label, method: o.method })),
    metricCount: outcomes.length || 1,
    differentiator: p.differentiator,
    topics: m.topics.map((t) => ({ name: t.name, icon: t.icons?.default?.src })),
  };
};
