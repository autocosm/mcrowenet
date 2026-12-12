// View model for molecules/case-switch: one entry per published case study,
// with its accent dot colors. Eyebrow (client name) over the headline, as
// bound in Webflow.
import { caseMeta, caseStudies, projectUrl } from "../../../lib/cms.mjs";

export default (props, { db }) => ({
  ...props,
  entries: caseStudies(db.projects).map((p) => {
    const m = caseMeta(p, db);
    return {
      href: projectUrl(p.slug),
      current: p.slug === props.current,
      style: [m.accent && `--case-dot: ${m.accent};`, m.accentHi && `--case-dot-hi: ${m.accentHi};`].filter(Boolean).join(" "),
      name: p.eyebrow || p.title,
      title: p.headline,
    };
  }),
});
