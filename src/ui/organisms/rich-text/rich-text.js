// Rich text enhancements for case study prose. Ported from Webflow embeds:
//
//   initBeforeAfter   before/after slider ([data-ba])      "System / Script"
//   initTables        data tables ([data-rt-table])        "System / Script"
//   initVideoRatios   rich text video figures              Projects Template embed 3
//   initEmbedResize   drag-to-resize iframe embeds         Projects Template embed 3
//
// Originals: reference/webflow/system-script.js and case-template-e3.js.
// Styles: css/components/rich-text.css and css/pages/case-study.css.
// Run initRichText(root) after the prose is rendered, before the image
// viewer, because the before/after slider adds figures the viewer groups.

import { openImage } from "../image-viewer/image-viewer.js";

// ------------------------------------------------------------------ before/after

// Only the handle moves the divider (drag, or arrow keys when focused).
// A click on the image opens the side under the pointer in the image viewer.
// Two hidden proxy figures after the embed make Before and After one image
// group, so the viewer's Previous/Next and dots move between them. Enter on
// the handle opens Before. Rests at 65% Before unless data-ba-start is set.

let baCount = 0;

const tagText = (el, fallback) => el?.textContent.trim() || fallback;

// Hidden figures after the embed, one per side, for the image viewer.
function addProxies(root, frame, imgs) {
  const rt = root.closest(".w-richtext");
  if (!rt) return null;
  let host = root;
  while (host.parentElement && host.parentElement !== rt) host = host.parentElement;
  if (host.parentElement !== rt) return null;

  const captionText = root.querySelector(".ba-compare_caption")?.textContent.trim() || "";
  const out = {};
  let last = host;
  ["before", "after"].forEach((side, i) => {
    const fig = document.createElement("figure");
    fig.className = "w-richtext-figure-type-image ba-compare_zoom";
    fig.setAttribute("aria-hidden", "true");
    const wrap = document.createElement("div");
    const img = document.createElement("img");
    img.src = imgs[side].getAttribute("src");
    img.alt = imgs[side].alt || "";
    img.loading = "lazy";
    img.dataset.baLabel = tagText(frame.querySelector(`.ba-compare_tag.is-${side}`), side === "before" ? "Before" : "After");
    img.dataset.baCaption = captionText;
    wrap.append(img);
    fig.append(wrap);
    if (i === 1 && captionText) {
      const c = document.createElement("figcaption");
      c.textContent = captionText;
      fig.append(c);
    }
    last.after(fig);
    last = fig;
    out[side] = img;
  });
  // Ends the group so a following image figure doesn't join it.
  const end = document.createElement("span");
  end.className = "ba-compare_zoom-end";
  end.hidden = true;
  last.after(end);
  return out;
}

