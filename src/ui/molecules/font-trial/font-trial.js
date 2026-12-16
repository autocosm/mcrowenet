// TEMPORARY font trial (see font-trial.json for how to remove it).
// Builds the picker, swaps --font-sans and loads the chosen family from the
// Google Fonts API on demand. The first font is the site default.

export const FONTS = ["Plus Jakarta Sans", "Figtree", "Archivo", "Jost", "Xmind"];
const KEY = "mc-font";

export function fontHref(name) {
  return `https://fonts.googleapis.com/css2?family=${name.replace(/ /g, "+")}:ital,wght@0,300..800;1,300..800&display=swap`;
}

function apply(name) {
  const root = document.documentElement;
  if (name === FONTS[0]) {
    root.style.removeProperty("--font-sans");
  } else {
    if (!document.querySelector(`link[data-font-trial="${name}"]`)) {
      const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href: fontHref(name) });
      link.dataset.fontTrial = name;
      document.head.append(link);
    }
    root.style.setProperty("--font-sans", `"${name}", system-ui, sans-serif`);
  }
  try {
    if (name === FONTS[0]) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, name);
  } catch {}
  // Layout that measures text (e.g. the career map's lines) listens for this.
  document.fonts?.ready.then(() => dispatchEvent(new Event("resize")));
}

export function initFontTrial() {
  let current = FONTS[0];
  try { current = FONTS.includes(localStorage.getItem(KEY)) ? localStorage.getItem(KEY) : FONTS[0]; } catch {}
  const box = document.createElement("div");
  box.className = "font-trial";
  box.innerHTML = `<label class="font-trial_label" for="font-trial-select">Font</label><select class="font-trial_select" id="font-trial-select"></select>`;
  const select = box.querySelector("select");
  for (const f of FONTS) select.append(new Option(f, f, false, f === current));
  select.addEventListener("change", () => apply(select.value));
  document.body.append(box);
}
