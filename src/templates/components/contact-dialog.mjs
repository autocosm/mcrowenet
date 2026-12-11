// <contact-dialog></contact-dialog>: the contact form <dialog> (was a Webflow
// Modal + native form). Opened by any [data-contact-open]; behaviour is in
// assets/js/ui/contact.js. The form posts to contactFormAction in
// content/site.json; until that's set, submitting shows the error message.
import { html } from "../lib/html.mjs";
import { icons } from "../lib/icons.mjs";

export default (_, { site }) => html`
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
  </dialog>`;
