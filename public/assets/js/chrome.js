// Site chrome as custom elements (the Webflow "System / …" components).
// Every page drops these tags in its HTML and they render their markup:
//
//   <site-header></site-header>
//   <site-contact-cta></site-contact-cta>   the "Hiring for…" band (optional)
//   <site-footer></site-footer>
//   <contact-dialog></contact-dialog>
//
// They render into the light DOM so the site CSS styles them, and they are
// `display: contents` (site-chrome.css) so the sticky header still sticks.
// Values such as the LinkedIn URL come from /data/site.json.

import { html, render } from "./lib/html.js";
import { icons } from "./lib/icons.js";
import { getSite } from "./lib/cms.js";
import { initTheme } from "./ui/theme.js";
import { initContact } from "./ui/contact.js";

export const resumeLink = (site, cls = "button is-ghost-dark") =>
  site.resumeUrl &&
  html`<a class="${cls}" href="${site.resumeUrl}" target="_blank" rel="noopener" data-resume-link>View resume</a>`;

class SiteHeader extends HTMLElement {
  connectedCallback() {
    if (this.childElementCount) return;
    render(this, html`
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
      </header>`);
    initTheme(this);
  }
}

class SiteContactCta extends HTMLElement {
  async connectedCallback() {
    if (this.childElementCount) return;
    const site = await getSite();
    render(this, html`
      <section class="section_contact" id="contact" aria-labelledby="contact-title">
        <div class="padding-global">
          <div class="container-large">
            <h2 class="contact_heading" id="contact-title">Hiring for a senior product designer?</h2>
            <p class="contact_text">I’m looking for a team where design systems, product thinking, and front-end craft all count. Let’s talk.</p>
            <div class="contact_actions">
              <button class="button is-on-dark" type="button" data-contact-open aria-haspopup="dialog">Send a message</button>
              <a class="button is-ghost-dark" href="${site.linkedin}">LinkedIn</a>
              ${resumeLink(site)}
            </div>
          </div>
        </div>
      </section>`);
  }
}

class SiteFooter extends HTMLElement {
  async connectedCallback() {
    if (this.childElementCount) return;
    const site = await getSite();
    render(this, html`
      <footer class="footer_component">
        <div class="padding-global">
          <div class="container-large">
            <div class="footer_row">
              <span>Designed and built by Michael Crowe.</span>
              <span>Updated ${site.updated}. <a class="footer_link" href="#top">Back to top</a> · <a class="footer_link" href="/design-system/">Design system</a></span>
            </div>
          </div>
        </div>
      </footer>`);
  }
}

// Was a Webflow Modal + native Webflow form. Opened by any [data-contact-open].
// TODO: set contactFormAction in /data/site.json to a real form endpoint.
class ContactDialog extends HTMLElement {
  async connectedCallback() {
    if (this.childElementCount) return;
    const site = await getSite();
    render(this, html`
      <dialog class="contact-modal" data-contact-modal aria-labelledby="contact-modal-title">
        <div class="contact-modal_header">
          <h2 class="contact-modal_title" id="contact-modal-title">Send a message</h2>
          <button class="contact-modal_close" type="button" data-contact-close aria-label="Close">${icons.close}</button>
        </div>
        <p class="contact-modal_text">Tell me about the role or project. I’ll reply to the email you give.</p>

        <div class="contact-form">
          <form class="contact-form_form" data-contact-form method="post"${site.contactFormAction && html` action="${site.contactFormAction}"`}>
            <div class="contact-form_row">
              <div class="contact-form_field">
                <label class="contact-form_label" for="contact-name">Name</label>
                <input class="contact-form_input" id="contact-name" name="name" type="text" autocomplete="name" maxlength="120" required>
              </div>
              <div class="contact-form_field">
                <label class="contact-form_label" for="contact-email">Email</label>
                <input class="contact-form_input" id="contact-email" name="email" type="email" autocomplete="email" maxlength="160" required>
              </div>
            </div>
            <div class="contact-form_field">
              <label class="contact-form_label" for="contact-company">Company or team (optional)</label>
              <input class="contact-form_input" id="contact-company" name="company" type="text" autocomplete="organization" maxlength="160">
            </div>
            <div class="contact-form_field">
              <label class="contact-form_label" for="contact-message">Message</label>
              <textarea class="contact-form_input is-area" id="contact-message" name="message" maxlength="5000" required></textarea>
            </div>
            <div class="contact-form_actions">
              <button class="button" type="submit">Send message</button>
              <p class="contact-form_note">Used only to reply to you.</p>
            </div>
          </form>

          <div class="contact-form_success" data-contact-success tabindex="-1" hidden>
            <p class="contact-form_success-title">Message sent</p>
            <p class="contact-modal_text">Thanks for reaching out. I’ll reply to the email you gave.</p>
            <button class="button is-secondary" type="button" data-contact-close>Close</button>
          </div>
          <div class="contact-form_error" data-contact-error role="alert" hidden>
            The message didn’t send. Check your connection and try again, or reach me on <a href="${site.linkedin}">LinkedIn</a>.
          </div>
        </div>
      </dialog>`);
    initContact(this);
  }
}

customElements.define("site-header", SiteHeader);
customElements.define("site-contact-cta", SiteContactCta);
customElements.define("site-footer", SiteFooter);
customElements.define("contact-dialog", ContactDialog);
