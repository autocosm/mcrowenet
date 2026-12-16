// Contact <dialog>: opened by any [data-contact-open], closed by
// [data-contact-close], Esc, or a click on the backdrop. Focus returns to
// whatever opened it.
//
// Sending: the form posts to Formspree (contactFormAction in content/site.json)
// with fetch, so the visitor stays on the page and sees one of four states:
// ready, sending (button busy), sent (success panel) or not sent (error box,
// with the typed message kept). Without JavaScript the same form posts
// natively and Formspree shows its own thank-you page.
//
// Defence, in layers (Formspree's own filtering is the last one):
//   1. Honeypot: _gotcha is hidden from people; a value means a bot.
//   2. Time trap: a form sent under MIN_FILL_MS after opening is a bot.
//      Both get a fake "sent" so the bot learns nothing, and nothing is posted.
//   3. Clean-up: values are Unicode-normalised, stripped of control, zero-width
//      and bidi-override characters, trimmed and length-capped before sending.
//      Single-line fields lose line breaks (no header injection via name/email).
//   4. Validation: required fields, a strict email shape, no links in the name,
//      a cap on links in the message. Errors show under each field.
// Submitted text is never written back into the page, so there's no HTML to
// escape here; Formspree escapes it in the notification email.

const MIN_FILL_MS = 3000;
const TIMEOUT_MS = 15000;
const MAX_LINKS = 3;
const LIMITS = { name: 120, email: 160, company: 160, message: 5000 };
const MULTILINE = new Set(["message"]);

// C0/C1 controls (keeping \t \n), zero-width characters, bidi overrides/isolates.
const INVISIBLE = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F​-‏‪-‮⁠-⁤⁦-⁩﻿]/g;
const EMAIL = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;
const HAS_LINK = /(https?:\/\/|www\.)\S/i;
const LINKS = /(https?:\/\/|www\.)\S+/gi;

export function clean(value, { multiline = false, max = 5000 } = {}) {
  let v = String(value ?? "").normalize("NFC").replace(/\r\n?/g, "\n").replace(INVISIBLE, "");
  if (multiline) {
    v = v.replace(/[ \t]+\n/g, "\n").replace(/\n{4,}/g, "\n\n\n");
  } else {
    v = v.replace(/\s+/g, " ");
  }
  return v.trim().slice(0, max);
}

export function cleanAll(raw) {
  const out = {};
  for (const [name, max] of Object.entries(LIMITS)) out[name] = clean(raw[name], { multiline: MULTILINE.has(name), max });
  // Domains are case-insensitive; the part before @ is left as typed.
  out.email = out.email.replace(/@[^@]*$/, (d) => d.toLowerCase());
  return out;
}

// Returns { field: message } for every problem; empty when the values can go.
export function validate(v) {
  const errors = {};
  if (v.name.length < 2) errors.name = "Add your name.";
  else if (HAS_LINK.test(v.name) || /[<>]/.test(v.name)) errors.name = "Use just your name here, without links or symbols.";
  if (!v.email) errors.email = "Add an email so I can reply.";
  else if (!EMAIL.test(v.email)) errors.email = "Check the email address; it should look like name@company.com.";
  if (HAS_LINK.test(v.company)) errors.company = "Use just the company or team name here.";
  if (v.message.length < 10) errors.message = "Add a little more detail (at least 10 characters).";
  else if ((v.message.match(LINKS) || []).length > MAX_LINKS) errors.message = `Keep it to ${MAX_LINKS} links or fewer.`;
  return errors;
}

export function isBot({ gotcha, openedAt, now = Date.now() }) {
  if (gotcha) return true;
  return !openedAt || now - openedAt < MIN_FILL_MS;
}

const MESSAGES = {
  network: "The message didn’t send. Check your connection and try again.",
  timeout: "The form service took too long to answer. Try again in a moment.",
  rate: "Too many messages in a short time. Wait a minute, then try again.",
  invalid: "The form service flagged a field. Check the highlighted fields and try again.",
  server: "Something went wrong on the form service’s end. Try again in a minute.",
  offline: "You seem to be offline. Your message is still here; send it once you’re back online.",
  setup: "The form isn’t connected yet.",
};

