# Migration notes

Where the Webflow → static move stands, and what's left.

## Source of this scaffold

mcrowe.net itself couldn't be fetched from the build environment, so the
structure, copy, CMS items, class styles and custom code were read from the
Webflow project through its API (site `5e9695a1cd7c08156b4c26a7`).

## Site map

| Webflow | Here | Status |
| --- | --- | --- |
| `/` Home | `src/pages/index.html` | Markup and copy ported |
| `/project/<slug>` Projects template | `src/ui/templates/case-study/case-study.mjs` | Ported |
| `/work-sample/<slug>` Work Samples template | — | Dropped with the Work samples collection |
| `/design-system` | `src/pages/design-system/index.html` + `src/ui/templates/design-system/` | Ported (see below) |
| `/404` | `src/pages/404.html` | New: self-contained canvas art, calm copy and exits (Dec 2026) |
| `/401` password page, `/search` | — | Dropped (not needed on a static host) |
| `/template` (draft) | — | Dropped |
| Unpublished templates (Personas, Topics, Positions/experience, Workplaces, References…) | `content/topics/`, `content/workplaces/`, `content/references/` | Data only, no pages |
| Posts/blog (placeholders only) | `content/posts/` + `src/ui/templates/post/`, `src/pages/writing/index.html` | New: Writing at `/writing/`, built in the repo |

URLs now end in a slash (`/project/saas-design-system/`). Every case study
is its own HTML file (`dist/project/<slug>/index.html`), so
any static host serves it with no rewrite rules, and redirects the Webflow
form without the slash.

## To do before launch

1. **Images.** Mostly done: the Webflow export is in `src/assets/img/` with
   descriptive names, and content points at it. About 75 references had no
   file in the export and still load from Webflow's CDN; the list is in
   `src/assets/img/README.md`. Copy those before Webflow hosting ends.
2. **Fonts.** The site font comes from the Google Fonts API (Plus Jakarta
   Sans for now), so nothing is self-hosted. A temporary picker
   (`molecules/font-trial`) lets you try Figtree, Archivo, Jost and Xmind (Google
   Fonts), Alpino, Author, Excon and Satoshi (Fontshare API; the Fontshare
   license forbids putting the files in a public repo) and Outfit (OFL,
   self-hosted in `src/assets/fonts/outfit/`) on any page; once one is chosen, set it in `FONTS_URL` and `--font-sans` and
   remove the picker (its `font-trial.json` says how).
3. **Contact form.** Pick a backend (Formspree, Netlify Forms, a Cloudflare
   Worker…) and set `contactFormAction` in `content/site.json`. Until then the
   form shows its error message on submit.
4. **Resume.** Done: `resumeUrl` in `content/site.json` points at
   `src/assets/docs/michael-crowe-resume.pdf` (December 2026 version).
5. **Illustration library.** Retired. Webflow layered an inset illustration
   per scene (`cathlab`, `nightroad`, `dojang`, `hospital`, `cabin`,
   `faxdesk`) from `#mc-inset-library`; they were ported, then removed with
   their styles and the scene map (December 2026). Cards and heroes keep the
   Thumbnail Pic, color layers, sheen and hover. The last copy is in git
   history (`src/ui/molecules/case-inset/`).
6. **JavaScript to port.** Done. The last piece, the case hero carousel
   (`case-template-e7.js`), is `src/ui/organisms/case-hero/hero-carousel.js`.
7. **Work sample template.** Dropped: Work samples are retired.
8. **Design system page.** Ported. The Webflow handoff sections (variables,
   class map, CMS, custom code) are kept as written; they describe the
   Webflow build, so edit or drop them once Webflow is retired.
9. **Custom domain.** The site deploys to GitHub Pages
   (`.github/workflows/deploy.yml`). To move mcrowe.net off Webflow, add the
   domain in Settings > Pages; the workflow then builds without the
   `/mcrowenet` prefix. Any other static host works too: publish `dist/`.

## Webflow custom code

Read from the Webflow project's Custom Code settings (site-wide and every
page) on 2026-12-11. Only two places had any:

