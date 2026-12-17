# Images

Images copied from Webflow (via the "Asset Load" Drive export, December 2026),
renamed to describe what they show. Content and pages reference them as
`/assets/img/...`; the build adds the `/mcrowenet` prefix on GitHub Pages.

| Folder | What |
| --- | --- |
| `mc-av.webp` | Home page avatar |
| `projects/<slug>/` | One folder per case study: `illustration.webp` (card art), `hero-N-mobile` / `hero-N-desktop` (hero carousel; an animated slide is `hero-N-<feature>.gif` plus a `.webp` still of its first frame, and the screenshot it replaced is kept, unreferenced, as `hero-N-<orientation>.backup.webp`), `compare-*-before` / `-after` (before/after sliders), and descriptively named gallery and rich-text images |
| `personas/` | Persona portraits, named after the persona |
| `brand/` | `logo-mark-tile.svg` (favicon, the mark on its tile), `logo-mark-notile.svg` (the bare mark in `currentColor`, so CSS colors it), PNG favicons |
| `icons/topics/` | One SVG per topic, `<topic slug>.svg` (the topic's `icon`). The faded look is CSS (`.tag_icon.is-faded`), not a second file |
| `references/` | Reference portraits, `<reference slug>.jpg` |
| `og/` | Link-preview images (1200×630 JPEG), made by `npm run og` |
| `variants/` | Full-size WebP copies (lossless for PNG), made by `npm run images`; listed in `images.json`. Don't edit by hand |

Some files in the case study folders were in the export but aren't
referenced anywhere yet; they're here so nothing has to be pulled from
Webflow later.

## Dropped

Removed in December 2026 because nothing used them:

| File | Why |
| --- | --- |
| `about/avatar-webcam.png` | Replaced by `mc-av.webp` |
| `about/career-timeline.png` | Replaced by the interactive career map (`<career-map>`) |
| `variants/about/*` | WebP copies of the two files above |
| `brand/logo-mark-cyan.svg`, `brand/logo-mark-white.svg` | Color the mark with CSS from `logo-mark-notile.svg` or `logo-mark-tile.svg` instead |
| `icons/color-black.svg`, `icons/color-white-32.svg`, `icons/gfx-white.svg` | Duplicates of their `icons/topics/` icons |
| `icons/monitor.svg` | Unused |

`brand/logo-mark-currentcolor.svg` was renamed `brand/logo-mark-notile.svg`.

## Responsive variants

`npm run images` (tools/images.mjs) makes the WebP files in `variants/`
with an encoder installed on your computer (ImageMagick, cwebp or FFmpeg)
and writes `images.json`. Each copy has the original's pixel size (zoom
needs full resolution), and the build points the `<img>` at it with
`srcset`; the original stays the `src`. A lazy `<img>` without `width`/`height` also gets its pixel size from `images.json`, so it holds its space before it loads (subnav jumps land on the right chapter). Resized copies are opt-in
(`--widths`) and only used where a tag sets `sizes`. After adding or replacing an
image, run it again and commit `variants/` and `images.json`. Skipped:
`og/`, `brand/`, `icons/`, files that are already WebP and files under 40 KB.

## Webflow's CDN

Nothing loads from Webflow anymore. The last 33 images (case card splash and
screens images, and the `saas-design-system` gallery) were saved by hand and
imported in December 2026 with
`npm run fetch:webflow -- --from <folder>`, which matches files by their
Webflow asset id or name (subfolders included) and rewrites the references.
If a new Webflow URL turns up, the same command (or plain
`npm run fetch:webflow` where `cdn.prod.website-files.com` and
`uploads-ssl.webflow.com` are reachable) brings it in; then run
`npm run images`.
