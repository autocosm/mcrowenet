// Projects collection template: /project/<slug>/   (Webflow "Projects Template")
//
// project/index.html is the one page every case study uses. This module reads
// the slug from the URL, loads the collections from /data/, and renders the
// case study into the page's placeholders.
//
// Empty chapters are skipped and the rest renumbered, the same way the
// Webflow page script hid empty chapters.

import { html, raw, render, swap } from "../lib/html.js";
import { load, getSite, bySlug, caseMeta, caseStudies, slugFromUrl, setHead } from "../lib/cms.js";
import { icons } from "../lib/icons.js";
import { subnav } from "../templates/subnav.js";
import { caseCard, projectUrl } from "../templates/case-card.js";
import { caseSwitchMenu } from "../templates/case-switch-menu.js";
import { personaCard } from "../templates/persona-card.js";
import { notFound } from "../templates/not-found.js";
import { initSubnav } from "../ui/subnav.js";
import { initCaseSwitch } from "../ui/case-switch.js";
import { initRichText } from "../ui/rich-text.js";
import { initImageViewer } from "../ui/image-viewer.js";
import { initHeroCarousel } from "../ui/hero-carousel.js";

// Webflow bound these page-head CSS variables to the project's Semantic color
// (Projects Template > Custom Code > head). Fallbacks: css/pages/case-study-chrome.css.
const COLOR_VARS = {
  "--rte-glow-bright": "laser-shaft",
  "--rte-glow-ambient": "laser-glow",
};

const hasText = (s) => typeof s === "string" && s.trim() !== "";

function chaptersOf(p) {
  const s = p.sections || {};
  const gallery = (p.gallery || []).filter((g) => g.title || g.content);
  return [
    { id: "problem", label: "Problem", html: s.problem },
    { id: "insight", label: "Insight", html: s.insight },
    { id: "decision", label: "Decision", html: s.decision },
    { id: "work", label: "Build", gallery },
    { id: "delivery", label: "Delivery", html: s.delivery },
    { id: "validation", label: "Validation", html: s.validation },
    { id: "impact", label: "Impact", html: s.impact },
    { id: "reflection", label: "Reflection", html: s.reflection },
  ]
    .filter((c) => hasText(c.html) || c.gallery?.length)
    .map((c, i) => ({ ...c, num: i + 1 }));
}

const hero = (p, m, ctx) => html`
  <section class="case-hero_component" data-hero="band">
    <div class="padding-global">
      <div class="container-large">
        <div class="case-hero_grid">
          <div>
            <div class="case-hero_meta">
              <div class="case-switch" data-case-switch="hero">
                <button class="case-switch_toggle" type="button" aria-expanded="false" aria-controls="case-switch-menu" aria-label="${p.eyebrow}, switch case study">
                  <span class="case-card_client"><span class="case-card_marker"></span><span class="case-hero_eyebrow">${p.eyebrow}</span></span>
                  ${icons.chevron}
                </button>
                ${caseSwitchMenu({ id: "case-switch-menu", current: p.slug, cases: ctx.cases, db: ctx.db })}
              </div>
            </div>
            <h1 class="case-hero_title">${p.headline}</h1>
            <p class="case-hero_lede">${p.tldr}</p>
            <div class="case-hero_actions">
              <a class="text-link is-accent" href="#impact">Skip to the results</a>
            </div>
          </div>

          <div class="case-hero_art is-entering" aria-hidden="true">
            ${p.images?.thumbnail?.src && html`<img class="case-card_broll" src="${p.images.thumbnail.src}" alt="">`}
            <div class="case-card_tone"></div>
            <div class="case-card_shade"></div>
            <div class="case-card_sheen"></div>
            <div class="case-card_scrim"></div>
          </div>

          ${p.carousel?.length > 0 && html`
            <div class="case-stage" data-hero-carousel aria-label="Product screens" role="region">
              <div class="case-stage_viewport">
                ${p.carousel.map((slide) => html`
                  <figure class="case-slide" data-orient="${String(slide.orientation || "").toLowerCase()}">
                    <div class="case-device">
                      <div class="case-device_bar"></div>
                      <div class="case-device_screen">
                        <img class="case-device_img" src="${slide.src}" alt="${slide.alt || ""}" decoding="async">
                      </div>
                    </div>
                    ${slide.caption && html`<figcaption class="case-slide_caption">${slide.caption}</figcaption>`}
                  </figure>`)}
              </div>
            </div>`}
        </div>

        ${summary(p, m)}
      </div>
    </div>
  </section>`;

