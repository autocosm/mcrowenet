// <site-contact-cta></site-contact-cta>: the "Hiring for…" band above the footer.
import { html } from "../lib/html.mjs";
import resumeLink from "./resume-link.mjs";

export default (_, ctx) => html`
  <section class="section_contact" id="contact" aria-labelledby="contact-title">
    <div class="padding-global">
      <div class="container-large">
        <h2 class="contact_heading" id="contact-title">Hiring for a senior product designer?</h2>
        <p class="contact_text">I’m looking for a team where design systems, product thinking, and front-end craft all count. Let’s talk.</p>
        <div class="contact_actions">
          <button class="button is-on-dark" type="button" data-contact-open aria-haspopup="dialog">Send a message</button>
          <a class="button is-ghost-dark" href="${ctx.site.linkedin}">LinkedIn</a>
          ${resumeLink({}, ctx)}
        </div>
      </div>
    </div>
  </section>`;
