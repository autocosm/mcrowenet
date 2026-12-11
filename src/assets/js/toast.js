// Small status message at the bottom of the screen ([data-toast] in base.njk).
let timer;

export function say(message) {
  const toast = document.querySelector("[data-toast]");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(timer);
  timer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
}
