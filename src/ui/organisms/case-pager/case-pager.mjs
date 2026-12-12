// View model for organisms/case-pager: the next and previous published case
// studies, wrapping around. A previous card only shows with three or more.
import { caseStudies } from "../../../lib/cms.mjs";

export default ({ project: p }, { db }) => {
  const cases = caseStudies(db.projects);
  if (cases.length < 2) throw new Error("case-pager needs at least two published case studies");
  const i = Math.max(0, cases.findIndex((c) => c.slug === p.slug));
  return {
    slug: p.slug,
    next: cases[(i + 1) % cases.length],
    prev: cases.length > 2 ? cases[(i - 1 + cases.length) % cases.length] : null,
    single: cases.length < 3,
  };
};
