// Where the file behind a public image URL lives. No dependencies.
//
// Images that belong to one CMS item live with that item in content/
// (tools/lib/content.mjs registers them while it loads content); everything
// else is under src/assets/. Build-time code that needs to read an image by
// its URL (gif.mjs, tools/og-images.mjs) asks fileOf() instead of guessing.
//
//   fileOf("/assets/img/projects/daysheet-app/hero-1.png")
//     -> /…/content/projects/daysheet-app/images/hero-1.png
//   fileOf("/assets/img/brand/logo-mark-tile.svg")
//     -> /…/src/assets/img/brand/logo-mark-tile.svg

import path from "node:path";
import { fileURLToPath } from "node:url";

const SRC = fileURLToPath(new URL("..", import.meta.url));

/** Public URL -> absolute file, for every content item image. Filled by loadContent(). */
export const media = new Map();

/** The file behind a root-relative URL: a content item image, else a file under src/. */
export function fileOf(url) {
  const clean = decodeURIComponent(String(url).split(/[?#]/)[0]);
  return media.get(clean) || path.join(SRC, clean.replace(/^\//, ""));
}
