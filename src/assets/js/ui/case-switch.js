// Case study switcher menus (hero eyebrow and "All case studies" in the pager).
// Arrow keys move through the links; Esc, a click outside or a tap on the
// bottom-sheet backdrop closes.

export function initCaseSwitch() {
  document.querySelectorAll("[data-case-switch]").forEach((root) => {
    const button = root.querySelector(".case-switch_toggle");
    const menu = button && document.getElementById(button.getAttribute("aria-controls"));
    if (!menu) return;
    const links = () => [...menu.querySelectorAll("a.case-switch_link")];

    const open = (on, focusFirst) => {
      button.setAttribute("aria-expanded", String(on));
      menu.classList.toggle("is-open", on);
      if (on && focusFirst) (menu.querySelector("[aria-current]") || links()[0])?.focus();
    };

    button.addEventListener("click", () => open(button.getAttribute("aria-expanded") !== "true"));
    button.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        open(true, true);
      }
    });
    menu.addEventListener("keydown", (e) => {
      const l = links();
      const i = l.indexOf(document.activeElement);
      if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
        e.preventDefault();
        const n = e.key === "Home" ? 0
          : e.key === "End" ? l.length - 1
          : (i + (e.key === "ArrowDown" ? 1 : -1) + l.length) % l.length;
        l[n]?.focus();
      }
    });
    root.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.classList.contains("is-open")) {
        open(false);
        button.focus();
      }
    });
    document.addEventListener("click", (e) => {
      if (!root.contains(e.target)) open(false);
    });
    // On narrow screens the open menu is a bottom sheet; the dimmed backdrop
    // is the switcher's own ::before, so a tap on it targets the root.
    root.addEventListener("click", (e) => {
      if (e.target === root && menu.classList.contains("is-open")) {
        e.preventDefault();
        open(false);
      }
    });
    root.addEventListener("focusout", (e) => {
      if (e.relatedTarget && !root.contains(e.relatedTarget)) open(false);
    });
  });
}
