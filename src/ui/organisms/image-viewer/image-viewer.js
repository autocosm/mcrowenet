// Rich text image viewer ("zoom mode") for case study pages.
//
// Ported from two pieces of Webflow custom code that worked together:
//   - Projects Template > page settings > Custom Code > footer: the viewer
//     (reference/webflow/case-template-page-footer.js, second half)
//   - Projects Template embed 3: image groups, i.e. Previous/Next, dots and
//     swipe between consecutive images (reference/webflow/case-template-e3.js)
//
// Every image in rich text (.w-richtext img) that isn't inside a link
// becomes a button: click, Enter or Space opens it full screen. In the viewer:
//   zoom      +/- buttons, slider, wheel/trackpad, pinch, double-click/tap,
//             keys + - 0 (fit)
//   pan       drag when zoomed in
//   close     × button, Esc, or a click on the dark backdrop
//   groups    a run of image figures with no caption between them (the last
//             one may have a caption) is a group: arrows, dots, ← → keys and
//             horizontal swipe move between its images
//
// Styles: css/pages/case-study-chrome.css (viewer) and css/pages/case-study.css
// (group arrows, dots, grouped figures).

const SELECTOR = ".w-richtext img";

// Zoom levels are relative to "fit": 1 = fitted, 2.5 = 250% of fitted size.
const MIN_ZOOM = 0.25;
const MAX_ZOOM = 4;
const BUTTON_ZOOM_STEP = 0.25;
const WHEEL_ZOOM_STEP = 0.12;
const DOUBLE_TAP_ZOOM = 2.5;

// iOS Safari doesn't send dblclick reliably, so double taps are detected here.
const DOUBLE_TAP_DELAY = 320;
const DOUBLE_TAP_DISTANCE = 34;
const DRAG_THRESHOLD = 6;

// Group paging animation.
const PAGE_EASE = "cubic-bezier(.22,1,.36,1)";
const PAGE_DURATION = 340;

const calm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const chevron = (dir) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${dir < 0 ? "M14.5 5.5 8 12l6.5 6.5" : "M9.5 5.5 16 12l-6.5 6.5"}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

let viewer, stage, image, closeButton, slider, zoomValue, caption, prevButton, nextButton, dots;

// Zoom and pointer state.
let fitScale = 1;
let scale = 1;
let translateX = 0;
let translateY = 0;
let dragging = false;
let pointerMoved = false;
let pointerStartX = 0;
let pointerStartY = 0;
let translationStartX = 0;
let translationStartY = 0;
let activePointerId = null;
let previousFocus = null;
let lastTapTime = 0;
let lastTapX = 0;
let lastTapY = 0;
let wheelTimer = null;
const activePointers = new Map();
let pinching = false;
let pinchStartDistance = 0;
let pinchStartScale = 1;
let pinchAnchorX = 0;
let pinchAnchorY = 0;

// Groups: arrays of <img>, each with a .caption.
let groups = [];
let current = null; // { g, i } while a grouped image is open
let paging = false;
let swallowClicksUntil = 0;

const isOpen = () => viewer?.classList.contains("is-open");
const relativeZoom = () => (fitScale ? scale / fitScale : 1);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ------------------------------------------------------------------ build

