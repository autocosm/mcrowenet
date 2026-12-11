// <site-header></site-header>: the sticky header (Webflow "System / Header").
// The theme switch is wired up in the browser by assets/js/ui/theme.js.
import { html } from "../lib/html.mjs";
import { icons } from "../lib/icons.mjs";

export default () => html`
  <header class="nav_component">
    <div class="padding-global">
      <div class="container-large">
        <div class="nav_container">
          <a class="nav_brand" href="/" aria-label="Michael Crowe, home">
            <span class="nav_brand-mark">${icons.brandMark}</span>
            <span class="nav_brand-name">Michael Crowe</span>
          </a>
          <div class="nav_actions">
            <div class="theme-switch_component" data-theme-switch role="group" aria-label="Color theme">
              <span class="theme-switch_thumb" aria-hidden="true"></span>
              <button class="theme-switch_button" type="button" data-theme-set="light" title="Light theme" aria-pressed="false">
                ${icons.sun}<span class="visually-hidden">Light theme</span>
              </button>
              <button class="theme-switch_button" type="button" data-theme-set="dark" title="Dark theme" aria-pressed="false">
                ${icons.moon}<span class="visually-hidden">Dark theme</span>
              </button>
            </div>
            <button class="button is-small" type="button" data-contact-open aria-haspopup="dialog">Contact</button>
          </div>
        </div>
      </div>
    </div>
  </header>`;