function setupBeforeAfter(root) {
  if (root.dataset.baReady) return;
  root.dataset.baReady = "true";
  const frame = root.querySelector(".ba-compare_frame");
  const handle = root.querySelector(".ba-compare_handle");
  if (!frame || !handle) return;
  const imgs = {
    after: frame.querySelector(":scope > .ba-compare_img"),
    before: frame.querySelector(".ba-compare_before .ba-compare_img"),
  };
  if (!imgs.after || !imgs.before) return;

  let start = parseFloat(root.dataset.baStart);
  if (Number.isNaN(start)) start = 65;
  let pos = start;
  let dragging = false;
  let offset = 0;
  let touched = false;

  if (root.dataset.baRatio) root.style.setProperty("--ba-ratio", root.dataset.baRatio);
  const loaded = () => root.classList.add("is-loaded");
  if (imgs.after.complete && imgs.after.naturalWidth) loaded();
  else imgs.after.addEventListener("load", loaded, { once: true });

  // Placeholder captions left in the embed template.
  let cap = root.querySelector("figcaption");
  if (cap && /^CAPTION/.test(cap.textContent.trim())) {
    cap.remove();
    cap = null;
  }
  if (cap) {
    if (!cap.id) cap.id = `ba-cap-${++baCount}`;
    handle.setAttribute("aria-describedby", cap.id);
  }
  handle.setAttribute("aria-keyshortcuts", "Enter");

  const proxy = addProxies(root, frame, imgs);

  const set = (p) => {
    pos = Math.max(0, Math.min(100, p));
    root.style.setProperty("--pos", `${pos}%`);
    const r = Math.round(pos);
    handle.setAttribute("aria-valuenow", r);
    handle.setAttribute("aria-valuetext", `${r}% before, ${100 - r}% after`);
    root.classList.toggle("is-near-start", pos < 14);
    root.classList.toggle("is-near-end", pos > 86);
  };
  const touch = () => {
    if (!touched) {
      touched = true;
      root.classList.add("is-touched");
    }
  };
  const fromX = (x) => {
    const b = frame.getBoundingClientRect();
    return ((x - b.left) / b.width) * 100;
  };
  const zoom = (side) => {
    if (proxy?.[side]) openImage(proxy[side]);
    else window.open(imgs[side].currentSrc || imgs[side].src, "_blank", "noopener");
  };

  handle.addEventListener("pointerdown", (e) => {
    if (e.button > 0) return;
    e.preventDefault();
    e.stopPropagation();
    try { handle.focus({ preventScroll: true }); } catch {}
    touch();
    dragging = true;
    offset = fromX(e.clientX) - pos;
    root.classList.add("is-dragging");
    try { handle.setPointerCapture(e.pointerId); } catch {}
  });
  handle.addEventListener("pointermove", (e) => {
    if (dragging) set(fromX(e.clientX) - offset);
  });
  const end = () => {
    dragging = false;
    root.classList.remove("is-dragging");
  };
  handle.addEventListener("pointerup", end);
  handle.addEventListener("pointercancel", end);
  handle.addEventListener("lostpointercapture", end);

  frame.addEventListener("click", (e) => {
    e.stopPropagation();
    if (e.target.closest(".ba-compare_handle")) return;
    zoom(fromX(e.clientX) < pos ? "before" : "after");
  });

  handle.addEventListener("keydown", (e) => {
    const step = e.shiftKey ? 10 : 2;
    const k = e.key;
    if (k === "Enter" || k === " ") {
      e.preventDefault();
      zoom("before");
      return;
    }
    const v = k === "ArrowLeft" || k === "ArrowDown" ? pos - step
      : k === "ArrowRight" || k === "ArrowUp" ? pos + step
      : k === "PageDown" ? pos - 10
      : k === "PageUp" ? pos + 10
      : k === "Home" ? 0
      : k === "End" ? 100
      : null;
    if (v !== null) {
      e.preventDefault();
      touch();
      set(v);
    }
  });

  set(start);
}

export const initBeforeAfter = (root = document) => root.querySelectorAll("[data-ba]").forEach(setupBeforeAfter);

// ------------------------------------------------------------------ data tables

// Labels the scroll region by its caption, copies column headers into
// data-label for the phone "stack" layout, and adds sorting where
// data-sortable is set.

let tableCount = 0;
const cellText = (el) => (el.getAttribute("data-sort") || el.textContent || "").trim();
function cellNumber(v) {
  const s = v.replace(/[,\s$%×x]/g, "").replace(/[–—−]/g, "-");
  return s !== "" && !Number.isNaN(Number(s)) ? parseFloat(s) : null;
}

