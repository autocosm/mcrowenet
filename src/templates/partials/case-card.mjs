// Case study card: one project. Used on the home page and the case pager.
//
//   caseCard(project, db, { kicker, wide, compact })
//     kicker   line above the meta (pager: "Next case study")
//     wide     the large pager card
//     compact  drop the role/result list and lens tags (pager cards)
//
// The Webflow version filled client, years, tags and accent in the browser
// from hidden nested lists; caseMeta() in lib/cms.mjs does the same joins at build time.
import { html } from "../lib/html.mjs";
import { caseMeta } from "../lib/cms.mjs";

export const projectUrl = (slug) => `/project/${slug}/`;

export function caseCard(p, db, { kicker = "", wide = false, compact = false } = {}) {
  const m = caseMeta(p, db);
  const href = projectUrl(p.slug);
  const style = [m.accent && `--card-accent: ${m.accent};`, m.accentHi && `--card-accent-hi: ${m.accentHi};`]
    .filter(Boolean)
    .join(" ");

  return html`
    <article class="case-card_component${wide ? " is-wide" : ""}" data-card data-lenses="${m.lenses.join(" ")}"${m.scene && html` data-scene="${m.scene}"`} style="${style}">
      <div class="case-card_art" aria-hidden="true">
        ${p.images?.thumbnail?.src && html`<img class="case-card_broll" src="${p.images.thumbnail.src}" alt="" loading="lazy" decoding="async">`}
        <div class="case-card_tone"></div>
        <div class="case-card_shade"></div>
        <div class="case-card_sheen"></div>
        <div class="case-card_scrim"></div>
        <!-- No inset panel: insetFor(m.scene) in src/templates/partials/case-inset.mjs has them if they return. -->
        <a class="case-card_art-link" href="${href}" tabindex="-1" aria-hidden="true"></a>
      </div>
      <div class="case-card_body">
        ${kicker && html`<div class="case-pager_kicker">${kicker}</div>`}
        <div class="case-card_meta">
          ${m.badge && html`<span class="badge is-draft">${m.badge}</span>`}
          <span class="case-card_client"><span class="case-card_marker"></span><span>${p.eyebrow || m.client}</span></span>
          ${m.years && html`<span aria-hidden="true">/</span><span>${m.years}</span>`}
        </div>
        <h3 class="case-card_title"><a class="case-card_title-link" href="${href}">${p.headline || p.title}</a></h3>
        ${p.tldr && html`<p class="case-card_problem">${p.tldr}</p>`}
        ${!compact && html`
          <dl class="fact-list is-accent">
            ${p.card?.role && html`
              <div class="fact-list_row is-compact">
                <dt class="fact-list_label">My role</dt>
                <dd class="fact-list_value is-plain">${p.card.role}</dd>
              </div>`}
            ${p.card?.result && html`
              <div class="fact-list_row is-compact">
                <dt class="fact-list_label">Result</dt>
                <dd class="fact-list_value is-result">${p.card.result}</dd>
              </div>`}
          </dl>
          <div class="case-card_tags">
            ${m.lensTags.map((tag) => html`<span class="tag" data-lens="${tag.key}">${tag.label}</span>`)}
          </div>`}
        <div class="case-card_links">
          <a class="button is-accent" href="${href}">${m.badge === "Draft" ? "Read the draft" : "Read the case study"}</a>
          ${p.card?.readTime && html`<div class="case-card_read-time">${p.card.readTime}</div>`}
        </div>
      </div>
    </article>`;
}
