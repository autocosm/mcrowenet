// Projects collection template: one page per project at /project/<slug>/
// (Webflow "Projects Template"). Runs at build time: tools/build.mjs calls
// the default export once per project in content/projects/.
//
// This file is glue, written with html`` template literals: it decides
// which chapters exist, builds the SEO head, and places the organisms. The
// markup of each part is a component in src/ui/, rendered with ui(name, props):
//
//   organisms/subnav        chapter links and reading progress
//   organisms/case-hero     switcher, headline, art, carousel, summary
//   organisms/case-chapter  one per chapter, with its personas (and the
//                           references at the end of Validation)
//   organisms/case-pager    next and previous case studies
//
// Empty chapters are skipped and the rest renumbered, the same way the
// Webflow page script hid empty chapters.
//
// In the browser, case-study.js (next to this file) adds the behaviour:
// subnav, case switcher, hero carousel, image viewer and rich text extras.

import fs from "node:fs";
import { html } from "../../../lib/html.mjs";
import { abs, ids, live } from "../../../lib/seo.mjs";
import { caseMeta, caseStudies, projectUrl, referencesFor } from "../../../lib/cms.mjs";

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
  const gallery = (s.gallery || []).filter((g) => g.title || g.content);
  return [
    { id: "problem", label: "Problem", html: s.problem },
    { id: "insight", label: "Insight", html: s.insight },
    { id: "decision", label: "Decision", html: s.decision },
    { id: "work", label: "Build", gallery },
    { id: "delivery", label: "Delivery", html: s.delivery },
    { id: "validation", label: "Validation", html: s.validation },
    { id: "impact", label: "Impact", html: s.impact },
    { id: "reflection", label: "Reflection", html: s.reflection },
    { id: "aspiration", label: "Aspiration", html: s.aspiration },
  ]
    .filter((c) => hasText(c.html) || c.gallery?.length)
    .map((c, i) => ({ ...c, num: i + 1 }));
}

export default function render(p, { db, site, ui }) {
  const m = caseMeta(p, db);
  const cases = caseStudies(db.projects);
  const chapters = chaptersOf(p);
  const personas = p.personas || [];
  const references = referencesFor(p, db);

  // The case hue and glow colors, set on <html> as the Webflow page did.
  const vars = [m.hue !== null && `--hue: ${m.hue};`];
  for (const [name, get] of Object.entries(GLOW_VARS)) {
    const value = get(p);
    if (typeof value === "string" && /^#[0-9a-f]{3,8}$/i.test(value)) vars.push(`${name}: ${value};`);
  }

  const url = abs(site, path(p));
  const ogFile = `/assets/img/og/${p.slug}.jpg`;
  const ogImage = fs.existsSync(new URL(`../../../assets/img/og/${p.slug}.jpg`, import.meta.url)) ? ogFile : null;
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
        image: live(site, ogImage || site.ogImage),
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
    scripts: ["/assets/ui/templates/case-study/case-study.js"],
    body: html`
  <a class="visually-hidden" href="#main">Skip to content</a>
  <div class="page-wrapper hue-scope case-page" id="top" data-case-page${m.hue !== null && html` style="--hue: ${m.hue};"`}>
    <site-header></site-header>
    ${ui("organisms/subnav", {
      label: "Case study chapters",
      ordered: true,
      items: [
        { href: "#overview", label: "Overview" },
        ...chapters.map((c) => ({ href: `#${c.id}`, label: c.label, num: c.num })),
      ],
    })}

    <main class="main-wrapper" id="main">
      ${ui("organisms/case-hero", { project: p })}
      <section class="case-body_component">
        <div class="padding-global">
          <div class="container-large">
            <article class="case-body_main" data-read-target>
              ${ui("organisms/case-chapter", { chapter: { id: "overview", label: "Overview", html: p.sections?.overview } })}
              ${chapters.map((c) => ui("organisms/case-chapter", { chapter: c, personas, references }))}
            </article>
          </div>
        </div>
      </section>
      ${cases.length > 1 && ui("organisms/case-pager", { project: p })}
    </main>

    <site-contact-cta></site-contact-cta>
    <site-footer></site-footer>
  </div>

  <contact-dialog></contact-dialog>`,
  };
}
