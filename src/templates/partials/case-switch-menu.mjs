// Case study switcher menu. Toggled by ui/case-switch.js.
// Each entry: Eyebrow (client name) over the h1 Headline, as bound in Webflow.
import { html } from "../lib/html.mjs";
import { caseMeta } from "../lib/cms.mjs";
import { projectUrl } from "./case-card.mjs";

export function caseSwitchMenu({ id, current, cases, db }) {
  return html`
    <div class="case-switch_menu" id="${id}">
      <p class="case-switch_label">Switch case study</p>
      <div class="case-switch_list">
        ${cases.map((p) => {
          const m = caseMeta(p, db);
          const style = [m.accent && `--case-dot: ${m.accent};`, m.accentHi && `--case-dot-hi: ${m.accentHi};`]
            .filter(Boolean)
            .join(" ");
          return html`
            <a class="case-switch_link" href="${projectUrl(p.slug)}"${p.slug === current && html` aria-current="page"`} style="${style}">
              <div class="case-switch_name">${p.eyebrow || p.title}</div>
              <div class="case-switch_title">${p.headline}</div>
            </a>`;
        })}
      </div>
    </div>`;
}
