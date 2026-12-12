// Color ramps: fills each empty [data-ramp="<hue>"] with nine OKLCH swatches
// (System/Script in Webflow). Used by the design system page's inset specimens.

/** Nine-step lightness ramp at the element's hue (System/Script in Webflow). */
export function fillRamps(root = document) {
  root.querySelectorAll("[data-ramp]").forEach((ramp) => {
    if (ramp.children.length) return;
    const hue = ramp.getAttribute("data-ramp");
    [0.96, 0.9, 0.82, 0.74, 0.66, 0.58, 0.5, 0.42, 0.34].forEach((l) => {
      const swatch = document.createElement("span");
      swatch.style.background = `oklch(${l} ${l > 0.9 ? 0.03 : 0.12} ${hue})`;
      ramp.append(swatch);
    });
  });
}
