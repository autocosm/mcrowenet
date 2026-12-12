// Home page "Filter by what you're hiring for" chips. Cards carry their
// lenses in data-lenses (worked out from project topics at build time, in
// src/lib/cms.mjs).

const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function initLens() {
  const chips = [...document.querySelectorAll(".chip[data-lens]")];
  if (!chips.length) return;
  const cards = [...document.querySelectorAll("[data-card]")];
  const result = document.querySelector("[data-lens-result]");

  for (const chip of chips) {
    chip.addEventListener("click", () => {
      const lens = chip.dataset.lens;
      chips.forEach((c) => {
        const on = c === chip;
        c.setAttribute("aria-pressed", String(on));
        c.classList.toggle("is-active", on);
      });

      const run = () => {
        let shown = 0;
        for (const card of cards) {
          const match = lens === "all" || (card.dataset.lenses || "").split(/\s+/).includes(lens);
          if (match) shown++;
          (card.closest(".work_item, [data-filter-item]") || card).classList.toggle("is-hidden", !match);
          card.querySelectorAll(".tag").forEach((t) => t.classList.toggle("is-match", t.dataset.lens === lens));
        }
        if (result) {
          result.textContent = lens === "all"
            ? ""
            : `Showing ${shown} of ${cards.length} ${result.dataset.noun || "case studies"} ${result.dataset.noun ? "about" : "with"} ${chip.textContent.trim().toLowerCase()}${result.dataset.noun ? "" : " work"}.`;
        }
      };

      if (document.startViewTransition && !calm) document.startViewTransition(run);
      else run();
    });
  }
}
