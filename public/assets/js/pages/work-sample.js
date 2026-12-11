// Work Samples collection template: /work-sample/<slug>/
// (Webflow "Work Samples Template".) Bones only: the Webflow template's
// markup was not ported yet.

import { html, raw, render } from "../lib/html.js";
import { load, getSite, bySlug, pick, slugFromUrl, setHead } from "../lib/cms.js";
import { projectUrl } from "../templates/case-card.js";
import { notFound } from "../templates/not-found.js";

const page = (s, { category, project, topics }) => html`
  <section class="util_section">
    <div class="padding-global">
      <div class="container-large">
        <div class="util_content">
          ${category && html`<p class="case-pager_kicker">${category.name}</p>`}
          <h1 class="heading-style-h2">${s.title}</h1>
          ${s.summary && html`<p class="text-size-large text-color-secondary">${s.summary}</p>`}

          ${s.embed
            ? html`<div class="case-prose w-richtext">${raw(s.embed)}</div>`
            : s.embedUrl && html`<p><a class="text-link" href="${s.embedUrl}">Open the sample</a></p>`}

          ${topics.length > 0 && html`
            <div class="case-summary_topics">
              ${topics.map((topic) => html`<span class="tag">${topic.name}</span>`)}
            </div>`}

          ${project && project.status !== "hidden" && html`
            <p><a class="text-link is-accent" href="${projectUrl(project.slug)}">Read the case study: ${project.title}</a></p>`}
        </div>
      </div>
    </div>
  </section>`;

async function main() {
  const mount = document.querySelector("[data-template='work-sample']");
  const slug = slugFromUrl("work-sample");
  const [db, site] = await Promise.all([load("work-samples", "sample-categories", "projects", "topics"), getSite()]);
  const s = db.workSamples.find((item) => item.slug === slug && !item.hidden);

  if (!s) {
    setHead({ title: "Page not found | Michael Crowe", noindex: true });
    render(mount, notFound());
  } else {
    setHead({
      title: `${s.title} | Michael Crowe`,
      description: s.summary,
      url: `${site.url}/work-sample/${s.slug}/`,
    });
    render(mount, page(s, {
      category: bySlug(db.sampleCategories).get(s.category),
      project: bySlug(db.projects).get(s.project),
      topics: pick(db.topics, s.topics),
    }));
  }
  mount.removeAttribute("aria-busy");
}

main().catch((err) => {
  console.error(err);
  const el = document.querySelector("[data-template='work-sample']");
  if (el) {
    render(el, notFound({ title: "This work sample didn’t load", text: "Check your connection and reload the page." }));
    el.removeAttribute("aria-busy");
  }
});