function summary(p, m) {
  const outcomes = p.outcomes || [];
  const hasRole = m.positions.length > 0;
  const hasSkills = m.topics.length > 0;
  return html`
    <div class="case-summary_component">
      <div class="case-summary_grid${hasRole ? "" : " is-no-role"}" style="--metrics: ${outcomes.length || 1};">
        ${hasRole && html`
          <div class="case-summary_cell is-role">
            <p class="case-summary_label">My role</p>
            ${m.positions.map((pos) => html`
              <dl class="fact-list">
                <div class="fact-list_row"><dt class="fact-list_label">Role</dt><dd class="fact-list_value">${pos.jobTitle}</dd></div>
                ${pos.workplaceName && html`<div class="fact-list_row"><dt class="fact-list_label">Company</dt><dd class="fact-list_value">${pos.workplaceName}</dd></div>`}
                ${pos.location && html`<div class="fact-list_row"><dt class="fact-list_label">Where</dt><dd class="fact-list_value">${pos.location}</dd></div>`}
                ${pos.years && html`<div class="fact-list_row"><dt class="fact-list_label">Timeline</dt><dd class="fact-list_value">${pos.years}</dd></div>`}
              </dl>`)}
          </div>`}
        ${outcomes.map((o) => html`
          <div class="case-summary_cell metric_card">
            <div class="metric_value">${o.value}</div>
            <div class="metric_label">${o.label}</div>
            ${o.method && html`<p class="metric_method">${o.method}</p>`}
          </div>`)}
      </div>
      <div class="case-summary_foot${hasSkills ? "" : " is-single"}">
        <div>
          <p class="case-summary_label">What sets this work apart</p>
          <p class="case-summary_note">${p.differentiator}</p>
        </div>
        ${hasSkills && html`
          <div class="case-summary_skills">
            <p class="case-summary_label">Skills in this case</p>
            <div class="case-summary_topics">
              ${m.topics.map((topic) => html`
                <div class="tag is-icon">
                  ${topic.icons?.default?.src && html`<img class="tag_icon" src="${topic.icons.default.src}" alt="" loading="lazy">`}
                  <div>${topic.name}</div>
                </div>`)}
            </div>
          </div>`}
      </div>
    </div>`;
}

const personaBlock = (personas, outcome) =>
  personas.length > 0 &&
  html`
    <div class="case-personas" data-personas="${outcome ? "outcome" : "problem"}">
      <h3 class="case-subhead">${outcome ? "What changed for them" : "Who I designed for"}</h3>
      <div class="persona_list">${personas.map((persona) => personaCard(persona, { outcome }))}</div>
    </div>`;

const chapter = (c, personas) => html`
  <section class="case-chapter" id="${c.id}">
    <header class="case-chapter_header">
      <span class="case-chapter_number">${c.num}</span>
      <h2 class="case-chapter_label">${c.label}</h2>
    </header>
    ${c.gallery
      ? c.gallery.map((g) => html`
          <div class="artifact_component">
            <div class="artifact_header">
              ${g.eyebrow && html`<p class="artifact_eyebrow">${g.eyebrow}</p>`}
              ${g.title && html`<h3 class="artifact_title">${g.title}</h3>`}
            </div>
            <div class="case-prose w-richtext">${raw(g.content)}</div>
          </div>`)
      : html`<div class="case-prose w-richtext">${raw(c.html)}</div>`}
    ${c.id === "insight" && personaBlock(personas, false)}
    ${c.id === "impact" && personaBlock(personas, true)}
  </section>`;