function build() {
  if (viewer) return;
  viewer = document.createElement("div");
  viewer.className = "rte-image-viewer";
  viewer.setAttribute("role", "dialog");
  viewer.setAttribute("aria-modal", "true");
  viewer.setAttribute("aria-hidden", "true");
  viewer.setAttribute("aria-label", "Image viewer");
  viewer.innerHTML = `
    <div class="rte-image-viewer__stage">
      <img class="rte-image-viewer__image" alt="" draggable="false">
    </div>
    <button class="rte-image-viewer__close" type="button" aria-label="Close image viewer">×</button>
    <button class="rte-image-viewer__nav is-prev" type="button" aria-label="Previous image">${chevron(-1)}</button>
    <button class="rte-image-viewer__nav is-next" type="button" aria-label="Next image">${chevron(1)}</button>
    <div class="rte-image-viewer__footer">
      <div class="rte-image-viewer__controls">
        <button class="rte-image-viewer__control rte-image-viewer__zoom-out" type="button" aria-label="Zoom out">−</button>
        <input class="rte-image-viewer__slider" type="range" min="25" max="400" step="5" value="100" aria-label="Zoom level">
        <button class="rte-image-viewer__control rte-image-viewer__zoom-in" type="button" aria-label="Zoom in">+</button>
        <span class="rte-image-viewer__value" aria-live="polite">100%</span>
        <button class="rte-image-viewer__control rte-image-viewer__fit" type="button">Fit</button>
      </div>
      <div class="rte-image-viewer__dots" role="group"></div>
      <div class="rte-image-viewer__caption"></div>
    </div>`;
  document.body.append(viewer);

  const $ = (s) => viewer.querySelector(s);
  stage = $(".rte-image-viewer__stage");
  image = $(".rte-image-viewer__image");
  closeButton = $(".rte-image-viewer__close");
  slider = $(".rte-image-viewer__slider");
  zoomValue = $(".rte-image-viewer__value");
  caption = $(".rte-image-viewer__caption");
  prevButton = $(".rte-image-viewer__nav.is-prev");
  nextButton = $(".rte-image-viewer__nav.is-next");
  dots = $(".rte-image-viewer__dots");

  bindViewer();
  bindSwipe();
  bindDocument();
}

// ------------------------------------------------------------------ zoom

function renderTransform() {
  image.style.transform = `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`;
  const percent = Math.round(relativeZoom() * 100);
  slider.value = clamp(percent, 25, 400);
  zoomValue.textContent = `${percent}%`;
  const zoomed = relativeZoom() > 1.01;
  image.classList.toggle("is-zoomed", zoomed);
  stage.classList.toggle("is-pannable", zoomed);
}

function calculateFitScale() {
  if (!image.naturalWidth || !image.naturalHeight) return 1;
  const s = getComputedStyle(stage);
  const w = Math.max(1, stage.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight));
  const h = Math.max(1, stage.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom));
  // Don't upscale a small image just because the screen has room.
  return Math.min(w / image.naturalWidth, h / image.naturalHeight, 1);
}

function fitImage() {
  fitScale = calculateFitScale();
  scale = fitScale;
  translateX = 0;
  translateY = 0;
  renderTransform();
}

function setRelativeZoom(zoom) {
  zoom = clamp(zoom, MIN_ZOOM, MAX_ZOOM);
  scale = fitScale * zoom;
  if (zoom <= 1.001) {
    translateX = 0;
    translateY = 0;
  }
  renderTransform();
}

const zoomBy = (amount) => setRelativeZoom(relativeZoom() + amount);

// Discrete jumps (double-click, Fit) animate with the CSS transition. Safari
// needs a frame to see the current transform before it changes.
function animateZoomTo(zoom) {
  image.classList.remove("is-interacting");
  requestAnimationFrame(() => requestAnimationFrame(() => setRelativeZoom(zoom)));
}

function toggleInspectionZoom() {
  if (relativeZoom() > 1.05) {
    translateX = 0;
    translateY = 0;
    animateZoomTo(1);
  } else {
    animateZoomTo(DOUBLE_TAP_ZOOM);
  }
}

// ------------------------------------------------------------------ pinch

function twoPointers() {
  const points = [...activePointers.values()];
  return points.length >= 2 ? points.slice(0, 2) : null;
}