function setupTable(fig) {
  if (fig.dataset.rtReady) return;
  fig.dataset.rtReady = "true";
  const table = fig.querySelector("table");
  const scroll = fig.querySelector(".rt-table_scroll");
  if (!table) return;

  const cap = table.querySelector("caption");
  tableCount++;
  if (cap && scroll) {
    if (!cap.id) cap.id = `rt-table-${tableCount}`;
    scroll.setAttribute("aria-labelledby", cap.id);
  }
  if (cap && !cap.querySelector(".rt-table_caption")) {
    const span = document.createElement("span");
    span.className = "rt-table_caption";
    span.append(...cap.childNodes);
    cap.append(span);
  }

  const headRow = table.tHead?.rows[table.tHead.rows.length - 1];
  const heads = headRow ? [...headRow.cells] : [];
  for (const body of table.tBodies) {
    for (const row of body.rows) {
      [...row.cells].forEach((cell, i) => {
        if (cell.tagName === "TD" && heads[i] && !cell.hasAttribute("data-label")) {
          cell.setAttribute("data-label", heads[i].textContent.trim());
        }
      });
    }
  }

  // Focusable only when it actually scrolls sideways.
  if (scroll) {
    const fit = () => {
      fig.style.setProperty("--rt-w", `${scroll.clientWidth}px`);
      if (scroll.scrollWidth > scroll.clientWidth + 1) scroll.tabIndex = 0;
      else scroll.removeAttribute("tabindex");
    };
    fit();
    if ("ResizeObserver" in window) new ResizeObserver(fit).observe(scroll);
  }

  if (!fig.hasAttribute("data-sortable") || !heads.length || !table.tBodies[0]) return;
  const body = table.tBodies[0];
  const original = [...body.rows];
  heads.forEach((th, i) => {
    if (th.hasAttribute("data-nosort")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "rt-table_sort";
    button.append(...th.childNodes);
    th.append(button);
    button.addEventListener("click", () => {
      const now = th.getAttribute("aria-sort");
      const dir = now === "ascending" ? "descending" : now === "descending" ? "none" : "ascending";
      heads.forEach((h) => h.removeAttribute("aria-sort"));
      const rows = original.slice();
      if (dir !== "none") {
        th.setAttribute("aria-sort", dir);
        rows.sort((a, b) => {
          const x = cellText(a.cells[i] || a);
          const y = cellText(b.cells[i] || b);
          const nx = cellNumber(x);
          const ny = cellNumber(y);
          const r = nx !== null && ny !== null ? nx - ny : x.localeCompare(y, undefined, { numeric: true, sensitivity: "base" });
          return dir === "ascending" ? r : -r;
        });
      }
      body.append(...rows);
    });
  });
}

export const initTables = (root = document) => root.querySelectorAll("[data-rt-table]").forEach(setupTable);

// ------------------------------------------------------------------ video figures

// Webflow sizes rich text videos with padding-bottom; expose that as an
// aspect ratio and flag portrait videos.
export function initVideoRatios(root = document) {
  root.querySelectorAll(".case-prose figure.w-richtext-figure-type-video").forEach((fig) => {
    const p = parseFloat(fig.style.paddingBottom);
    if (!(p > 0)) return;
    fig.style.setProperty("--ratio", `100 / ${p}`);
    fig.style.setProperty("--ratio-n", (100 / p).toFixed(4));
    fig.classList.toggle("is-portrait", p > 100);
  });
}

// ------------------------------------------------------------------ resizable embeds

// Iframe embeds (prototypes, documents) get a handle below them to drag the
// frame taller or shorter; arrow keys, Page Up/Down, Home and End work too.
export function initEmbedResize(root = document) {
  root.querySelectorAll(".case-prose .w-embed, .case-prose [data-rt-embed-type]").forEach((wrap) => {
    const iframe = wrap.querySelector("iframe");
    if (!iframe || wrap.classList.contains("case-embed")) return;
    wrap.classList.add("case-embed");
    let frame = iframe.parentElement;
    if (frame === wrap) {
      frame = document.createElement("div");
      wrap.insertBefore(frame, iframe);
      frame.append(iframe);
    }
    frame.classList.add("case-embed_frame");

    const handle = document.createElement("div");
    handle.className = "case-embed_handle";
    handle.tabIndex = 0;
    handle.title = "Drag to resize";
    handle.setAttribute("role", "separator");
    handle.setAttribute("aria-orientation", "horizontal");
    handle.setAttribute("aria-label", `Resize the ${iframe.title || "embedded prototype"} frame`);
    handle.innerHTML = '<span class="case-embed_grip" aria-hidden="true"></span>';
    frame.after(handle);

    const MIN = 320;
    const max = () => Math.max(MIN + 200, Math.min(1600, Math.round(innerHeight * 1.4)));
    const height = () => Math.round(frame.getBoundingClientRect().height);
    const set = (v) => {
      v = Math.max(MIN, Math.min(max(), Math.round(v)));
      frame.style.setProperty("--embed-h", `${v}px`);
      handle.setAttribute("aria-valuenow", v);
      handle.setAttribute("aria-valuetext", `${v} pixels tall`);
    };
    handle.setAttribute("aria-valuemin", MIN);
    handle.setAttribute("aria-valuemax", max());
    handle.setAttribute("aria-valuenow", height());

    let startY = 0;
    let startH = 0;
    let id = null;
    handle.addEventListener("pointerdown", (e) => {
      if (e.button > 0) return;
      e.preventDefault();
      id = e.pointerId;
      startY = e.clientY;
      startH = height();
      try { handle.setPointerCapture(id); } catch {}
      wrap.classList.add("is-resizing");
    });
    handle.addEventListener("pointermove", (e) => {
      if (e.pointerId === id) set(startH + e.clientY - startY);
    });
    const end = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      wrap.classList.remove("is-resizing");
    };
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
    handle.addEventListener("keydown", (e) => {
      const step = e.shiftKey ? 160 : 40;
      const v = height();
      const k = e.key;
      const next = k === "ArrowDown" ? v + step
        : k === "ArrowUp" ? v - step
        : k === "PageDown" ? v + 240
        : k === "PageUp" ? v - 240
        : k === "Home" ? MIN
        : k === "End" ? max()
        : null;
      if (next === null) return;
      e.preventDefault();
      set(next);
    });
  });
}

/** Everything above, for one rendered block of prose. */
export function initRichText(root = document) {
  initBeforeAfter(root);
  initTables(root);
  initVideoRatios(root);
  initEmbedResize(root);
}
