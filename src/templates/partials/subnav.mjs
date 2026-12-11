// "On this page" sticky subnav. items: [{ href, label, num? }].
// Current-section highlight and reading progress: ui/subnav.js.
import { html } from "../lib/html.mjs";

export const subnav = ({ items, label = "On this page", ordered = false }) => {
  const list = items.map((item) => html`
    <li class="subnav_item"><a class="subnav_link" href="${item.href}">${item.num && html`<span class="subnav_num">${item.num}</span>`}<span>${item.label}</span></a></li>`);
  return html`
    <nav class="subnav_component" aria-label="${label}">
      <div class="padding-global">
        <div class="container-large">
          <div class="subnav_container">
            ${ordered
              ? html`<ol class="subnav_list" data-subnav>${list}</ol>`
              : html`<ul class="subnav_list" data-subnav>${list}</ul>`}
          </div>
        </div>
      </div>
      <div class="subnav_progress" aria-hidden="true"><div class="subnav_progress-bar"></div></div>
    </nav>`;
};
