// "On this page" subnav: marks the section in view as current, keeps that
// link scrolled into view on narrow screens, and drives the reading-progress
// bar from the [data-read-target] article (case studies). A click on a link
// scrolls smoothly to its section, aiming at where it is on every frame, so
// images and embeds above it that load on the way can't leave it short.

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

  // Jump to a section with one smooth scroll. The destination is measured
  // again on every frame, so content above it that grows while it loads
  // (images, embeds) bends the path instead of leaving the scroll short and
  // snapping later. After landing, it holds the section in place for a
  // moment. Any input from the reader (wheel, touch, keys) hands the scroll back.
  let hold = 0;
  let landing = "";
  const release = () => {
    cancelAnimationFrame(hold);
    hold = 0;
    landing = "";
  };
  for (const type of ["wheel", "touchstart", "keydown", "pointerdown"]) {
    window.addEventListener(type, release, { passive: true });
  }
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  function jump(target) {
    release();
    landing = target.id;
    const dest = () => window.scrollY + target.getBoundingClientRect().top - (parseFloat(getComputedStyle(target).scrollMarginTop) || 0) - scrollPad();
    const from = window.scrollY;
    const duration = calm ? 0 : Math.min(1100, Math.max(450, Math.abs(dest() - from) * 0.12));
    const start = performance.now();
    const settle = start + duration + 1500;
    const tick = (now) => {
      const p = duration ? Math.min(1, (now - start) / duration) : 1;
      const y = from + (dest() - from) * ease(p);
      if (Math.abs(y - window.scrollY) > 0.5) window.scrollTo({ top: y, behavior: "instant" });
      if (p === 1) setCurrent(target.id);
      if (p === 1 && now > settle) return release();
      hold = requestAnimationFrame(tick);
    };
    hold = requestAnimationFrame(tick);
  }
  const scrollPad = () => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;

  list.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const target = document.getElementById(a.getAttribute("href").slice(1));
    if (!target) return;
    e.preventDefault();
    history.pushState(null, "", a.getAttribute("href"));
    // Start loading the images on the way, so they settle sooner.
    for (const img of document.querySelectorAll('img[loading="lazy"]')) {
      if (img.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING) img.loading = "eager";
    }
    setCurrent(target.id);
    jump(target);
  });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && !landing && setCurrent(e.target.id)),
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
