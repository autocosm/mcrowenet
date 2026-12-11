// "On this page" subnav: marks the section in view as current, keeps that
// link scrolled into view on narrow screens, and drives the reading-progress
// bar from the [data-read-target] article (case studies).

const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function initSubnav() {
  const list = document.querySelector("[data-subnav]");
  if (!list) return;
  const links = [...list.querySelectorAll('a[href^="#"]')];
  const byId = new Map();
  const targets = links
    .map((a) => {
      const t = document.getElementById(a.getAttribute("href").slice(1));
      if (t) byId.set(t.id, a);
      return t;
    })
    .filter(Boolean);

  function center(a) {
    if (list.scrollWidth <= list.clientWidth + 1) return;
    const lr = list.getBoundingClientRect();
    const ar = a.getBoundingClientRect();
    let left = list.scrollLeft + (ar.left - lr.left) - (list.clientWidth - ar.width) / 2;
    left = Math.max(0, Math.min(left, list.scrollWidth - list.clientWidth));
    if (Math.abs(left - list.scrollLeft) > 2) list.scrollTo({ left, behavior: calm ? "instant" : "smooth" });
  }

  function setCurrent(id) {
    for (const a of links) {
      const on = byId.get(id) === a;
      a.classList.toggle("is-current", on);
      if (on) {
        a.setAttribute("aria-current", "location");
        center(a);
      } else {
        a.removeAttribute("aria-current");
      }
    }
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)),
      { rootMargin: "-30% 0px -60% 0px" },
    );
    targets.forEach((t) => io.observe(t));
  }

  const nav = list.closest(".subnav_component");
  const article = document.querySelector("[data-read-target]");
  if (nav && article) {
    let queued = false;
    const progress = () => {
      const r = article.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.35 - r.top) / Math.max(1, r.height - vh * 0.5)));
      nav.style.setProperty("--read", p.toFixed(3));
      queued = false;
    };
    window.addEventListener("scroll", () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(progress);
      }
    }, { passive: true });
    progress();
  }
}