export function initContact(scope = document) {
  const dialog = scope.querySelector("[data-contact-modal]");
  if (!dialog) return;
  const form = dialog.querySelector("[data-contact-form]");
  const success = dialog.querySelector("[data-contact-success]");
  const successTitle = dialog.querySelector("[data-contact-success-title]");
  const error = dialog.querySelector("[data-contact-error]");
  const errorText = dialog.querySelector("[data-contact-error-text]");
  const submit = dialog.querySelector("[data-contact-submit]");
  const submitLabel = dialog.querySelector("[data-contact-submit-label]");
  const status = dialog.querySelector("[data-contact-status]");
  const subject = dialog.querySelector("[data-contact-subject]");
  const finePointer = window.matchMedia?.("(pointer: fine)").matches;
  let opener = null;
  let openedAt = 0;
  let sending = false;

  // With JS the form shows its own messages; without it, the browser's do.
  if (form) form.noValidate = true;

  function open(source) {
    opener = source || document.activeElement;
    if (!openedAt) openedAt = Date.now();
    if (!dialog.open) dialog.showModal();
    if (finePointer) setTimeout(() => dialog.querySelector(".contact-form_input")?.focus(), 60);
  }

  function setFieldError(name, message) {
    const input = form.elements[name];
    const slot = form.querySelector(`[data-contact-field-error="${name}"]`);
    if (input && message) input.setAttribute("aria-invalid", "true");
    else input?.removeAttribute("aria-invalid");
    if (slot) {
      slot.textContent = message || "";
      slot.hidden = !message;
    }
  }

  function clearErrors() {
    for (const name of Object.keys(LIMITS)) setFieldError(name, "");
    if (error) error.hidden = true;
  }

  function showError(kind) {
    if (errorText) errorText.textContent = MESSAGES[kind] || MESSAGES.server;
    if (!error) return;
    error.hidden = false;
    // On phones the box sits below the button, out of view.
    error.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  function setSending(on) {
    sending = on;
    if (on) form.setAttribute("aria-busy", "true");
    else form.removeAttribute("aria-busy");
    if (submit) {
      submit.disabled = on;
      submit.classList.toggle("is-busy", on);
    }
    if (submitLabel) submitLabel.textContent = on ? "Sending…" : "Send message";
    if (status) status.textContent = on ? "Sending your message…" : "";
  }

  function showSent(name) {
    form.hidden = true;
    if (successTitle) successTitle.textContent = name ? `Message sent. Thanks, ${name.split(" ")[0]}.` : "Message sent";
    if (success) {
      success.hidden = false;
      success.focus();
    }
  }

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest?.("[data-contact-open]");
    if (!trigger) return;
    e.preventDefault();
    open(trigger);
  });

  dialog.addEventListener("click", (e) => {
    if (e.target.closest("[data-contact-close]")) {
      e.preventDefault();
      dialog.close();
      return;
    }
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (outside) dialog.close();
  });

  // Don't let Esc or the backdrop throw away a message that is mid-send.
  dialog.addEventListener("cancel", (e) => {
    if (sending) e.preventDefault();
  });

  dialog.addEventListener("close", () => {
    // A sent form starts fresh next time; an unsent draft is kept.
    if (success && !success.hidden) {
      form?.reset();
      if (form) form.hidden = false;
      success.hidden = true;
      openedAt = 0;
    }
    if (error) error.hidden = true;
    const o = opener;
    opener = null;
    if (o?.focus && document.contains(o)) setTimeout(() => o.focus(), 0);
  });

  // Clear a field's message as soon as it's edited.
  form?.addEventListener("input", (e) => {
    const name = e.target.name;
    if (name in LIMITS && e.target.hasAttribute("aria-invalid")) setFieldError(name, "");
  });

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (sending) return;
    clearErrors();

    const values = cleanAll(Object.fromEntries(new FormData(form)));

    const problems = validate(values);
    const names = Object.keys(problems);
    if (names.length) {
      for (const name of names) setFieldError(name, problems[name]);
      form.elements[names[0]]?.focus();
      if (status) status.textContent = `${names.length === 1 ? "One field needs" : `${names.length} fields need`} attention.`;
      return;
    }

    // Checked after validation, so a person who taps Send on an empty form
    // straight away sees what's missing rather than a fake "sent".
    if (isBot({ gotcha: form.elements._gotcha?.value, openedAt })) {
      showSent(""); // Tell the bot it worked; post nothing.
      return;
    }

    const action = form.getAttribute("action");
    if (!action) {
      console.warn("Contact form: contactFormAction in content/site.json is empty");
      showError("setup");
      return;
    }
    if (navigator.onLine === false) {
      showError("offline");
      return;
    }

    // Send the cleaned values, not the raw fields.
    const body = new FormData();
    for (const [k, v] of Object.entries(values)) if (v) body.append(k, v);
    body.append("_subject", values.name ? `Portfolio message from ${values.name}` : subject?.value || "New message");

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    setSending(true);
    try {
      const res = await fetch(action, {
        method: "POST",
        body,
        headers: { Accept: "application/json" },
        signal: ctrl.signal,
        credentials: "omit",
        referrerPolicy: "strict-origin-when-cross-origin",
      });
      if (res.ok) {
        setSending(false);
        showSent(values.name);
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.status === 422 && Array.isArray(data.errors)) {
        // Formspree: { errors: [{ field, code, message }] }
        let fieldHit = false;
        for (const err of data.errors) {
          if (err.field && err.field in LIMITS) {
            setFieldError(err.field, `${err.message ? err.message[0].toUpperCase() + err.message.slice(1) : "Check this field"}.`);
            fieldHit = true;
          }
        }
        showError(fieldHit ? "invalid" : "server");
      } else {
        showError(res.status === 429 ? "rate" : "server");
      }
      console.warn("Contact form: HTTP", res.status, data);
    } catch (err) {
      showError(err.name === "AbortError" ? "timeout" : "network");
      console.warn("Contact form:", err);
    } finally {
      clearTimeout(timer);
      if (sending) setSending(false);
    }
  });

  if (location.hash === "#contact-form") open();
}
