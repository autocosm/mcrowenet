
(() => {
  const CHAPTERS = [
    { id: "section1", title: "PROBLEM" },
    { id: "section2", title: "INSIGHT" },
    { id: "section3", title: "DECISION" },
    { id: "section4", title: "GALLERY" },
    { id: "section5", title: "DELIVERY" },
    { id: "section6", title: "VALIDATION" },
    { id: "section7", title: "IMPACT" },
    { id: "section8", title: "REFLECTION" }
  ];

  const ACTIVE_OFFSET = 135;
  const REVEAL_VIEWPORT_POINT = 0.86;

  const chapterData = CHAPTERS.map(chapter => ({
    ...chapter,
    element: document.getElementById(chapter.id),
    top: 0,
    bottom: 0
  }));

  if (chapterData.some(chapter => !chapter.element)) {
    const missing = chapterData
      .filter(chapter => !chapter.element)
      .map(chapter => `#${chapter.id}`)
      .join(", ");

    console.warn(`[Chapter Nav] Navigation not created. Missing: ${missing}`);
    return;
  }

  /* ---------------------------------------------------------
     BUILD NAVIGATION
  --------------------------------------------------------- */

  const nav = document.createElement("nav");
  nav.className = "chapter-nav";
  nav.setAttribute("aria-label", "Case study chapters");

  const controlsHTML = chapterData.map((chapter, index) => `
    <li>
      <button
        class="chapter-nav__link"
        type="button"
        aria-label="Go to ${chapter.title}"
        data-chapter-index="${index}"
      >
        <span class="chapter-nav__dot" aria-hidden="true"></span>
        <span class="chapter-nav__tooltip" role="tooltip">${chapter.title}</span>
      </button>
    </li>
  `).join("");

  nav.innerHTML = `
    <div class="chapter-nav__surface">
      <div class="chapter-nav__track-area">
        <div class="chapter-nav__track" aria-hidden="true">
          <div class="chapter-nav__progress"></div>
        </div>
        <ol class="chapter-nav__chapters">${controlsHTML}</ol>
      </div>
      <div class="chapter-nav__active-label" aria-live="polite"></div>
    </div>
  `;

  document.body.appendChild(nav);

  const controls = Array.from(nav.querySelectorAll(".chapter-nav__link"));
  const activeLabel = nav.querySelector(".chapter-nav__active-label");

  let activeIndex = -1;
  let ticking = false;
  let resizeTimer = null;

  /* ---------------------------------------------------------
     MEASUREMENT
  --------------------------------------------------------- */

  function measureChapters() {
    chapterData.forEach(chapter => {
      const rect = chapter.element.getBoundingClientRect();
      chapter.top = rect.top + window.scrollY;
      chapter.bottom = rect.bottom + window.scrollY;
    });
  }

  /* ---------------------------------------------------------
     FOCUS

     This function is deliberately at IIFE scope — not inside
     setActiveChapter().
  --------------------------------------------------------- */

  function focusChapter(chapter) {
    const target = chapter.element.querySelector("h2") || chapter.element;

    if (!target.hasAttribute("tabindex")) {
      target.setAttribute("tabindex", "-1");
    }

    target.focus({ preventScroll: true });
  }

  /* ---------------------------------------------------------
     ACTIVE CHAPTER
  --------------------------------------------------------- */

  function setActiveChapter(index) {
    if (index === activeIndex) return;

    activeIndex = index;

    controls.forEach((control, controlIndex) => {
      const isActive = controlIndex === index;
      const isPast = controlIndex < index;

      control.classList.toggle("is-active", isActive);
      control.classList.toggle("is-past", isPast);

      if (isActive) {
        control.setAttribute("aria-current", "location");
      } else {
        control.removeAttribute("aria-current");
      }
    });

    if (chapterData[index]) {
      activeLabel.textContent = chapterData[index].title;
    }
  }

  /* ---------------------------------------------------------
     ACTIVE INDEX
  --------------------------------------------------------- */

  function calculateActiveIndex(readingPosition) {
    let index = 0;

    for (let i = 0; i < chapterData.length; i++) {
      if (readingPosition >= chapterData[i].top) {
        index = i;
      } else {
        break;
      }
    }

    return index;
  }

  /* ---------------------------------------------------------
     CONTINUOUS RAIL PROGRESS
  --------------------------------------------------------- */

  function calculateProgress(readingPosition) {
    const count = chapterData.length;
    const firstTop = chapterData[0].top;
    const lastTop = chapterData[count - 1].top;

    if (readingPosition <= firstTop) return 0;
    if (readingPosition >= lastTop) return 1;

    for (let index = 0; index < count - 1; index++) {
      const start = chapterData[index].top;
      const end = chapterData[index + 1].top;

      if (readingPosition >= start && readingPosition < end) {
        const localProgress =
          (readingPosition - start) /
          Math.max(1, end - start);

        return (index + localProgress) / (count - 1);
      }
    }

    return 0;
  }

  /* ---------------------------------------------------------
     SCROLL-DRIVEN NAV STATE
  --------------------------------------------------------- */

  function updateNavigation() {
    ticking = false;

    const scrollY = window.scrollY;
    const readingPosition = scrollY + ACTIVE_OFFSET;
    const first = chapterData[0];
    const last = chapterData[chapterData.length - 1];

    const revealPoint =
      scrollY + (window.innerHeight * REVEAL_VIEWPORT_POINT);

    const firstChapterEntering = revealPoint >= first.top;
    const stillInsideCaseStudy =
      (scrollY + ACTIVE_OFFSET) < last.bottom;

    nav.classList.toggle(
      "is-visible",
      firstChapterEntering && stillInsideCaseStudy
    );

    if (!firstChapterEntering) {
      nav.style.setProperty("--chapter-progress", "0");
      return;
    }

    const newActiveIndex =
      calculateActiveIndex(readingPosition);

    setActiveChapter(newActiveIndex);

    const progress =
      calculateProgress(readingPosition);

    nav.style.setProperty(
      "--chapter-progress",
      progress.toFixed(4)
    );
  }

  function requestNavigationUpdate() {
    if (ticking) return;

    ticking = true;
    requestAnimationFrame(updateNavigation);
  }

  window.addEventListener(
    "scroll",
    requestNavigationUpdate,
    { passive: true }
  );

  let navigationToken = 0;
let navigationAbortController = null;

function getChapterDestination(chapter) {
  const top = chapter.element.getBoundingClientRect().top + window.scrollY;
  return Math.max(0, top - ACTIVE_OFFSET + 12);
}

function focusChapter(chapter) {
  const target = chapter.element.querySelector("h2") || chapter.element;

  if (!target.hasAttribute("tabindex")) {
    target.setAttribute("tabindex", "-1");
  }

  target.focus({ preventScroll: true });
}

/* Stop automatic correction when the user deliberately takes over scrolling. */
function installNavigationAbort(token) {
  if (navigationAbortController) {
    navigationAbortController.abort();
  }

  navigationAbortController = new AbortController();
  const signal = navigationAbortController.signal;

  const abortNavigation = () => {
    if (token !== navigationToken) return;

    navigationToken += 1;
    navigationAbortController?.abort();
  };

  window.addEventListener("wheel", abortNavigation, {
    passive: true,
    once: true,
    signal
  });

  window.addEventListener("touchstart", abortNavigation, {
    passive: true,
    once: true,
    signal
  });

  window.addEventListener("pointerdown", event => {
    if (event.target.closest(".chapter-nav")) return;
    abortNavigation();
  }, {
    once: true,
    signal
  });

  window.addEventListener("keydown", event => {
    const scrollKeys = [
      "ArrowUp",
      "ArrowDown",
      "PageUp",
      "PageDown",
      "Home",
      "End",
      " "
    ];

    if (scrollKeys.includes(event.key)) {
      abortNavigation();
    }
  }, { signal });
}

/* Follow the target while lazy-loaded content above it changes document height. */
function settleOnChapter(chapter, token, prefersReducedMotion) {
  const START_TIME = performance.now();
  const MAX_SETTLE_TIME = 3500;
  const POSITION_TOLERANCE = 2;
  const REQUIRED_STABLE_FRAMES = 8;

  let stableFrames = 0;

  function settle() {
    if (token !== navigationToken) return;

    const desired = getChapterDestination(chapter);
    const error = desired - window.scrollY;

    if (Math.abs(error) <= POSITION_TOLERANCE) {
      stableFrames += 1;
    } else {
      stableFrames = 0;

      window.scrollTo({
        top: desired,
        behavior: "auto"
      });
    }

    const elapsed = performance.now() - START_TIME;

    if (
      stableFrames >= REQUIRED_STABLE_FRAMES ||
      elapsed >= MAX_SETTLE_TIME
    ) {
      const finalDestination = getChapterDestination(chapter);

      if (
        Math.abs(finalDestination - window.scrollY) >
        POSITION_TOLERANCE
      ) {
        window.scrollTo({
          top: finalDestination,
          behavior: "auto"
        });
      }

      focusChapter(chapter);

      navigationAbortController?.abort();
      navigationAbortController = null;
      return;
    }

    requestAnimationFrame(settle);
  }

  if (prefersReducedMotion) {
    requestAnimationFrame(settle);
  } else {
    setTimeout(() => {
      requestAnimationFrame(settle);
    }, 450);
  }
}

/* Chapter button navigation. */
controls.forEach((control, index) => {
  control.addEventListener("click", () => {
    const chapter = chapterData[index];

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    navigationToken += 1;
    const token = navigationToken;

    installNavigationAbort(token);

    /* Re-measure because lazy/responsive content may already have shifted. */
    measureChapters();

    const destination = getChapterDestination(chapter);

    setActiveChapter(index);
    focusChapter(chapter);

    if (history.replaceState) {
      history.replaceState(null, "", `#${chapter.id}`);
    }

    window.scrollTo({
      top: destination,
      behavior: prefersReducedMotion ? "auto" : "smooth"
    });

    settleOnChapter(
      chapter,
      token,
      prefersReducedMotion
    );
  });
});

  /* ---------------------------------------------------------
     RESPONSIVE / LAYOUT UPDATES
  --------------------------------------------------------- */

  function handleResize() {
    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(() => {
      measureChapters();
      updateNavigation();
    }, 100);
  }

  window.addEventListener("resize", handleResize);

  window.addEventListener("orientationchange", () => {
    setTimeout(() => {
      measureChapters();
      updateNavigation();
    }, 180);
  });

  if ("ResizeObserver" in window) {
    const resizeObserver = new ResizeObserver(() => {
      measureChapters();
      requestNavigationUpdate();
    });

    chapterData.forEach(chapter => {
      resizeObserver.observe(chapter.element);
    });
  }

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      measureChapters();
      updateNavigation();
    });
  }

  /* ---------------------------------------------------------
     INITIALIZE
  --------------------------------------------------------- */

  measureChapters();
  updateNavigation();
})();
  
