// Case study hero carousel: the three Projects carousel images, each in a
// phone or browser frame, with a segmented progress pager, count,
// pause/play and previous/next. Ported from the Webflow Projects template
// embed (refs/webflow/case-template-e7.js); styles are in
// css/pages/case-hero.css.
//
// - Slide 1 is the mobile image, slide 2 the desktop image, slide 3 either,
//   from the CMS orientation toggle (data-orient on the slide).
// - Each slide shows for DWELL ms. A phone screen starts at the top and
//   eases down to the bottom of its (tall) screenshot, and its dwell grows
//   with the distance, between 6.5 and 12 seconds.
// - Then the next slide swipes in; after the last it starts again at 1.
// - The progress bar is the timer (a Web Animation); the phone's scroll
//   position is read from it every frame, so pausing freezes both.
// - Pauses on hover or focus, when scrolled out of view, when the tab is
//   hidden, or with the pause button. Arrow keys and swipes move slides.
// - With reduced motion: no autoplay, no scrolling (the phone screen
//   scrolls by hand instead), and slides change without the swipe.
// - Animated slides (img[data-anim], a GIF with a still as its src) show
//   the still until they are active. Then the GIF plays from its first
//   frame (a fresh blob URL restarts it) and the slide stays up for the
//   GIF's length (data-dwell, from the build). Leaving the slide, or reduced
//   motion, puts the still back. GIFs are fetched once, after page load.

const DWELL = 5200;
const ICON = {
  prev: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10.4 2.6 5 8l5.4 5.4 1.1-1.1L7.2 8l4.3-4.3z"/></svg>',
  next: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.6 2.6 11 8l-5.4 5.4-1.1-1.1L8.8 8 4.5 3.7z"/></svg>',
  pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 3h3v10H4zM9 3h3v10H9z"/></svg>',
  play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.5v11l9-5.5z"/></svg>',
};

function el(tag, cls, inner) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (inner) n.innerHTML = inner;
  return n;
}

