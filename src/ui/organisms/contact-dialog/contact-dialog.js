// Contact <dialog>: opened by any [data-contact-open], closed by
// [data-contact-close], Esc, or a click on the backdrop. Focus returns to
// whatever opened it.
//
// TODO: the form posts to contactFormAction in content/site.json (unset). Until a backend is
// chosen, submitting shows the error state instead of pretending to send.

export function initContact(scope = document) {
  const dialog = scope.querySelector("[data-contact-modal]");
  if (!dialog) return;
  const form = dialog.querySelector("[data-contact-form]");
  const success = dialog.querySelector("[data-contact-success]");
  const error = dialog.querySelector("[data-contact-error]");
  const finePointer = window.matchMedia?.("(pointer: fine)").matches;
  let opener = null;

  function open(source) {
    opener = source || document.activeElement;
    if (!dialog.open) dialog.showModal();
    if (finePointer) setTimeout(() => dialog.querySelector("input, textarea")?.focus(), 60);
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

  dialog.addEventListener("close", () => {
    if (success && !success.hidden) {
      form?.reset();
      if (form) form.hidden = false;
      success.hidden = true;
    }
    if (error) error.hidden = true;
    const o = opener;
    opener = null;
    if (o?.focus && document.contains(o)) setTimeout(() => o.focus(), 0);
  });

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (error) error.hidden = true;
    try {
      if (!form.getAttribute("action")) throw new Error("No form endpoint configured");
      const res = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      form.hidden = true;
      if (success) {
        success.hidden = false;
        success.focus();
      }
    } catch (err) {
      console.warn("Contact form:", err);
      if (error) error.hidden = false;
    }
  });

  if (location.hash === "#contact-form") open();
}
