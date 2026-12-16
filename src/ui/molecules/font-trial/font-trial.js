// TEMPORARY font trial (see font-trial.json for how to remove it).
// Builds the picker, swaps --font-sans and loads the chosen family on demand.
// The first font is the site default. Sources:
//   google     Google Fonts API, weights 300–800, upright and italic
//   fontshare  Fontshare API (their license doesn't allow the files in a
//              public repo); "@1,2" asks for the variable upright and italic
//   local      @font-face in font-trial.css, files in src/assets/fonts/

export const FONTS = [
  { name: "Plus Jakarta Sans", source: "google" },
  { name: "Figtree", source: "google" },
  { name: "Archivo", source: "google" },
  { name: "Jost", source: "google" },
  { name: "Xmind", source: "google" },
  { name: "Alpino", source: "fontshare", slug: "alpino@1" },
  { name: "Author", source: "fontshare", slug: "author@1,2" },
  { name: "Excon", source: "fontshare", slug: "excon@1" },
  { name: "Outfit", source: "local" },
  { name: "Satoshi", source: "fontshare", slug: "satoshi@1,2" },
];
const KEY = "mc-font";

function hrefFor(f) {
  if (f.source === "google") return `https://fonts.googleapis.com/css2?family=${f.name.replace(/ /g, "+")}:ital,wght@0,300..800;1,300..800&display=swap`;
  if (f.source === "fontshare") return `https://api.fontshare.com/v2/css?f[]=${f.slug}&display=swap`;
  return "";
}

function apply(f) {
  const root = document.documentElement;
  const href = hrefFor(f);
  if (href && !document.querySelector(`link[data-font-trial="${f.name}"]`)) {
    const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href });
    link.dataset.fontTrial = f.name;
    document.head.append(link);
  }
  const isDefault = f === FONTS[0];
  if (isDefault) root.style.removeProperty("--font-sans");
  else root.style.setProperty("--font-sans", `"${f.name}", system-ui, sans-serif`);
  // FONT_TRIAL_BOOT in layout.mjs reads these two keys before first paint.
  try {
    if (isDefault) { localStorage.removeItem(KEY); localStorage.removeItem(`${KEY}-href`); }
    else { localStorage.setItem(KEY, f.name); localStorage.setItem(`${KEY}-href`, href); }
  } catch {}
  // Layout that measures text (e.g. the career map's lines) listens for this.
  document.fonts?.ready.then(() => dispatchEvent(new Event("resize")));
}

export function initFontTrial() {
  let current = "";
  try { current = localStorage.getItem(KEY) || ""; } catch {}
  const box = document.createElement("div");
  box.className = "font-trial";
  box.innerHTML = `<label class="font-trial_label" for="font-trial-select">Font</label><select class="font-trial_select" id="font-trial-select"></select>`;
  const select = box.querySelector("select");
  for (const [label, list] of [["Google Fonts", FONTS.filter((f) => f.source === "google")], ["Fontshare", FONTS.filter((f) => f.source !== "google")]]) {
    const group = Object.assign(document.createElement("optgroup"), { label });
    for (const f of list) group.append(new Option(f.name, f.name, false, f.name === current || (!current && f === FONTS[0])));
    select.append(group);
  }
  select.addEventListener("change", () => apply(FONTS.find((f) => f.name === select.value)));
  document.body.append(box);
}