function stageCenter() {
  const r = stage.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function beginPinch() {
  const pair = twoPointers();
  if (!pair) return;
  const [a, b] = pair;
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  pinching = true;
  dragging = false;
  pointerMoved = true;
  stage.classList.remove("is-dragging");
  image.classList.add("is-interacting");
  pinchStartDistance = Math.hypot(b.x - a.x, b.y - a.y);
  pinchStartScale = scale;
  // The image-space point under the fingers, so it stays under them.
  const c = stageCenter();
  pinchAnchorX = (mid.x - c.x - translateX) / Math.max(scale, 0.0001);
  pinchAnchorY = (mid.y - c.y - translateY) / Math.max(scale, 0.0001);
}

function updatePinch() {
  const pair = pinching && twoPointers();
  if (!pair || pinchStartDistance <= 0) return;
  const [a, b] = pair;
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const ratio = Math.hypot(b.x - a.x, b.y - a.y) / pinchStartDistance;
  scale = clamp(pinchStartScale * ratio, fitScale * MIN_ZOOM, fitScale * MAX_ZOOM);
  const c = stageCenter();
  translateX = mid.x - c.x - pinchAnchorX * scale;
  translateY = mid.y - c.y - pinchAnchorY * scale;
  if (relativeZoom() <= 1.001) {
    translateX = 0;
    translateY = 0;
  }
  renderTransform();
}

function endPinchIfNeeded() {
  if (pinching && activePointers.size < 2) {
    pinching = false;
    requestAnimationFrame(() => image.classList.remove("is-interacting"));
  }
}

// ------------------------------------------------------------------ open / close

function captionFor(img) {
  const fig = img.closest("figure");
  const text = (fig?.querySelector("figcaption") || img.parentElement?.querySelector("figcaption"))?.textContent.trim();
  return text || img.getAttribute("title") || "";
}

function setCaption(img) {
  caption.textContent = "";
  // Before/after proxies get an eyebrow label ("BEFORE") ahead of the caption.
  if (img.dataset.baLabel) {
    const label = document.createElement("span");
    label.className = "ba-compare_zoom-label";
    label.textContent = img.dataset.baLabel;
    caption.append(label, img.dataset.baCaption || "");
    return;
  }
  const g = groupOf(img);
  caption.textContent = captionFor(img) || (g ? groups[g.g].caption : "");
}

function resetState() {
  translateX = 0;
  translateY = 0;
  scale = 1;
  fitScale = 1;
  dragging = false;
  pointerMoved = false;
  activePointerId = null;
  lastTapTime = 0;
  activePointers.clear();
  pinching = false;
  pinchStartDistance = 0;
}

/** Open the viewer on a rich text image (or move to another one in place). */
export function openImage(img) {
  build();
  const wasOpen = isOpen();
  previousFocus = wasOpen ? img : document.activeElement;

  // currentSrc is whichever responsive source the browser actually chose.
  image.src = img.currentSrc || img.src;
  image.alt = img.alt || "";
  setCaption(img);
  resetState();
  image.classList.remove("is-interacting");

  viewer.classList.add("is-open");
  viewer.setAttribute("aria-hidden", "false");
  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";

  if (image.complete && image.naturalWidth) requestAnimationFrame(() => requestAnimationFrame(fitImage));
  else image.addEventListener("load", fitImage, { once: true });

  updateGroupUi(img);
  // The viewer fades in through a visibility transition, so the button may
  // not be focusable yet in this frame.
  if (!wasOpen) {
    closeButton.focus();
    if (document.activeElement !== closeButton) {
      requestAnimationFrame(() => requestAnimationFrame(() => isOpen() && closeButton.focus()));
    }
  }
}

function closeViewer() {
  if (!isOpen()) return;
  viewer.classList.remove("is-open", "is-group");
  viewer.setAttribute("aria-hidden", "true");
  document.documentElement.style.overflow = "";
  document.body.style.overflow = "";
  image.removeAttribute("src");
  image.classList.remove("is-interacting", "is-zoomed");
  stage.classList.remove("is-pannable", "is-dragging");
  resetState();
  current = null;
  if (typeof previousFocus?.focus === "function") previousFocus.focus();
  previousFocus = null;
}

// ------------------------------------------------------------------ viewer events

function bindViewer() {
  // Close on pointerup so Mobile Safari can't hand the gesture to a zoomed
  // image underneath the button. click covers the keyboard.
  closeButton.addEventListener("pointerdown", (e) => e.stopPropagation());
  closeButton.addEventListener("pointerup", (e) => {
    e.preventDefault();
    e.stopPropagation();
    closeViewer();
  });
  closeButton.addEventListener("click", (e) => {
    e.stopPropagation();
    closeViewer();
  });

  viewer.querySelector(".rte-image-viewer__zoom-in").addEventListener("click", () => zoomBy(BUTTON_ZOOM_STEP));
  viewer.querySelector(".rte-image-viewer__zoom-out").addEventListener("click", () => zoomBy(-BUTTON_ZOOM_STEP));
  viewer.querySelector(".rte-image-viewer__fit").addEventListener("click", () => animateZoomTo(1));

  // The slider is immediate, not eased.
  slider.addEventListener("pointerdown", () => image.classList.add("is-interacting"));
  slider.addEventListener("pointerup", () => image.classList.remove("is-interacting"));
  slider.addEventListener("pointercancel", () => image.classList.remove("is-interacting"));
  slider.addEventListener("input", () => setRelativeZoom(Number(slider.value) / 100));

  image.addEventListener("dblclick", (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleInspectionZoom();
  });

  image.addEventListener("pointerdown", (e) => {
    pointerMoved = false;
    if (e.pointerType !== "mouse") {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { image.setPointerCapture(e.pointerId); } catch {}
      if (activePointers.size === 2) {
        beginPinch();
        return;
      }
    }
    if (pinching) return;
    pointerStartX = e.clientX;
    pointerStartY = e.clientY;
    translationStartX = translateX;
    translationStartY = translateY;
    activePointerId = e.pointerId;
    if (relativeZoom() > 1.01) {
      dragging = true;
      image.classList.add("is-interacting");
      stage.classList.add("is-dragging");
      try { image.setPointerCapture(e.pointerId); } catch {}
    }
  });

  image.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" && activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size >= 2) {
        if (!pinching) beginPinch();
        updatePinch();
        return;
      }
    }
    if (pinching || !dragging || e.pointerId !== activePointerId) return;
    const dx = e.clientX - pointerStartX;
    const dy = e.clientY - pointerStartY;
    if (Math.abs(dx) > DRAG_THRESHOLD || Math.abs(dy) > DRAG_THRESHOLD) pointerMoved = true;
    if (!pointerMoved) return;
    translateX = translationStartX + dx;
    translateY = translationStartY + dy;
    renderTransform();
  });

  image.addEventListener("pointerup", (e) => {
    const wasPinching = pinching;
    if (e.pointerType !== "mouse") {
      activePointers.delete(e.pointerId);
      endPinchIfNeeded();
    }
    if (wasPinching) {
      dragging = false;
      pointerMoved = true;
      activePointerId = null;
      stage.classList.remove("is-dragging");
      lastTapTime = 0;
      return;
    }
    const wasMoved = pointerMoved;
    dragging = false;
    stage.classList.remove("is-dragging");
    image.classList.remove("is-interacting");
    activePointerId = null;

    // Mouse double-click is the dblclick handler; a drag isn't a tap.
    if (e.pointerType === "mouse") return;
    if (wasMoved || Date.now() < swallowClicksUntil) {
      lastTapTime = 0;
      return;
    }
    const now = performance.now();
    const isDoubleTap =
      lastTapTime > 0 &&
      now - lastTapTime <= DOUBLE_TAP_DELAY &&
      Math.hypot(e.clientX - lastTapX, e.clientY - lastTapY) <= DOUBLE_TAP_DISTANCE;
    if (isDoubleTap) {
      e.preventDefault();
      e.stopPropagation();
      lastTapTime = 0;
      toggleInspectionZoom();
    } else {
      lastTapTime = now;
      lastTapX = e.clientX;
      lastTapY = e.clientY;
    }
  });

  image.addEventListener("pointercancel", (e) => {
    activePointers.delete(e.pointerId);
    endPinchIfNeeded();
    dragging = false;
    pointerMoved = false;
    activePointerId = null;
    lastTapTime = 0;
    stage.classList.remove("is-dragging");
    if (!pinching) image.classList.remove("is-interacting");
  });

  // Wheel/trackpad: no easing while the input is moving.
  stage.addEventListener("wheel", (e) => {
    if (!isOpen()) return;
    e.preventDefault();
    image.classList.add("is-interacting");
    zoomBy(e.deltaY < 0 ? WHEEL_ZOOM_STEP : -WHEEL_ZOOM_STEP);
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => image.classList.remove("is-interacting"), 120);
  }, { passive: false });

  // Clicking the image does nothing; clicking the exposed backdrop closes.
  stage.addEventListener("click", (e) => {
    if (e.target === stage) closeViewer();
  });

  for (const [button, dir] of [[prevButton, -1], [nextButton, 1]]) {
    button.addEventListener("pointerdown", (e) => e.stopPropagation());
    button.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      go(dir, true);
    });
  }

  // Keep the current zoom level when the fit baseline changes.
  const refit = () => {
    if (!isOpen()) return;
    const zoom = relativeZoom();
    fitScale = calculateFitScale();
    scale = fitScale * zoom;
    renderTransform();
  };
  window.addEventListener("resize", refit);
  // Safari needs a moment to settle the viewport after rotation.
  window.addEventListener("orientationchange", () => setTimeout(refit, 120));
}