| Where | What | Here |
| --- | --- | --- |
| Site settings, head | A 99-color legacy palette (`--gray-10` … `--magenta-90`) | End of `src/ui/tokens/tokens.css`. Unused by the current design. |
| Projects Template, head | Image viewer CSS, plus CSS for a chapter dot rail | `src/ui/organisms/image-viewer/image-viewer.css`. Original: `refs/webflow/case-template-page-head.css` |
| Projects Template, footer | Image viewer script, plus a chapter dot rail script | `src/ui/organisms/image-viewer/image-viewer.js`. Original: `refs/webflow/case-template-page-footer.js` |

Home, Work Samples, 404, password, search and the draft Template page have
no custom code. No registered (hosted or inline)
scripts exist.

The image viewer ("zoom mode") also relied on code in page embeds, ported
alongside it:

- Image groups: Previous/Next, dots and swipe (`case-template-e3.js` →
  `organisms/image-viewer/image-viewer.js`)
- Before/after sliders, which open each side in the viewer, plus data
  tables (`system-script.js` → `organisms/rich-text/rich-text.js`)
- Video aspect ratios and drag-to-resize iframe embeds
  (`case-template-e3.js` → `organisms/rich-text/rich-text.js`)

The page head's CMS color bindings (`--rte-glow-bright`,
`--rte-glow-ambient`) are set on `<html>` at build time by
`src/ui/templates/case-study/case-study.mjs`, from the project's color tokens
(`laser-shaft`, `laser-glow`).

**Not ported: the chapter dot rail.** The footer script builds a floating
rail of chapter dots, but it looks for `#section1`–`#section8`. The live
template's chapters are `#problem`, `#insight` and so on, so on mcrowe.net
the script stops with a console warning and the rail never appears. The
sticky subnav covers the same need. To bring the rail back, port the first
half of the footer script and its CSS with the current chapter IDs.

## Already ported

- Static pages from a dependency-free build: `tools/build.mjs` turns
  `content/` (JSON plus Markdown) and `src/` (HTML pages and template
  literals) into complete HTML in `dist/`. Earlier versions used Eleventy,
  then rendered pages in the browser from JSON; this replaces both. Each
  case study now has its own `<title>`, description and canonical URL in its
  HTML, so link previews and crawlers see them without running JavaScript.
- CSS ships as one file: the build inlines `main.css`'s `@import`s.
- All CSS: Webflow class styles plus custom-code CSS, with Webflow variables
  renamed to `tokens.css` names (`--color-ink`, `--space-5`, `--radius-md`…).
  Breakpoints stay at 991 / 767 / 479px.
- Light/dark theme (same `mc-theme` localStorage key, so visitors keep their
  choice).
- Contact dialog, subnav highlighting and reading progress, home page lens
  filter, case study switcher.
- Case study image viewer with zoom, pan, pinch, keyboard and image
  groups; before/after sliders; data tables; resizable embeds.
- Rich text keeps Webflow's markup and classes (`w-richtext`, figure classes,
  `ba-compare`, `rt-table`), with compatible base styles in `reset.css`.

## Design system page

Webflow's `/design-system` page was built from HTML Embeds: one per section,
plus three `<style>` embeds and a closing script. It's organized with Atomic
Design: Overview, Foundations (color, accents, type, spacing, radius,
elevation, motion, illustration), Components (8 atoms, 16 molecules,
11 organisms, 2 templates) and Webflow handoff. Every specimen uses the real
component classes.

| Webflow | Here |
| --- | --- |
| Page structure (`ds-shell`, `ds-nav`, sections) and section embeds | `src/pages/design-system/index.html` |
| Style embeds 1–3 and the closing embed's CSS | `src/ui/templates/design-system/design-system.css`, scoped under `.ds-page`. Originals: `refs/webflow/design-system-*.css` |
| Closing embed script (copy chips, scrollspy, stacked tables, demos, hue demo) | `src/ui/templates/design-system/design-system.js`. Original: `refs/webflow/design-system-footer.js` |
| Short token names the embeds use (`--ink`, `--small`, `--dur-fast`…) | Aliases in `src/ui/tokens/tokens.css` |

Components the page documents that weren't in the repo yet, now added:
status pill (`atoms/status-pill`), artifact index
(`molecules/artifact-index`), `case-hero_read` and `case-hero_note`
(`organisms/case-hero`) and `avatar_img` (`templates/home`), all under
`src/ui/`. A generated Component contracts section (`<ui-specimens>`)
renders every contract's `examples`. Specimen images still load from
Webflow's CDN (to-do 1).