export function initHeroCarousel(root = document) {
  const sec = root.querySelector('[data-hero="band"]');
  const stage = sec?.querySelector("[data-hero-carousel]");
  if (!stage) return;
  const vp = stage.querySelector(".case-stage_viewport");

  // Drop slides whose image field is empty.
  const slides = [...stage.querySelectorAll(".case-slide")].filter((s) => {
    const ok = !!s.querySelector("img")?.getAttribute("src");
    if (!ok) s.remove();
    return ok;
  });
  if (!slides.length) {
    sec.removeAttribute("data-hero");
    return;
  }

  const n = slides.length;
  let i = 0;
  let paused = false;
  let hover = false;
  let seen = true;
  let busy = false;
  let prog = null;
  let raf = 0;
  let runId = 0;
  const blobs = new Map();
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const canAnim = typeof document.body.animate === "function";

  slides.forEach((s, k) => {
    const im = s.querySelector("img");
    const orient = (im.dataset.orient || s.dataset.orient || "").toLowerCase();
    s.dataset.frame = orient.includes("desk") ? "desktop" : "mobile";
    s.setAttribute("role", "group");
    s.setAttribute("aria-roledescription", "slide");
    s.setAttribute("aria-label", `${k + 1} of ${n}`);
    const cap = s.querySelector(".case-slide_caption");
    if (cap && !cap.textContent.trim()) cap.remove();
    if (im.dataset.anim) im.dataset.still = im.getAttribute("src");
    im.draggable = false;
    im.loading = "eager";
    s.classList.toggle("is-active", k === 0);
    if (k) {
      s.setAttribute("aria-hidden", "true");
      s.inert = true;
    }
  });

  const live = el("div", "case-stage_sr");
  live.setAttribute("aria-live", "polite");
  stage.append(live);

  const segs = [];
  let ctr = null;
  let count = null;
  let pp = null;
  if (n > 1) {
    ctr = el("div", "case-stage_controls");
    const segList = el("div", "case-stage_segs");
    slides.forEach((s, k) => {
      const b = el("button", "case-stage_seg", "<i><b></b></i>");
      b.type = "button";
      b.setAttribute("aria-label", `Show screen ${k + 1} of ${n}`);
      b.addEventListener("click", () => go(k, k > i ? 1 : -1, true));
      segs.push(b);
      segList.append(b);
    });
    count = el("span", "case-stage_count");
    count.setAttribute("aria-hidden", "true");
    pp = el("button", "case-stage_btn");
    const prev = el("button", "case-stage_btn", ICON.prev);
    const next = el("button", "case-stage_btn", ICON.next);
    pp.type = prev.type = next.type = "button";
    prev.setAttribute("aria-label", "Previous screen");
    next.setAttribute("aria-label", "Next screen");
    prev.addEventListener("click", () => go(i - 1, -1, true));
    next.addEventListener("click", () => go(i + 1, 1, true));
    pp.addEventListener("click", () => {
      paused = !paused;
      sync();
      hold();
    });
    ctr.append(segList, count, pp, prev, next);
    stage.append(ctr);
  }

  const stopped = () => paused || hover || !seen || document.hidden;

  function sync() {
    stage.classList.toggle("is-paused", stopped());
    stage.classList.toggle("is-still", still.matches);
    if (pp) {
      pp.innerHTML = paused ? ICON.play : ICON.pause;
      pp.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
      pp.hidden = still.matches;
    }
    segs.forEach((b, k) => {
      b.classList.toggle("is-done", k < i || (still.matches && k === i));
      b.setAttribute("aria-current", k === i ? "true" : "false");
    });
    if (count) count.textContent = `${i + 1} / ${n}`;
  }

  function hold() {
    if (!prog || prog.playState === "finished") return;
    if (stopped()) prog.pause();
    else prog.play();
  }

  // How far a phone screenshot can scroll inside its screen.
  function travel(s) {
    const screen = s.querySelector(".case-device_screen");
    const im = s.querySelector("img");
    return Math.max(0, Math.round(im.offsetHeight - screen.clientHeight));
  }

  // Fetch an animated slide's GIF once; resolves to a Blob or null.
  function gifBlob(im) {
    let p = blobs.get(im);
    if (!p) {
      p = fetch(im.dataset.anim)
        .then((r) => (r.ok ? r.blob() : null))
        .catch(() => null);
      blobs.set(im, p);
    }
    return p;
  }

  // Start the GIF from its first frame; resolves true once it shows.
  function playGif(im) {
    return gifBlob(im).then(
      (b) =>
        new Promise((res) => {
          if (!b) return res(false);
          if (im._gif) URL.revokeObjectURL(im._gif);
          im._gif = URL.createObjectURL(b);
          im.onload = () => res(true);
          im.onerror = () => res(false);
          im.src = im._gif;
        }),
    );
  }

  function stillGif(s) {
    const im = s.querySelector("img[data-anim]");
    if (!im || !im._gif) return;
    im.src = im.dataset.still;
    URL.revokeObjectURL(im._gif);
    im._gif = null;
  }

  function stopTimer() {
    runId++;
    cancelAnimationFrame(raf);
    if (prog) {
      prog.onfinish = null;
      prog.cancel();
      prog = null;
    }
  }

  function run() {
    stopTimer();
    const s = slides[i];
    const screen = s.querySelector(".case-device_screen");
    if (screen) screen.scrollTop = 0;
    if (still.matches || !canAnim) {
      stillGif(s);
      return;
    }

    const gif = s.querySelector("img[data-anim]");
    if (gif) {
      const id = runId;
      playGif(gif).then((ok) => {
        if (id === runId) time(ok ? Number(gif.dataset.dwell) + 400 || DWELL : DWELL, 0, screen);
      });
      return;
    }

    let dwell = DWELL;
    let d = 0;
    if (s.dataset.frame === "mobile") {
      const im = s.querySelector("img");
      if (!(im.complete && im.naturalWidth)) {
        im.addEventListener("load", () => slides[i] === s && run(), { once: true });
      }
      d = travel(s);
      if (d > 8) dwell = Math.min(12000, Math.max(6500, 1800 + d * 9));
      else d = 0;
    }
    time(dwell, d, screen);
  }

  // The progress bar is the slide's timer; d is how far a phone screen scrolls.
  function time(dwell, d, screen) {
    const bar = segs[i] ? segs[i].querySelector("b") : live;
    prog = bar.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
      duration: dwell,
      easing: "linear",
      fill: "forwards",
    });
    prog.onfinish = () => (n > 1 ? go(i + 1, 1, false) : run());

    if (d) {
      // Hold at the top for 1.1s, ease to the bottom, rest there ~0.8s.
      const p = prog;
      const span = dwell - 1900;
      const frame = () => {
        if (prog !== p) return;
        const t = (p.currentTime || 0) - 1100;
        const k = Math.min(1, Math.max(0, t / span));
        const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
        screen.scrollTop = d * e;
        if (p.playState !== "finished") raf = requestAnimationFrame(frame);
      };
      frame();
    }
    hold();
  }

  function go(target, dir, user) {
    if (busy || n < 2) return;
    const k = (target + n) % n;
    if (k === i) return;
    const cur = slides[i];
    const nxt = slides[k];
    const quick = still.matches;
    busy = !quick;
    stopTimer();

    // Park the next slide off to one side, then swipe both across.
    nxt.style.transition = "none";
    nxt.style.transform = `translate3d(${dir * 106}%,0,0)`;
    nxt.style.visibility = "visible";
    nxt.classList.add("is-moving");
    cur.classList.add("is-moving");
    void nxt.offsetWidth;
    nxt.style.transition = "";
    nxt.style.transform = "translate3d(0,0,0)";
    cur.style.transform = `translate3d(${-dir * 106}%,0,0)`;
    nxt.classList.add("is-active");
    nxt.removeAttribute("aria-hidden");
    nxt.inert = false;
    cur.setAttribute("aria-hidden", "true");
    cur.inert = true;
    setTimeout(() => nxt.classList.remove("is-moving"), quick ? 0 : 380);

    const done = () => {
      cur.classList.remove("is-active", "is-moving");
      cur.style.visibility = "";
      cur.style.transform = "";
      const screen = cur.querySelector(".case-device_screen");
      if (screen) screen.scrollTop = 0;
      stillGif(cur);
      busy = false;
    };
    if (quick) done();
    else setTimeout(done, 820);

    i = k;
    stage.classList.remove("is-intro");
    sync();
    run();
    if (user) {
      const cap = nxt.querySelector(".case-slide_caption");
      live.textContent = `Screen ${k + 1} of ${n}${cap ? `: ${cap.textContent}` : ""}`;
    }
  }

  const setHover = (on) => {
    hover = on;
    sync();
    hold();
  };
  stage.addEventListener("mouseenter", () => setHover(true));
  stage.addEventListener("mouseleave", () => setHover(false));
  stage.addEventListener("focusin", () => setHover(true));
  stage.addEventListener("focusout", (e) => {
    if (!stage.contains(e.relatedTarget)) setHover(false);
  });
  stage.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") {
      go(i + 1, 1, true);
      e.preventDefault();
    } else if (e.key === "ArrowLeft") {
      go(i - 1, -1, true);
      e.preventDefault();
    }
  });

  let x0 = null;
  vp.addEventListener("pointerdown", (e) => {
    x0 = e.clientX;
  });
  vp.addEventListener("pointerup", (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1, true);
  });

  document.addEventListener("visibilitychange", () => {
    sync();
    hold();
  });
  still.addEventListener?.("change", () => {
    sync();
    run();
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => {
        seen = entries[0].isIntersecting;
        sync();
        hold();
      },
      { threshold: 0.35 },
    ).observe(stage);
  }

  // The art band behind the stage matches the stage's height; a resize
  // restarts the current slide so the phone scroll distance is right.
  const art = sec.querySelector(".case-hero_art");
  const band = () => art?.style.setProperty("--band-h", `${Math.round(stage.offsetHeight + 12)}px`);
  let lastW = 0;
  if ("ResizeObserver" in window) {
    new ResizeObserver(() => {
      band();
      const w = vp.offsetWidth;
      if (lastW && Math.abs(w - lastW) > 2 && !busy) run();
      lastW = w;
    }).observe(vp);
  }
  band();

  stage.setAttribute("role", "region");
  stage.setAttribute("aria-roledescription", "carousel");
  stage.classList.add("is-ready", "is-intro");
  sync();
  const start = () => {
    run();
    if (!still.matches) stage.querySelectorAll("img[data-anim]").forEach(gifBlob);
  };
  if (document.readyState === "complete") start();
  else addEventListener("load", start, { once: true });
}
