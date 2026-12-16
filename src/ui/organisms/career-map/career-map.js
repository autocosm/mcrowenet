// organisms/career-map: filters, the experience figure, the panel views
// (overview, chapters, roles), the lines between roles, the phone sheet and
// #role-… / #chapter-… links. Every view is already in the HTML; this shows
// one at a time.

const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const sheetQuery = matchMedia("(max-width: 991px)");

function fmtYears(y) {
  if (y < 0.95) {
    const m = Math.max(1, Math.round(y * 12));
    return { n: String(m), unit: m === 1 ? "month" : "months" };
  }
  const h = Math.round(y * 2) / 2;
  return { n: h % 1 ? h.toFixed(1) : String(h), unit: h === 1 ? "year" : "years" };
}

function unionYears(spans) {
  const iv = spans.map((r) => [r.s, r.e]).sort((a, b) => a[0] - b[0]);
  let total = 0;
  let cur = null;
  for (const x of iv) {
    if (!cur) cur = [...x];
    else if (x[0] <= cur[1]) cur[1] = Math.max(cur[1], x[1]);
    else {
      total += cur[1] - cur[0];
      cur = [...x];
    }
  }
  if (cur) total += cur[1] - cur[0];
  return total;
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export function initCareerMap(scope = document) {
  for (const root of scope.querySelectorAll("[data-career-map]")) setup(root);
}

function setup(root) {
  const $ = (s) => root.querySelector(s);
  const data = JSON.parse($("[data-career-data]").textContent);
  const plot = $("[data-career-plot]");
  const panel = $("[data-career-panel]");
  const scrim = $("[data-career-scrim]");
  const select = $("[data-career-skill]");
  const svg = $("[data-career-threads]");
  const NS = "http://www.w3.org/2000/svg";

  const roles = new Map();
  for (const el of plot.querySelectorAll("[data-role]")) {
    const id = el.dataset.go.slice(5);
    roles.set(id, { id, el, ...JSON.parse(el.dataset.role) });
  }

  const state = { skill: "", view: "overview" };
  let lastTrigger = null;

  const matches = (r) => !state.skill || r.skills.includes(state.skill);
  // A chapter highlights its years on the map, so it counts as a filter too.
  const filtersOn = () => !!state.skill || state.view.startsWith("chapter-");
  const highlight = () => {
    const m = /^chapter-(\d+)$/.exec(state.view);
    return m ? data.chapters[m[1] - 1].roles : null;
  };

  // ------------------------------------------------------------ the figure
  function renderStat() {
    let hit = [...roles.values()].filter(matches);
    if (!state.skill) hit = hit.filter((r) => !r.music);
    const nRoles = hit.filter((r) => !r.rail).length;
    const nStudy = hit.length - nRoles;
    const nCases = new Set(hit.flatMap((r) => r.cases)).size;
    const y = hit.length ? fmtYears(unionYears(hit)) : { n: "0", unit: "years" };
    const tools = (data.tools[state.skill || "all"] || []).slice(0, 3);
    $("[data-stat-n]").textContent = y.n;
    $("[data-stat-unit]").textContent = y.unit;
    $("[data-stat-label]").textContent = state.skill ? `${data.skills[state.skill]} experience` : `Professional experience since ${data.start}`;
    $("[data-stat-meta]").textContent = hit.length
      ? [plural(nRoles, "role", "roles"), nStudy && plural(nStudy, "course", "courses"), nCases && plural(nCases, "case study", "case studies")].filter(Boolean).join(", ")
      : "Nothing matches.";
    $("[data-stat-list-title]").textContent = state.skill ? "Top tools and skills" : "Core toolkit";
    const list = $("[data-stat-list]");
    list.replaceChildren(...tools.map((t) => Object.assign(document.createElement("li"), { textContent: t })));
    $("[data-stat-tools]").hidden = !tools.length;
    $("[data-stat-note]").textContent = state.skill
      ? "Time in roles where this was part of the job. Overlapping roles count once."
      : "Music years are on the map but not in this total. Overlapping roles count once.";
    $("[data-career-reset]").hidden = !filtersOn();
  }

  // ------------------------------------------------------------ dimming
  function applyDim() {
    const hl = highlight();
    for (const r of roles.values()) {
      const on = matches(r) && (!hl || hl.includes(r.id));
      r.el.classList.toggle("is-dim", !on);
      r.el.setAttribute("aria-current", state.view === `role-${r.id}` ? "true" : "false");
    }
    for (const b of root.querySelectorAll("[data-skill-tag]")) b.setAttribute("aria-pressed", String(b.dataset.skillTag === state.skill));
    select.value = state.skill;
    threadState();
  }

  // ------------------------------------------------------------ lines between roles
  function drawThreads() {
    const pr = plot.getBoundingClientRect();
    svg.setAttribute("viewBox", `0 0 ${pr.width} ${pr.height}`);
    svg.replaceChildren();
    data.threads.forEach((t, i) => {
      const A = roles.get(t.from)?.el;
      const B = roles.get(t.to)?.el;
      if (!A || !B) return;
      const a = A.getBoundingClientRect();
      const b = B.getBoundingClientRect();
      const ox = pr.left;
      const oy = pr.top;
      let d;
      if (t.synthesis) {
        // Down the Creative lane, then across to the target's left edge
        const sx = a.left - ox + Math.min(22, a.width / 4);
        const sy = a.bottom - oy;
        const ty = b.top - oy + b.height / 2;
        const tx = b.left - ox;
        d = `M${sx} ${sy} L${sx} ${ty - 18} Q${sx} ${ty} ${sx + 18} ${ty} L${tx} ${ty}`;
      } else if (b.top - a.bottom < 18) {
        // Back to back in time: join the sides, like merged shapes
        const right = b.left + b.width / 2 > a.left + a.width / 2;
        const x1 = (right ? a.right : a.left) - ox;
        const y1 = a.bottom - oy - 12;
        const x2 = (right ? b.left : b.right) - ox;
        const y2 = b.top - oy + 12;
        const mx = (x1 + x2) / 2;
        d = `M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
      } else {
        const x1 = Math.min(Math.max(b.left + b.width / 2, a.left + 16), a.right - 16) - ox;
        const x2 = Math.min(Math.max(a.left + a.width / 2, b.left + 16), b.right - 16) - ox;
        const y1 = a.bottom - oy;
        const y2 = b.top - oy;
        const dy = (y2 - y1) / 2;
        d = `M${x1} ${y1} C${x1} ${y1 + dy} ${x2} ${y2 - dy} ${x2} ${y2}`;
      }
      const path = document.createElementNS(NS, "path");
      path.setAttribute("class", "career-thread");
      path.setAttribute("d", d);
      path.dataset.thread = i;
      svg.prepend(path);
    });
    threadState();
  }

  function threadState(hoverId) {
    const sel = state.view.startsWith("role-") ? state.view.slice(5) : hoverId;
    const hl = highlight();
    for (const el of svg.querySelectorAll("[data-thread]")) {
      const t = data.threads[el.dataset.thread];
      const both = matches(roles.get(t.from)) && matches(roles.get(t.to));
      const inSet = !hl || hl.includes(t.from) || hl.includes(t.to);
      el.classList.toggle("is-dim", !both || !inSet);
      const lit = [sel, hoverId].some((id) => id && (t.from === id || t.to === id));
      el.classList.toggle("is-lit", lit);
    }
  }

  // ------------------------------------------------------------ views
  function setBand() {
    const band = $("[data-career-band]");
    const m = /^chapter-(\d+)$/.exec(state.view);
    if (!m) return band.classList.remove("is-on");
    const ch = data.chapters[m[1] - 1];
    band.style.top = `calc(${ch.from - data.start} * var(--career-row))`;
    band.style.height = `calc(${ch.to - ch.from} * var(--career-row))`;
    band.classList.add("is-on");
  }

  function scrollToYear(year) {
    if (sheetQuery.matches) return; // the sheet covers the map on phones
    const row = parseFloat(getComputedStyle(root).getPropertyValue("--career-row")) || 54;
    const y = plot.getBoundingClientRect().top + scrollY + (year - data.start) * row - 160;
    if (y < scrollY + 40 || y > scrollY + innerHeight - 200) scrollTo({ top: y, behavior: reduceMotion() ? "auto" : "smooth" });
  }

  function go(view, { fromHash = false, scroll = false, open = false } = {}) {
    const target = panel.querySelector(`[data-view="${CSS.escape(view)}"]`);
    if (!target) return;
    state.view = view;
    for (const v of panel.querySelectorAll("[data-view]")) v.hidden = v !== target;
    const title = target.querySelector("h3[id]");
    if (title) panel.setAttribute("aria-labelledby", title.id);
    panel.scrollTop = 0;
    applyDim();
    setBand();
    $("[data-career-reset]").hidden = !filtersOn();
    if (!fromHash) {
      const hash = view === "overview" ? location.pathname + location.search : `#${view}`;
      history.replaceState(null, "", hash);
    }
    const m = /^chapter-(\d+)$/.exec(view);
    if (m) scrollToYear(data.chapters[m[1] - 1].from);
    if (scroll && view.startsWith("role-")) scrollToYear(roles.get(view.slice(5)).s - 0.5);
    if (sheetQuery.matches && (view !== "overview" || open)) openSheet();
  }

  function openSheet() {
    panel.classList.add("is-open");
    scrim.classList.add("is-open");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    setTimeout(() => panel.focus(), 30);
  }

  function closeSheet() {
    panel.style.transform = "";
    panel.classList.remove("is-open");
    scrim.classList.remove("is-open");
    panel.removeAttribute("role");
    panel.removeAttribute("aria-modal");
    if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus();
  }

  function update() {
    renderStat();
    applyDim();
  }

  // ------------------------------------------------------------ events
  root.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || !root.contains(b)) return;
    if (b.dataset.skillTag) {
      state.skill = state.skill === b.dataset.skillTag ? "" : b.dataset.skillTag;
      return update();
    }
    if (b.hasAttribute("data-career-reset")) {
      state.skill = "";
      if (state.view.startsWith("chapter-")) go("overview");
      return update();
    }
    if (b.hasAttribute("data-career-close")) return closeSheet();
    if (b.dataset.go) {
      const inMap = !!b.closest("[data-career-plot]") || b.hasAttribute("data-career-story");
      if (inMap) lastTrigger = b;
      go(b.dataset.go, { scroll: !b.closest("[data-career-plot]"), open: b.hasAttribute("data-career-story") });
    }
  });

  select.addEventListener("change", () => {
    state.skill = select.value;
    update();
  });
  scrim.addEventListener("click", closeSheet);

  // Phones: drag the sheet's handle down to close it.
  const grip = $("[data-career-grip]");
  let drag = null;
  grip.addEventListener("pointerdown", (e) => {
    if (!panel.classList.contains("is-open")) return;
    drag = { y: e.clientY, t: e.timeStamp, dy: 0 };
    grip.setPointerCapture(e.pointerId);
    panel.classList.add("is-dragging");
  });
  grip.addEventListener("pointermove", (e) => {
    if (!drag) return;
    drag.dy = Math.max(0, e.clientY - drag.y);
    panel.style.transform = `translateY(${drag.dy}px)`;
  });
  const endDrag = (e) => {
    if (!drag) return;
    const { dy, t } = drag;
    drag = null;
    panel.classList.remove("is-dragging");
    const fast = dy / Math.max(1, e.timeStamp - t) > 0.5;
    if (dy > Math.min(120, panel.offsetHeight / 4) || (fast && dy > 24)) closeSheet();
    else panel.style.transform = "";
  };
  grip.addEventListener("pointerup", endDrag);
  grip.addEventListener("pointercancel", endDrag);

  plot.addEventListener("pointerover", (e) => {
    const b = e.target.closest("[data-role]");
    if (b) threadState(b.dataset.go.slice(5));
  });
  plot.addEventListener("pointerout", () => threadState());

  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (panel.classList.contains("is-open")) closeSheet();
      else if (state.view !== "overview") go("overview");
      return;
    }
    if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !e.altKey && !e.metaKey && e.target.closest("[data-career-chart], [data-career-panel]")) {
      const d = e.key === "ArrowRight" ? 1 : -1;
      let next;
      if (state.view.startsWith("role-")) {
        const id = data.order[data.order.indexOf(state.view.slice(5)) + d];
        if (id) next = `role-${id}`;
      } else if (state.view.startsWith("chapter-")) {
        const n = Number(state.view.slice(8)) + d;
        if (n >= 1 && n <= data.chapters.length) next = `chapter-${n}`;
      }
      if (!next) return;
      e.preventDefault();
      go(next, { scroll: true });
      if (!sheetQuery.matches && next.startsWith("role-")) roles.get(next.slice(5))?.el.focus({ preventScroll: true });
    }
  });

  // Keep focus inside the sheet on phones
  panel.addEventListener("keydown", (e) => {
    if (e.key !== "Tab" || !panel.classList.contains("is-open")) return;
    const f = [...panel.querySelectorAll("button:not([disabled]), a[href]")].filter((el) => el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  function fromHash() {
    const h = location.hash.slice(1);
    if (/^(role|chapter)-[\w-]+$/.test(h) && panel.querySelector(`[data-view="${CSS.escape(h)}"]`)) go(h, { fromHash: true, scroll: true });
  }
  addEventListener("hashchange", fromHash);

  // ------------------------------------------------------------ start
  update();
  drawThreads();
  new ResizeObserver(drawThreads).observe(plot);
  document.fonts?.ready.then(drawThreads);
  fromHash();
}