function bindDocument() {
  document.addEventListener("click", (e) => {
    const img = e.target.closest?.(SELECTOR);
    if (!img || img.closest("a") || img.dataset.rteZoomable !== "true") return;
    openImage(img);
  });

  document.addEventListener("keydown", (e) => {
    const img = e.target.matches?.(SELECTOR) ? e.target : null;
    if (img && img.dataset.rteZoomable === "true" && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      openImage(img);
      return;
    }
    if (!isOpen()) return;
    switch (e.key) {
      case "Escape":
        e.preventDefault();
        closeViewer();
        break;
      case "+":
      case "=":
        e.preventDefault();
        zoomBy(BUTTON_ZOOM_STEP);
        break;
      case "-":
        e.preventDefault();
        zoomBy(-BUTTON_ZOOM_STEP);
        break;
      case "0":
        e.preventDefault();
        fitImage();
        break;
      case "ArrowRight":
      case "ArrowLeft":
        if (!current || e.target.matches?.("input")) break;
        e.preventDefault();
        go(e.key === "ArrowRight" ? 1 : -1, false);
        break;
    }
  });
}

// ------------------------------------------------------------------ groups

function groupOf(img) {
  const g = img.dataset.group;
  return g != null && groups[+g] ? { g: +g, i: +img.dataset.groupIndex } : null;
}