(() => {
  
  /* =======================================================
     SETTINGS
  ======================================================= */

  const SELECTOR =
    ".w-richtext img";


  /*
    All zoom numbers below are relative to FIT.

    1.00 = Fit / 100%
    2.50 = 250% of fitted display size
  */

  const MIN_ZOOM =
    0.25;

  const MAX_ZOOM =
    4;

  const BUTTON_ZOOM_STEP =
    0.25;

  const WHEEL_ZOOM_STEP =
    0.12;

  const DOUBLE_TAP_ZOOM =
    2.5;


  /*
    Double-tap detection.

    iOS Safari cannot be relied upon to generate
    desktop-style "dblclick" events consistently.
  */

  const DOUBLE_TAP_DELAY =
    320;

  const DOUBLE_TAP_DISTANCE =
    34;

  const DRAG_THRESHOLD =
    6;


  /* =======================================================
     CREATE THE VIEWER

     Everything is generated dynamically.
     Nothing needs to be added in Webflow.
  ======================================================= */

  const viewer =
    document.createElement("div");


  viewer.className =
    "rte-image-viewer";


  viewer.setAttribute(
    "role",
    "dialog"
  );


  viewer.setAttribute(
    "aria-modal",
    "true"
  );


  viewer.setAttribute(
    "aria-hidden",
    "true"
  );


  viewer.setAttribute(
    "aria-label",
    "Image viewer"
  );


  viewer.innerHTML = `
    <div class="rte-image-viewer__stage">

      <img
        class="rte-image-viewer__image"
        alt=""
        draggable="false"
      >

    </div>

    <button
      class="rte-image-viewer__close"
      type="button"
      aria-label="Close image viewer"
    >
      ×
    </button>

    <div class="rte-image-viewer__footer">

      <div class="rte-image-viewer__controls">

        <button
          class="
            rte-image-viewer__control
            rte-image-viewer__zoom-out
          "
          type="button"
          aria-label="Zoom out"
        >
          −
        </button>

        <input
          class="rte-image-viewer__slider"
          type="range"
          min="25"
          max="400"
          step="5"
          value="100"
          aria-label="Zoom level"
        >

        <button
          class="
            rte-image-viewer__control
            rte-image-viewer__zoom-in
          "
          type="button"
          aria-label="Zoom in"
        >
          +
        </button>

        <span
          class="rte-image-viewer__value"
          aria-live="polite"
        >
          100%
        </span>

        <button
          class="
            rte-image-viewer__control
            rte-image-viewer__fit
          "
          type="button"
        >
          Fit
        </button>

      </div>

      <div
        class="rte-image-viewer__caption"
      ></div>

    </div>
  `;


  document.body.appendChild(
    viewer
  );


  /* =======================================================
     ELEMENT REFERENCES
  ======================================================= */

  const stage =
    viewer.querySelector(
      ".rte-image-viewer__stage"
    );


  const image =
    viewer.querySelector(
      ".rte-image-viewer__image"
    );


  const closeButton =
    viewer.querySelector(
      ".rte-image-viewer__close"
    );


  const zoomOutButton =
    viewer.querySelector(
      ".rte-image-viewer__zoom-out"
    );


  const zoomInButton =
    viewer.querySelector(
      ".rte-image-viewer__zoom-in"
    );


  const fitButton =
    viewer.querySelector(
      ".rte-image-viewer__fit"
    );


  const slider =
    viewer.querySelector(
      ".rte-image-viewer__slider"
    );


  const zoomValue =
    viewer.querySelector(
      ".rte-image-viewer__value"
    );


  const caption =
    viewer.querySelector(
      ".rte-image-viewer__caption"
    );


  /* =======================================================
     STATE
  ======================================================= */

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
  let activeSourceImage = null;
  let lastTapTime = 0;
  const activePointers = new Map();
  let pinching = false;
  let pinchStartDistance = 0;
  let pinchStartScale = 1;
  let pinchStartTranslateX = 0;
  let pinchStartTranslateY = 0;
  let pinchStartMidX = 0;
  let pinchStartMidY = 0;
  let pinchAnchorX = 0;
  let pinchAnchorY = 0;
  let lastTapX = 0;
  let lastTapY = 0;
  let wheelTransitionTimer = null;


  /* =======================================================
     UTILITY
  ======================================================= */

  function viewerIsOpen() {

    return viewer.classList.contains(
      "is-open"
    );

  }


  /* =======================================================
     AUTOMATIC CAPTION DISCOVERY
  ======================================================= */

  function getCaption(
    sourceImage
  ) {

    /*
      Standard Rich Text figure/figcaption.
    */

    const figure =
      sourceImage.closest(
        "figure"
      );


    if (figure) {

      const figcaption =
        figure.querySelector(
          "figcaption"
        );


      if (figcaption) {

        return (
          figcaption
            .textContent
            .trim()
        );

      }

    }


    /*
      Additional fallback in case imported Rich Text
      has slightly different nesting.
    */

    const parent =
      sourceImage.parentElement;


    if (parent) {

      const nearbyCaption =
        parent.querySelector(
          "figcaption"
        );


      if (nearbyCaption) {

        return (
          nearbyCaption
            .textContent
            .trim()
        );

      }

    }


    /*
      Final fallback.
    */

    return (
      sourceImage.getAttribute(
        "title"
      ) || ""
    );

  }


  /* =======================================================
     ZOOM STATE
  ======================================================= */

  function getRelativeZoom() {

    if (!fitScale) {

      return 1;

    }


    return (
      scale /
      fitScale
    );

  }


  /* =======================================================
     RENDER IMAGE TRANSFORM
  ======================================================= */

  function render() {

    image.style.transform =
      `
        translate3d(
          ${translateX}px,
          ${translateY}px,
          0
        )
        scale(${scale})
      `;


    const relative =
      getRelativeZoom();


    const percent =
      Math.round(
        relative * 100
      );


    slider.value =
      Math.max(
        25,
        Math.min(
          400,
          percent
        )
      );


    zoomValue.textContent =
      `${percent}%`;


    if (
      relative >
      1.01
    ) {

      image.classList.add(
        "is-zoomed"
      );


      stage.classList.add(
        "is-pannable"
      );

    } else {

      image.classList.remove(
        "is-zoomed"
      );


      stage.classList.remove(
        "is-pannable"
      );

    }

  }


  /* =======================================================
     FIT CALCULATION
  ======================================================= */

  function calculateFitScale() {

    if (
      !image.naturalWidth ||
      !image.naturalHeight
    ) {

      return 1;

    }


    const styles =
      window.getComputedStyle(
        stage
      );


    const horizontalPadding =
      parseFloat(
        styles.paddingLeft
      ) +
      parseFloat(
        styles.paddingRight
      );


    const verticalPadding =
      parseFloat(
        styles.paddingTop
      ) +
      parseFloat(
        styles.paddingBottom
      );


    const availableWidth =
      Math.max(
        1,
        stage.clientWidth -
        horizontalPadding
      );


    const availableHeight =
      Math.max(
        1,
        stage.clientHeight -
        verticalPadding
      );


    const widthScale =
      availableWidth /
      image.naturalWidth;


    const heightScale =
      availableHeight /
      image.naturalHeight;


    /*
      Don't upscale a small source image merely
      because the screen has extra space.
    */

    return Math.min(
      widthScale,
      heightScale,
      1
    );

  }


  /* =======================================================
     FIT IMAGE
  ======================================================= */

  function fitImage() {

    fitScale =
      calculateFitScale();


    scale =
      fitScale;


    translateX =
      0;


    translateY =
      0;


    render();

  }


  /* =======================================================
     SET RELATIVE ZOOM
  ======================================================= */

  function setRelativeZoom(
    relativeZoom
  ) {

    relativeZoom =
      Math.max(
        MIN_ZOOM,
        Math.min(
          MAX_ZOOM,
          relativeZoom
        )
      );


    scale =
      fitScale *
      relativeZoom;


    /*
      When returning to Fit or smaller,
      automatically recenter.
    */

    if (
      relativeZoom <=
      1.001
    ) {

      translateX =
        0;


      translateY =
        0;

    }


    render();

  }


  /* =======================================================
     STEP ZOOM
  ======================================================= */

  function zoomBy(
    amount
  ) {

    setRelativeZoom(
      getRelativeZoom() +
      amount
    );

  }

  /* =========================================================
     PINCH-TO-ZOOM HELPERS
  ========================================================= */
  
  function getTwoPointers() {
    const points = Array.from(activePointers.values());
    return points.length >= 2 ? [points[0], points[1]] : null;
  }
  
  function getPointerDistance(a, b) {
    return Math.hypot(b.x - a.x, b.y - a.y);
  }
  
  function getPointerMidpoint(a, b) {
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2
    };
  }
  
  function beginPinch() {
    const pair = getTwoPointers();
    if (!pair) return;
  
    const [a, b] = pair;
    const midpoint = getPointerMidpoint(a, b);
  
    pinching = true;
    dragging = false;
    pointerMoved = true;
  
    stage.classList.remove("is-dragging");
    image.classList.add("is-interacting");
  
    pinchStartDistance = getPointerDistance(a, b);
    pinchStartScale = scale;
    pinchStartTranslateX = translateX;
    pinchStartTranslateY = translateY;
    pinchStartMidX = midpoint.x;
    pinchStartMidY = midpoint.y;
  
    /*
      Save the image-space point currently beneath the pinch midpoint.
  
      Image transform is:
        translate(...) scale(...)
  
      so we convert the midpoint's screen-space offset from the
      stage center back into unscaled image coordinates.
    */
    const stageRect = stage.getBoundingClientRect();
    const centerX = stageRect.left + stageRect.width / 2;
    const centerY = stageRect.top + stageRect.height / 2;
  
    pinchAnchorX =
      (midpoint.x - centerX - translateX) /
      Math.max(scale, 0.0001);
  
    pinchAnchorY =
      (midpoint.y - centerY - translateY) /
      Math.max(scale, 0.0001);
  }
  
  function updatePinch() {
    if (!pinching) return;
  
    const pair = getTwoPointers();
    if (!pair) return;
  
    const [a, b] = pair;
    const currentDistance = getPointerDistance(a, b);
    const midpoint = getPointerMidpoint(a, b);
  
    if (pinchStartDistance <= 0) return;
  
    const ratio = currentDistance / pinchStartDistance;
  
    const minScale = fitScale * MIN_ZOOM;
    const maxScale = fitScale * MAX_ZOOM;
  
    scale = Math.max(
      minScale,
      Math.min(
        maxScale,
        pinchStartScale * ratio
      )
    );
  
    /*
      Keep the image point beneath the fingers anchored to the
      current pinch midpoint. This permits simultaneous pinch + pan.
    */
    const stageRect = stage.getBoundingClientRect();
    const centerX = stageRect.left + stageRect.width / 2;
    const centerY = stageRect.top + stageRect.height / 2;
  
    translateX =
      midpoint.x -
      centerX -
      pinchAnchorX * scale;
  
    translateY =
      midpoint.y -
      centerY -
      pinchAnchorY * scale;
  
    /*
      If the gesture has returned to Fit or below, recenter.
    */
    if (getRelativeZoom() <= 1.001) {
      translateX = 0;
      translateY = 0;
    }
  
    render();
  }
  
  function endPinchIfNeeded() {
    if (!pinching) return;
  
    if (activePointers.size < 2) {
      pinching = false;
  
      requestAnimationFrame(() => {
        image.classList.remove("is-interacting");
      });
    }
  }

  /* =======================================================
     ANIMATED DISCRETE ZOOM

     Used for double-click/double-tap so the image uses
     the CSS response curve instead of jumping.
  ======================================================= */

  function animateZoomTo(
    relativeZoom
  ) {

    image.classList.remove(
      "is-interacting"
    );


    /*
      Give Safari a frame to recognize the current
      computed transform before changing the target.
    */

    requestAnimationFrame(
      () => {

        requestAnimationFrame(
          () => {

            setRelativeZoom(
              relativeZoom
            );

          }
        );

      }
    );

  }


  /* =======================================================
     DOUBLE-TAP / DOUBLE-CLICK TOGGLE
  ======================================================= */

  function toggleInspectionZoom() {

    if (
      getRelativeZoom() >
      1.05
    ) {

      translateX =
        0;


      translateY =
        0;


      animateZoomTo(
        1
      );

    } else {

      animateZoomTo(
        DOUBLE_TAP_ZOOM
      );

    }

  }


  /* =======================================================
     OPEN VIEWER
  ======================================================= */

  function openViewer(
    sourceImage
  ) {

    activeSourceImage =
      sourceImage;


    previousFocus =
      document.activeElement;


    /*
      currentSrc lets us use whichever responsive
      Webflow source the browser actually selected.
    */

    const source =
      sourceImage.currentSrc ||
      sourceImage.src;


    image.src =
      source;


    image.alt =
      sourceImage.alt || "";


    caption.textContent =
      getCaption(
        sourceImage
      );


    /*
      Reset prior viewer state.
    */

    translateX =
      0;


    translateY =
      0;


    scale =
      1;


    fitScale =
      1;


    lastTapTime =
      0;


    image.classList.remove(
      "is-interacting"
    );


    viewer.classList.add(
      "is-open"
    );


    viewer.setAttribute(
      "aria-hidden",
      "false"
    );


    /*
      Lock the document itself while viewer is open.
    */

    document.documentElement.style.overflow =
      "hidden";


    document.body.style.overflow =
      "hidden";


    /*
      Avoid Safari immediately displaying stale sizing.
    */

    if (
      image.complete &&
      image.naturalWidth
    ) {

      requestAnimationFrame(
        () => {

          requestAnimationFrame(
            fitImage
          );

        }
      );

    } else {

      image.addEventListener(
        "load",
        fitImage,
        {
          once: true
        }
      );

    }


    closeButton.focus();

  }


  /* =======================================================
     CLOSE VIEWER
  ======================================================= */

  function closeViewer() {

    if (
      !viewerIsOpen()
    ) {

      return;

    }


    viewer.classList.remove(
      "is-open"
    );


    viewer.setAttribute(
      "aria-hidden",
      "true"
    );


    document.documentElement.style.overflow =
      "";


    document.body.style.overflow =
      "";


    image.removeAttribute(
      "src"
    );


    image.classList.remove(
      "is-interacting",
      "is-zoomed"
    );


    stage.classList.remove(
      "is-pannable",
      "is-dragging"
    );

    translateX = 0;
    translateY = 0;
    scale = 1;
    fitScale = 1;
    dragging = false;
    pointerMoved = false;
    activePointerId = null;
    lastTapTime = 0;
    activeSourceImage = null;
    activePointers.clear();
    pinching = false;
    pinchStartDistance = 0;

    if (
      previousFocus &&
      typeof previousFocus.focus ===
      "function"
    ) {

      previousFocus.focus();

    }

  }


  /* =======================================================
     AUTOMATIC RICH TEXT IMAGE PREPARATION
  ======================================================= */

  function prepareImage(
    img
  ) {

    /*
      Preserve intentionally linked images.
      Their link behavior wins.
    */

    if (
      img.closest("a")
    ) {

      return;

    }


    if (
      img.dataset.rteZoomable ===
      "true"
    ) {

      return;

    }


    img.dataset.rteZoomable =
      "true";


    /*
      Add keyboard accessibility without altering
      the CMS or Webflow Designer.
    */

    img.setAttribute(
      "tabindex",
      "0"
    );


    img.setAttribute(
      "role",
      "button"
    );


    img.setAttribute(
      "aria-label",
      img.alt
        ? `Enlarge image: ${img.alt}`
        : "Enlarge image"
    );

  }


  function prepareAllImages() {

    document
      .querySelectorAll(
        SELECTOR
      )
      .forEach(
        prepareImage
      );

  }


  prepareAllImages();


  /*
    Future-proof against Rich Text or CMS elements
    inserted after initial page load.
  */

  const observer =
    new MutationObserver(
      () => {

        prepareAllImages();

      }
    );


  observer.observe(
    document.body,
    {
      childList: true,
      subtree: true
    }
  );


  /* =======================================================
     OPEN FROM SOURCE IMAGE — CLICK
  ======================================================= */

  document.addEventListener(
    "click",
    (
      event
    ) => {

      const sourceImage =
        event.target.closest?.(
          SELECTOR
        );


      if (
        !sourceImage
      ) {

        return;

      }


      if (
        sourceImage.closest("a")
      ) {

        return;

      }


      openViewer(
        sourceImage
      );

    }
  );


  /* =======================================================
     SOURCE IMAGE KEYBOARD ACCESS
  ======================================================= */

  document.addEventListener(
    "keydown",
    (
      event
    ) => {

      const sourceImage =
        event.target.matches?.(
          SELECTOR
        )
          ? event.target
          : null;


      if (
        sourceImage &&
        !sourceImage.closest("a") &&
        (
          event.key ===
          "Enter" ||
          event.key ===
          " "
        )
      ) {

        event.preventDefault();


        openViewer(
          sourceImage
        );


        return;

      }


      if (
        !viewerIsOpen()
      ) {

        return;

      }


      switch (
        event.key
      ) {

        case "Escape":

          event.preventDefault();

          closeViewer();

          break;


        case "+":
        case "=":

          event.preventDefault();

          zoomBy(
            BUTTON_ZOOM_STEP
          );

          break;


        case "-":

          event.preventDefault();

          zoomBy(
            -BUTTON_ZOOM_STEP
          );

          break;


        case "0":

          event.preventDefault();

          fitImage();

          break;

      }

    }
  );


  /* =======================================================
     CLOSE BUTTON

     Pointerdown/pointerup are handled explicitly so
     Mobile Safari can't hand the gesture to a zoomed
     image underneath the button.
  ======================================================= */

  closeButton.addEventListener(
    "pointerdown",
    (
      event
    ) => {

      event.stopPropagation();

    }
  );


  closeButton.addEventListener(
    "pointerup",
    (
      event
    ) => {

      event.preventDefault();
      event.stopPropagation();

      closeViewer();

    }
  );


  /*
    Keyboard / browser fallback.
  */

  closeButton.addEventListener(
    "click",
    (
      event
    ) => {

      event.stopPropagation();

      closeViewer();

    }
  );


  /* =======================================================
     + / − BUTTONS
  ======================================================= */

  zoomInButton.addEventListener(
    "click",
    () => {

      zoomBy(
        BUTTON_ZOOM_STEP
      );

    }
  );


  zoomOutButton.addEventListener(
    "click",
    () => {

      zoomBy(
        -BUTTON_ZOOM_STEP
      );

    }
  );


  /* =======================================================
     FIT BUTTON
  ======================================================= */

  fitButton.addEventListener(
    "click",
    () => {

      animateZoomTo(
        1
      );

    }
  );


  /* =======================================================
     SLIDER

     Slider manipulation is immediate, not eased.
  ======================================================= */

  slider.addEventListener(
    "pointerdown",
    () => {

      image.classList.add(
        "is-interacting"
      );

    }
  );


  slider.addEventListener(
    "pointerup",
    () => {

      image.classList.remove(
        "is-interacting"
      );

    }
  );


  slider.addEventListener(
    "pointercancel",
    () => {

      image.classList.remove(
        "is-interacting"
      );

    }
  );


  slider.addEventListener(
    "input",
    () => {

      setRelativeZoom(
        Number(
          slider.value
        ) /
        100
      );

    }
  );


  /* =======================================================
     DESKTOP DOUBLE-CLICK
  ======================================================= */

  image.addEventListener(
    "dblclick",
    (
      event
    ) => {

      event.preventDefault();
      event.stopPropagation();


      toggleInspectionZoom();

    }
  );


  /* =======================================================
     POINTER DOWN
     Handles drag preparation on both touch and mouse.
  ======================================================= */

  image.addEventListener("pointerdown", event => {
    pointerMoved = false;
  
    if (event.pointerType !== "mouse") {
      activePointers.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY
      });
  
      try {
        image.setPointerCapture(event.pointerId);
      } catch (error) {}
  
      if (activePointers.size === 2) {
        beginPinch();
        return;
      }
    }
  
    /*
      Single-pointer drag preparation.
    */
    if (pinching) return;
  
    pointerStartX = event.clientX;
    pointerStartY = event.clientY;
    translationStartX = translateX;
    translationStartY = translateY;
    activePointerId = event.pointerId;
  
    if (getRelativeZoom() > 1.01) {
      dragging = true;
      image.classList.add("is-interacting");
      stage.classList.add("is-dragging");
  
      try {
        image.setPointerCapture(event.pointerId);
      } catch (error) {}
    }
  });


  /* =======================================================
     POINTER MOVE — PAN
  ======================================================= */

  image.addEventListener("pointermove", event => {
    if (
      event.pointerType !== "mouse" &&
      activePointers.has(event.pointerId)
    ) {
      activePointers.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY
      });
  
      if (activePointers.size >= 2) {
        if (!pinching) beginPinch();
        updatePinch();
        return;
      }
    }
  
    if (
      pinching ||
      !dragging ||
      event.pointerId !== activePointerId
    ) {
      return;
    }
  
    const deltaX = event.clientX - pointerStartX;
    const deltaY = event.clientY - pointerStartY;
  
    if (
      Math.abs(deltaX) > DRAG_THRESHOLD ||
      Math.abs(deltaY) > DRAG_THRESHOLD
    ) {
      pointerMoved = true;
    }
  
    if (!pointerMoved) return;
  
    translateX = translationStartX + deltaX;
    translateY = translationStartY + deltaY;
  
    render();
  });


  /* =======================================================
     POINTER UP

     Also performs our custom iOS double-tap detection.
  ======================================================= */

  image.addEventListener("pointerup", event => {
    const wasPinching = pinching;
  
    if (event.pointerType !== "mouse") {
      activePointers.delete(event.pointerId);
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
  
    /*
      Mouse double-click is handled by dblclick.
    */
    if (event.pointerType === "mouse") return;
  
    /*
      A drag cannot count as a tap.
    */
    if (wasMoved) {
      lastTapTime = 0;
      return;
    }
  
    const now = performance.now();
    const elapsed = now - lastTapTime;
  
    const distance = Math.hypot(
      event.clientX - lastTapX,
      event.clientY - lastTapY
    );
  
    const isDoubleTap =
      lastTapTime > 0 &&
      elapsed <= DOUBLE_TAP_DELAY &&
      distance <= DOUBLE_TAP_DISTANCE;
  
    if (isDoubleTap) {
      event.preventDefault();
      event.stopPropagation();
  
      lastTapTime = 0;
      toggleInspectionZoom();
    } else {
      lastTapTime = now;
      lastTapX = event.clientX;
      lastTapY = event.clientY;
    }
  });


  /* =======================================================
     POINTER CANCEL
  ======================================================= */

  image.addEventListener("pointercancel", event => {
    activePointers.delete(event.pointerId);
    endPinchIfNeeded();
  
    dragging = false;
    pointerMoved = false;
    activePointerId = null;
    lastTapTime = 0;
  
    stage.classList.remove("is-dragging");
  
    if (!pinching) {
      image.classList.remove("is-interacting");
    }
  });


  /* =======================================================
     WHEEL / TRACKPAD ZOOM

     Continuous movement gets transition disabled so it
     feels attached to the user's input.
  ======================================================= */

  stage.addEventListener(
    "wheel",
    (
      event
    ) => {

      if (
        !viewerIsOpen()
      ) {

        return;

      }


      event.preventDefault();


      image.classList.add(
        "is-interacting"
      );


      const amount =
        event.deltaY <
        0
          ? WHEEL_ZOOM_STEP
          : -WHEEL_ZOOM_STEP;


      zoomBy(
        amount
      );


      clearTimeout(
        wheelTransitionTimer
      );


      wheelTransitionTimer =
        setTimeout(
          () => {

            image.classList.remove(
              "is-interacting"
            );

          },
          120
        );

    },
    {
      passive: false
    }
  );


  /* =======================================================
     BACKDROP CLICK

     Clicking the image does nothing.
     Clicking the exposed black stage closes.
  ======================================================= */

  stage.addEventListener(
    "click",
    (
      event
    ) => {

      if (
        event.target ===
        stage
      ) {

        closeViewer();

      }

    }
  );


  /* =======================================================
     RESIZE / ORIENTATION CHANGE

     Preserve current relative zoom while recalculating
     the new Fit baseline.
  ======================================================= */

  function handleViewportResize() {

    if (
      !viewerIsOpen()
    ) {

      return;

    }


    const relative =
      getRelativeZoom();


    fitScale =
      calculateFitScale();


    scale =
      fitScale *
      relative;


    render();

  }


  window.addEventListener(
    "resize",
    handleViewportResize
  );


  window.addEventListener(
    "orientationchange",
    () => {

      /*
        Safari may need a moment to finalize the
        new visual viewport after rotation.
      */

      setTimeout(
        handleViewportResize,
        120
      );

    }
  );

})();
