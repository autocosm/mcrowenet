// Light/dark switch. The choice is stored only when it differs from the
// system setting, so "follow the system" stays the default.
// The inline script in each page's <head> applies the class before first paint.
import { say } from "./toast.js";

const KEY = "mc-theme";
const root = document.documentElement;
const mq = window.matchMedia?.("(prefers-color-scheme: dark)");

function stored() {
  try {
    const t = localStorage.getItem(KEY);
    return t === "light" || t === "dark" ? t : null;
  } catch {
    return null;
  }
}

const system = () => (mq?.matches ? "dark" : "light");
const effective = () => stored() || system();

export function initTheme(scope = document) {
  const sw = scope.querySelector("[data-theme-switch]");
  const buttons = sw ? [...sw.querySelectorAll("[data-theme-set]")] : [];

  function apply() {
    const theme = effective();
    root.classList.toggle("u-theme-dark", theme === "dark");
    for (const b of buttons) {
      const on = b.dataset.themeSet === theme;
      b.setAttribute("aria-pressed", String(on));
      b.classList.toggle("is-active", on);
    }
  }

  for (const b of buttons) {
    b.addEventListener("click", () => {
      const pick = b.dataset.themeSet;
      if (pick === effective()) return;
      try {
        if (pick === system()) localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, pick);
      } catch {}
      apply();
      say(`${pick === "dark" ? "Dark theme" : "Light theme"}${pick === system() ? ", matching your system" : ""}`);
    });
  }

  mq?.addEventListener?.("change", apply);
  apply();
}