const hasNeighbor = (d) => current && current.i + d >= 0 && current.i + d < groups[current.g].length;

function updateGroupUi(img, refocus = null) {
  current = groupOf(img);
  viewer.classList.toggle("is-group", Boolean(current));
  if (!current) return;
  const { g, i } = current;
  const n = groups[g].length;
  dots.setAttribute("aria-label", `Image ${i + 1} of ${n}`);
  dots.innerHTML = groups[g]
    .map((_, k) => `<button type="button" class="rte-image-viewer__dot${k === i ? " is-current" : ""}" data-k="${k}" aria-label="Image ${k + 1} of ${n}"${k === i ? ' aria-current="true"' : ""}></button>`)
    .join("");
  for (const dot of dots.children) {
    dot.addEventListener("pointerdown", (e) => e.stopPropagation());
    dot.addEventListener("click", (e) => {
      e.stopPropagation();
      jump(Number(dot.dataset.k), true);
    });
  }
  prevButton.disabled = i === 0;
  nextButton.disabled = i === n - 1;
  if (refocus === "prev") (prevButton.disabled ? nextButton : prevButton).focus();
  else if (refocus === "next") (nextButton.disabled ? prevButton : nextButton).focus();
  else if (refocus === "dot") dots.querySelector(".is-current")?.focus();
}