const body = (p, chapters, personas) => html`
  <section class="case-body_component">
    <div class="padding-global">
      <div class="container-large">
        <article class="case-body_main" data-read-target>
          <section class="case-chapter is-overview" id="overview">
            <header class="case-chapter_header"><h2 class="case-chapter_label">Overview</h2></header>
            <div class="case-prose w-richtext">${raw(p.sections?.overview)}</div>
          </section>
          ${chapters.map((c) => chapter(c, personas))}
        </article>
      </div>
    </div>
  </section>`;

function pager(p, { cases, db }) {
  if (cases.length < 2) return "";
  const i = Math.max(0, cases.findIndex((c) => c.slug === p.slug));
  const next = cases[(i + 1) % cases.length];
  const prev = cases[(i - 1 + cases.length) % cases.length];
  return html`
    <section class="case-pager_component" aria-labelledby="keep-reading">
      <div class="padding-global">
        <div class="container-large">
          <div class="case-pager_head">
            <h2 class="case-pager_title" id="keep-reading">Keep reading</h2>
            <div class="case-switch is-end" data-case-switch="pager">
              <button class="case-switch_toggle" type="button" aria-expanded="false" aria-controls="case-switch-menu-pager">
                <span>All case studies</span>${icons.chevron}
              </button>
              ${caseSwitchMenu({ id: "case-switch-menu-pager", current: p.slug, cases, db })}
            </div>
          </div>
          <div class="case-pager_grid${cases.length < 3 ? " is-single" : ""}">
            <div class="case-pager_item is-next">${caseCard(next, db, { kicker: "Next case study", wide: true, compact: true })}</div>
            ${cases.length > 2 && html`
              <div class="case-pager_item is-prev">${caseCard(prev, db, { kicker: "Previous case study", compact: true })}</div>`}
          </div>
        </div>
      </div>
    </section>`;
}

async function main() {
  const mount = document.querySelector("[data-template='project']");
  const slot = document.querySelector("[data-slot='subnav']");
  const slug = slugFromUrl("project");

  const [db, site] = await Promise.all([
    load("projects", "personas", "positions", "workplaces", "topics", "colors"),
    getSite(),
  ]);
  const p = db.projects.find((item) => item.slug === slug && item.status !== "hidden");

  if (!p) {
    slot?.remove();
    setHead({ title: "Page not found | Michael Crowe", noindex: true });
    render(mount, notFound());
    mount.removeAttribute("aria-busy");
    return;
  }

  const m = caseMeta(p, db);
  const ctx = { db, cases: caseStudies(db.projects) };
  const chapters = chaptersOf(p);
  const personas = db.personas.filter((x) => x.project === p.slug);

  setHead({
    title: `${p.title} case study | Michael Crowe`,
    description: p.tldr,
    url: `${site.url}${projectUrl(p.slug)}`,
  });
  if (m.hue !== null) {
    document.documentElement.style.setProperty("--hue", m.hue);
    document.querySelector(".page-wrapper")?.style.setProperty("--hue", m.hue);
  }
  const tokens = bySlug(db.colors).get(p.color)?.tokens || {};
  for (const [name, token] of Object.entries(COLOR_VARS)) {
    if (tokens[token]) document.documentElement.style.setProperty(name, tokens[token]);
  }

  if (slot) {
    swap(slot, subnav({
      label: "Case study chapters",
      ordered: true,
      items: [
        { href: "#overview", label: "Overview" },
        ...chapters.map((c) => ({ href: `#${c.id}`, label: c.label, num: c.num })),
      ],
    }));
  }
  render(mount, html`${hero(p, m, ctx)}${body(p, chapters, personas)}${pager(p, ctx)}`);
  mount.removeAttribute("aria-busy");

  initSubnav();
  initCaseSwitch();
  initHeroCarousel(mount);
  initRichText(mount);
  initImageViewer(mount);
  // Rendering happened after the browser tried to jump to #fragment.
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}

main().catch((err) => {
  console.error(err);
  const el = document.querySelector("[data-template='project']");
  if (el) {
    render(el, notFound({ title: "This case study didn’t load", text: "Check your connection and reload the page." }));
    el.removeAttribute("aria-busy");
  }
});
