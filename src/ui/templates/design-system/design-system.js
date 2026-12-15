// Design system page. Ported from the Webflow /design-system closing embed
// (refs/webflow/design-system-footer.js) and the parts of System/Script
// the specimens need: copy chips, JSON blocks, the lens and toast demos, the
// contents scrollspy, stacked tables, the accent hue demo and color ramps.
import { say } from "../../molecules/toast/toast.js";
import { initRichText } from "../../organisms/rich-text/rich-text.js";
import { fillRamps } from "../../molecules/color-ramp/color-ramp.js";
import { initCareerMap } from "../../organisms/career-map/career-map.js";

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* ---------- Copy to clipboard ---------- */

function copy(text, label) {
  const done = () => say(label || `Copied ${text.length > 40 ? "to clipboard" : text}`);
  const fallback = () => {
    const t = document.createElement("textarea");
    t.value = text;
    t.style.position = "fixed";
    t.style.opacity = "0";
    document.body.append(t);
    t.select();
    try {
      document.execCommand("copy");
      done();
    } catch {
      /* nothing to copy with */
    }
    t.remove();
  };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback);
  else fallback();
}

// Pretty-print the JSON blocks from their <script type="application/json"> source.
$$("script[data-json-for]").forEach((s) => {
  const pre = document.getElementById(s.dataset.jsonFor);
  if (!pre) return;
  try {
    pre.textContent = JSON.stringify(JSON.parse(s.textContent), null, 2);
  } catch {
    pre.textContent = s.textContent;
  }
});

document.addEventListener("click", (e) => {
  const chip = e.target.closest("[data-copy]");
  if (chip) return copy(chip.dataset.copy);
  const from = e.target.closest("[data-copy-from]");
  if (from) {
    const src = document.getElementById(from.dataset.copyFrom);
    if (src) copy(src.textContent, "JSON copied");
  }
});

$$("[data-copy]").forEach((c) => {
  c.setAttribute("role", "button");
  c.setAttribute("tabindex", "0");
  c.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      c.click();
    }
  });
});

/* ---------- Demos ---------- */

const lens = $("[data-demo-lens]");
if (lens) {
  const counts = {
    "All work": "",
    "Design systems": "3 of 6 case studies show design systems work.",
    "User experience": "4 of 6 case studies show user experience work.",
    "Content design": "4 of 6 case studies show content design work.",
  };
  const chips = $$(".chip", lens);
  chips.forEach((chip) =>
    chip.addEventListener("click", () => {
      chips.forEach((o) => {
        const on = o === chip;
        o.classList.toggle("is-active", on);
        o.setAttribute("aria-pressed", on);
      });
      const result = $(".lens_result", lens);
      if (result) result.textContent = counts[chip.textContent.trim()] || "";
    }),
  );
}

$("[data-demo-toast]")?.addEventListener("click", () => say("Copied to clipboard"));

fillRamps();
initCareerMap();
initRichText($(".ds-main") || document);

/* ---------- Contents scrollspy ---------- */

const nav = $(".ds-nav");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// In the horizontal (narrow) nav, keep the current link in view.
function centerInNav(a) {
  if (!nav || window.innerWidth > 1080 || nav.scrollWidth <= nav.clientWidth) return;
  let left = a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2;
  left = Math.max(0, Math.min(left, nav.scrollWidth - nav.clientWidth));
  if (Math.abs(nav.scrollLeft - left) < 2) return;
  nav.scrollTo({ left, behavior: calm ? "auto" : "smooth" });
}

// Sections without their own nav link light up their parent's.
const PARENT = {
  principles: "conventions",
  accents: "color",
  radius: "spacing",
  elevation: "spacing",
  "wf-classes": "wf-variables",
  data: "wf-code",
};

if (nav && "IntersectionObserver" in window) {
  const links = $$("a", nav);
  let current = null;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = PARENT[entry.target.id] || entry.target.id;
        if (id === current) return;
        current = id;
        links.forEach((a) => {
          const on = a.getAttribute("href") === `#${current}`;
          a.classList.toggle("is-current", on);
          if (on) {
            a.setAttribute("aria-current", "location");
            centerInNav(a);
          } else a.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-20% 0px -70% 0px" },
  );
  [...links.map((a) => a.getAttribute("href").slice(1)), ...Object.keys(PARENT)].forEach((id) => {
    const el = document.getElementById(id);
    if (el) io.observe(el);
  });
}

/* ---------- Docs tables: label cells, stack when they don't fit ---------- */

const wraps = $$(".ds-table-wrap");
wraps.forEach((w) => {
  const table = $(".ds-table", w);
  if (!table) return;
  const heads = $$("thead th", table).map((th) => th.textContent.trim());
  $$("tbody tr", table).forEach((tr) =>
    [...tr.children].forEach((td, i) => {
      if (heads[i] && !td.hasAttribute("data-label")) td.setAttribute("data-label", heads[i]);
    }),
  );
});

function fitTables() {
  wraps.forEach((w) => w.classList.remove("is-stacked"));
  wraps.forEach((w) => {
    if (window.innerWidth < 768 || w.scrollWidth > w.clientWidth + 1) w.classList.add("is-stacked");
  });
}
let fitTimer;
fitTables();
window.addEventListener("resize", () => {
  clearTimeout(fitTimer);
  fitTimer = setTimeout(fitTables, 120);
});
window.addEventListener("load", fitTables);
document.fonts?.ready.then(fitTables);

/* ---------- Accent hue demo: live WCAG contrast for any hue ---------- */

// OKLCH to linear sRGB, clamped to gamut.
function lin(L, C, H) {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((c) => Math.min(1, Math.max(0, c)));
}
const hexLin = (hex) =>
  [1, 3, 5].map((i) => {
    const c = parseInt(hex.substr(i, 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
const Y = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
const ratio = (a, b) => {
  const x = Y(a);
  const y = Y(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

const hueBox = $("[data-hue-demo]");
if (hueBox) {
  const range = $("[data-hue-range]", hueBox);
  const out = $("[data-hue-out]", hueBox);
  const report = $("[data-hue-contrast]", hueBox);
  const presets = $$("[data-hue-set]", hueBox);

  const set = (value) => {
    const h = Math.round(+value) % 360;
    hueBox.style.setProperty("--hue", h);
    range.value = h;
    out.textContent = `${h}°`;
    const dark = document.documentElement.classList.contains("u-theme-dark");
    const ink = dark ? lin(0.85, 0.11, h) : lin(0.47, 0.12, h);
    const soft = dark ? lin(0.25, 0.04, h) : lin(0.965, 0.022, h);
    const surface = hexLin(dark ? "#111820" : "#FCFEFF");
    report.innerHTML =
      `At ${h}° in the ${dark ? "dark" : "light"} theme: accent text on surface ` +
      `<b>${ratio(ink, surface).toFixed(2)}:1</b>, on soft <b>${ratio(ink, soft).toFixed(2)}:1</b>. Both need 4.5.`;
    presets.forEach((b) => b.classList.toggle("is-active", Math.round(+b.dataset.hueSet) === h));
  };

  range.addEventListener("input", () => set(range.value));
  presets.forEach((b) => b.addEventListener("click", () => set(b.dataset.hueSet)));
  new MutationObserver(() => set(range.value)).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  set(range.value);
}

/* ---------- Color primitives: hide stop labels to see the bare ramps ---------- */
$$("[data-ramp-labels]").forEach((box) => {
  const ramps = $("[data-ramps]");
  if (ramps) box.addEventListener("change", () => ramps.classList.toggle("is-bare", !box.checked));
});
