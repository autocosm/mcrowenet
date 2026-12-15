// "On this page" subnav: marks the section in view as current, keeps that
// link scrolled into view on narrow screens, and drives the reading-progress
// bar from the [data-read-target] article (case studies). A click on a link
// scrolls to its section and keeps it there while images above it load
// (they can still change height: iframes, images without a known size).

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

  // Jump to a section, then hold it in place for a moment: anything above it
  // that grows while it loads would otherwise leave the jump short. Any
  // input from the reader (wheel, touch, keys) hands the scroll back.
  let hold = 0;
  const release = () => {
    cancelAnimationFrame(hold);
    hold = 0;
  };
  for (const type of ["wheel", "touchstart", "keydown", "pointerdown"]) {
    window.addEventListener(type, release, { passive: true });
  }
  function jump(target) {
    release();
    const offset = () => target.getBoundingClientRect().top - parseFloat(getComputedStyle(target).scrollMarginTop || 0) - scrollPad();
    window.scrollBy({ top: offset(), behavior: calm ? "instant" : "smooth" });
    const until = performance.now() + 2500;
    let last = window.scrollY;
    let still = 0;
    const tick = (now) => {
      if (now > until) return release();
      // Wait for the smooth scroll to settle, then correct any drift.
      if (Math.abs(window.scrollY - last) < 1) still += 1;
      else still = 0;
      last = window.scrollY;
      const off = offset();
      if (still > 3 && Math.abs(off) > 2) {
        window.scrollBy({ top: off, behavior: "instant" });
        still = 0;
      }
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
    jump(target);
    setCurrent(target.id);
  });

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
