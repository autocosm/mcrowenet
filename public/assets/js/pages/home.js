// Home page: the "Selected work" collection list. Everything else on the
// page is static HTML in index.html.

import { html, render } from "../lib/html.js";
import { load, caseStudies } from "../lib/cms.js";
import { caseCard } from "../templates/case-card.js";
import { initSubnav } from "../ui/subnav.js";
import { initLens } from "../ui/lens.js";

initSubnav();

async function main() {
  const list = document.querySelector("[data-case-list]");
  if (!list) return;
  const db = await load("projects", "positions", "workplaces", "topics", "colors");
  render(list, caseStudies(db.projects).map((p) => html`<div class="work_item">${caseCard(p, db)}</div>`));
  list.removeAttribute("aria-busy");
  initLens();
}

main().catch((err) => {
  console.error(err);
  const list = document.querySelector("[data-case-list]");
  if (list) {
    list.removeAttribute("aria-busy");
    render(list, html`<p class="section_lede">The case studies didn’t load. Check your connection and reload the page.</p>`);
  }
});