// The outgoing image: a fixed-position copy that slides away and fades.
function slideOut(dir) {
  const r = image.getBoundingClientRect();
  if (!r.width) return;
  const ghost = image.cloneNode(false);
  ghost.className = "rte-image-viewer__ghost";
  ghost.setAttribute("aria-hidden", "true");
  ghost.alt = "";
  ghost.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;transform:none;translate:0 0;transition:translate ${PAGE_DURATION}ms ${PAGE_EASE},opacity ${PAGE_DURATION}ms ease`;
  viewer.append(ghost);
  void ghost.offsetWidth;
  ghost.style.translate = `${(dir > 0 ? -1 : 1) * innerWidth * 0.9}px 0`;
  ghost.style.opacity = ".4";
  setTimeout(() => ghost.remove(), PAGE_DURATION + 60);
}

// The incoming image starts off screen and slides into place once loaded.
function slideIn(dir) {
  let done = false;
  image.classList.add("is-paging-in");
  image.style.transition = "none";
  image.style.translate = `${(dir > 0 ? 1 : -1) * innerWidth * 0.9}px 0`;
  const run = () => {
    if (done) return;
    done = true;
    void image.offsetWidth;
    image.style.transition = "";
    image.style.translate = "0px 0px";
    setTimeout(() => {
      image.classList.remove("is-paging-in");
      image.style.translate = "";
      paging = false;
    }, PAGE_DURATION + 40);
  };
  if (image.complete && image.naturalWidth) run();
  else {
    image.addEventListener("load", run, { once: true });
    setTimeout(run, 1200);
  }
}

function jump(k, keepFocus) {
  if (!current || paging) return;
  const group = groups[current.g];
  if (k < 0 || k >= group.length || k === current.i) return;
  const dir = k > current.i ? 1 : -1;
  const focused = document.activeElement;
  const refocus = !keepFocus ? null
    : focused === prevButton ? "prev"
    : focused === nextButton ? "next"
    : focused?.classList.contains("rte-image-viewer__dot") ? "dot"
    : null;
  const target = group[k];
  if (!calm()) {
    paging = true;
    slideOut(dir);
  }
  openImage(target);
  updateGroupUi(target, refocus);
  if (!calm()) slideIn(dir);
  else image.style.translate = "";
}

const go = (d, keepFocus) => current && jump(current.i + d, keepFocus);

function settleSwipe() {
  if (!image.style.translate) return;
  image.style.transition = calm() ? "none" : `translate 240ms ${PAGE_EASE}`;
  image.style.translate = "0px 0px";
  setTimeout(() => {
    image.style.transition = "";
    image.style.translate = "";
  }, calm() ? 0 : 260);
}

// Horizontal swipe between grouped images. A zoomed image pans instead,
// unless it's already at the edge in the swipe direction.
function bindSwipe() {
  let tracking = false;
  let down = 0;
  let multi = false;
  let drag = false;
  let zoomed = false;
  let edgeLeft = false;
  let edgeRight = false;
  let sx = 0;
  let sy = 0;
  let st = 0;

  viewer.addEventListener("click", (e) => {
    if (Date.now() < swallowClicksUntil) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  viewer.addEventListener("pointerdown", (e) => {
    if (!current || paging || e.target.closest?.("button, input")) return;
    tracking = true;
    down++;
    if (down > 1) {
      multi = true;
      settleSwipe();
      return;
    }
    multi = false;
    drag = false;
    sx = e.clientX;
    sy = e.clientY;
    st = Date.now();
    const r = image.getBoundingClientRect();
    zoomed = image.classList.contains("is-zoomed") || r.width > innerWidth + 2;
    edgeRight = r.right <= innerWidth + 2;
    edgeLeft = r.left >= -2;
  }, true);

  viewer.addEventListener("pointermove", (e) => {
    if (!tracking || !current || paging || down !== 1 || multi || zoomed) return;
    const mx = e.clientX - sx;
    const my = e.clientY - sy;
    if (!drag) {
      if (Math.abs(mx) > 8 && Math.abs(mx) > Math.abs(my) * 1.2) drag = true;
      else return;
    }
    const d = mx < 0 ? 1 : -1;
    image.style.transition = "none";
    image.style.translate = `${hasNeighbor(d) ? mx : mx * 0.3}px 0`;
  }, true);

  viewer.addEventListener("pointerup", (e) => {
    if (!tracking || !current) {
      down = 0;
      tracking = false;
      return;
    }
    down = Math.max(0, down - 1);
    if (down > 0) return;
    tracking = false;
    if (multi) {
      settleSwipe();
      return;
    }
    const mx = e.clientX - sx;
    const my = e.clientY - sy;
    const fast = Date.now() - st < 300;
    const swipe = Math.abs(mx) >= (fast ? 40 : 72) && Math.abs(mx) > Math.abs(my) * 1.2;
    if (swipe || drag) swallowClicksUntil = Date.now() + 400;
    if (!swipe) {
      if (drag) settleSwipe();
      return;
    }
    const d = mx < 0 ? 1 : -1;
    if (zoomed && !(d > 0 ? edgeRight : edgeLeft)) return;
    if (!hasNeighbor(d)) {
      settleSwipe();
      return;
    }
    go(d, false);
  }, true);

  viewer.addEventListener("pointercancel", () => {
    down = 0;
    tracking = false;
    multi = true;
    settleSwipe();
  }, true);
}

// ------------------------------------------------------------------ preparing images

const isImageFigure = (el) =>
  el?.tagName === "FIGURE" && el.classList.contains("w-richtext-figure-type-image") && el.querySelector("img");
const figureCaption = (fig) => {
  const c = fig.querySelector("figcaption");
  return c && c.textContent.trim() ? c : null;
};

// Linked images keep their link. The before/after slider's own images are
// zoomed through its hidden proxy figures instead (ui/rich-text.js).
function prepareImage(img) {
  if (img.closest("a, .ba-compare") || img.dataset.rteZoomable === "true") return;
  img.dataset.rteZoomable = "true";
  img.tabIndex = 0;
  img.setAttribute("role", "button");
  img.setAttribute("aria-label", img.alt ? `Enlarge image: ${img.alt}` : "Enlarge image");
}

// A run of image figures directly inside one rich text block, ended by a
// figure with a caption or by anything that isn't an image figure.
function findGroups(root) {
  groups = [];
  for (const rt of root.querySelectorAll(".case-prose")) {
    let run = [];
    const flush = () => {
      if (run.length > 1) groups.push(run);
      run = [];
    };
    for (const el of rt.children) {
      if (!isImageFigure(el)) {
        flush();
        continue;
      }
      run.push(el);
      if (figureCaption(el)) flush();
    }
    flush();
  }

  groups = groups.map((figures, gi) => {
    const imgs = figures.map((fig, i) => {
      fig.classList.add("is-grouped");
      fig.classList.toggle("is-group-first", i === 0);
      fig.classList.toggle("is-group-last", i === figures.length - 1);
      const img = fig.querySelector("img");
      img.dataset.group = gi;
      img.dataset.groupIndex = i;
      if (img.dataset.rteZoomable === "true") {
        const label = img.alt ? `Enlarge image: ${img.alt}` : "Enlarge image";
        img.setAttribute("aria-label", `${label} (${i + 1} of ${figures.length})`);
      }
      return img;
    });
    imgs.caption = figureCaption(figures[figures.length - 1])?.textContent.trim() || "";
    return imgs;
  });
}

/** Make rich text images under `root` zoomable. Call after rendering. */
export function initImageViewer(root = document) {
  root.querySelectorAll(SELECTOR).forEach(prepareImage);
  findGroups(root);
  build();
}
