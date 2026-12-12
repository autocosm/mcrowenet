// Projects collection template: one page per project at /project/<slug>/
// (Webflow "Projects Template"). Runs at build time: tools/build.mjs calls
// the default export once per project in content/projects/.
//
// Empty chapters are skipped and the rest renumbered, the same way the
// Webflow page script hid empty chapters.
//
// In the browser, assets/js/pages/project.js adds the behaviour: subnav,
// case switcher, hero carousel, image viewer and rich text extras.

import fs from "node:fs";
import { html, raw } from "../lib/html.mjs";
import { abs, ids } from "../lib/seo.mjs";
import { caseMeta, caseStudies } from "../lib/cms.mjs";
import { icons } from "../lib/icons.mjs";
import { subnav } from "../partials/subnav.mjs";
import { caseCard, projectUrl } from "../partials/case-card.mjs";
import { caseSwitchMenu } from "../partials/case-switch-menu.mjs";
import { personaCard } from "../partials/persona-card.mjs";

/** Which collection in content/ this template renders, and which items get a page. */
export const collection = "projects";
export const include = (p) => p.status !== "hidden";
export const path = (p) => projectUrl(p.slug);

// Webflow bound these page-head CSS variables to the project's Semantic color
// (Projects Template > Custom Code > head): laser-shaft and laser-glow, now
// `color.accentHi` and `color.glow`. Fallbacks: css/pages/case-study-chrome.css.
const GLOW_VARS = {
  "--rte-glow-bright": (p) => p.color?.accentHi,
  "--rte-glow-ambient": (p) => p.color?.glow,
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

export default function render(p, { db, site }) {
  const m = caseMeta(p, db);
  const ctx = { db, cases: caseStudies(db.projects) };
  const chapters = chaptersOf(p);
  const personas = p.personas || [];

  // The case hue and glow colors, set on <html> as the Webflow page did.
  const vars = [m.hue !== null && `--hue: ${m.hue};`];
  for (const [name, get] of Object.entries(GLOW_VARS)) {
    const value = get(p);
    if (typeof value === "string" && /^#[0-9a-f]{3,8}$/i.test(value)) vars.push(`${name}: ${value};`);
  }

  const url = abs(site, path(p));
  const ogFile = `/assets/img/og/${p.slug}.jpg`;
  const ogImage = fs.existsSync(new URL(`../../assets/img/og/${p.slug}.jpg`, import.meta.url)) ? ogFile : null;
  const tags = m.topics.map((t) => t.fullName || t.name).filter(Boolean);
  const description = p.seo?.description || p.tldr;

  return {
    title: p.seo?.title || `${p.title} case study | ${site.title}`,
    description,
    ogTitle: p.headline,
    ogType: "article",
    image: ogImage,
    imageAlt: ogImage && `${p.eyebrow} case study by Michael Crowe: ${p.headline}`,
    article: { section: "Case studies", tags },
    jsonld: [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: p.headline,
        name: `${p.title} case study`,
        description,
        url,
        mainEntityOfPage: { "@id": `${url}#webpage` },
        image: abs(site, ogImage || site.ogImage),
        author: { "@id": ids(site).person },
        publisher: { "@id": ids(site).person },
        about: [m.client, ...tags].filter(Boolean),
        keywords: tags.join(", "),
        timeRequired: /^\d+ min/.test(p.card?.readTime || "") ? `PT${parseInt(p.card.readTime, 10)}M` : undefined,
        isAccessibleForFree: true,
        inLanguage: "en-US",
        creativeWorkStatus: p.status === "under-construction" ? "Draft" : undefined,
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${site.url}/` },
          { "@type": "ListItem", position: 2, name: `${p.title} case study` },
        ],
      },
    ],
    htmlStyle: vars.filter(Boolean).join(" "),
    scripts: ["/assets/js/pages/project.js"],
    body: html`
  <a class="visually-hidden" href="#main">Skip to content</a>
  <div class="page-wrapper hue-scope case-page" id="top" data-case-page${m.hue !== null && html` style="--hue: ${m.hue};"`}>
    <site-header></site-header>
    ${subnav({
      label: "Case study chapters",
      ordered: true,
      items: [
        { href: "#overview", label: "Overview" },
        ...chapters.map((c) => ({ href: `#${c.id}`, label: c.label, num: c.num })),
      ],
    })}

    <main class="main-wrapper" id="main">
      ${hero(p, m, ctx)}
      ${body(p, chapters, personas)}
      ${pager(p, ctx)}
    </main>

    <site-contact-cta></site-contact-cta>
    <site-footer></site-footer>
  </div>

  <contact-dialog></contact-dialog>`,
  };
}
