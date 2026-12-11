// Work Samples collection template: one page per sample at /work-sample/<slug>/
// (Webflow "Work Samples Template"). Runs at build time. Bones only: the
// Webflow template's markup was not ported yet.

import { html, raw } from "../lib/html.mjs";
import { bySlug, pick } from "../lib/cms.mjs";
import { projectUrl } from "../partials/case-card.mjs";

/** Which collection in content/ this template renders, and which items get a page. */
export const collection = "work-samples";
export const include = (s) => !s.hidden;
export const path = (s) => `/work-sample/${s.slug}/`;

export default function render(s, { db, site }) {
  const category = bySlug(db.sampleCategories).get(s.category);
  const project = bySlug(db.projects).get(s.project);
  const topics = pick(db.topics, s.topics);

  return {
    title: `${s.title} | ${site.title}`,
    description: s.summary,
    // Bones only for now, so keep these thin pages out of search until the
    // template is ported. Remove this line to index them.
    noindex: true,
    body: html`
  <a class="visually-hidden" href="#main">Skip to content</a>
  <div class="page-wrapper" id="top">
    <site-header></site-header>

    <main class="main-wrapper" id="main">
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
      </section>
    </main>

    <site-contact-cta></site-contact-cta>
    <site-footer></site-footer>
  </div>

  <contact-dialog></contact-dialog>`,
  };
}
