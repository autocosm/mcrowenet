// <case-cards></case-cards>: the home page's "Selected work" list, one card
// per case study (projects whose status isn't "hidden"), in `sort` order.
// The hiring filter (assets/js/ui/lens.js) reads each card's data-lenses.
import { html } from "../lib/html.mjs";
import { caseStudies } from "../lib/cms.mjs";
import { caseCard } from "../partials/case-card.mjs";

export default (_, { db }) => caseStudies(db.projects).map((p) => html`
  <div class="work_item">${caseCard(p, db)}</div>`);
