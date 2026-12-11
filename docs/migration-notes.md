# Migration notes

Where the Webflow → static move stands, and what's left.

## Source of this scaffold

mcrowe.net itself couldn't be fetched from the build environment, so the
structure, copy, CMS items, class styles and custom code were read from the
Webflow project through its API (site `5e9695a1cd7c08156b4c26a7`).

## Site map

| Webflow | Here | Status |
| --- | --- | --- |
| `/` Home | `public/index.html` | Markup and copy ported |
| `/project/<slug>` Projects template | `public/project/index.html` + `js/pages/project.js` | Ported |
| `/work-sample/<slug>` Work Samples template | `public/work-sample/index.html` + `js/pages/work-sample.js` | Bones only |
| `/design-system` | `public/design-system/index.html` + `js/pages/design-system.js` | Ported (see below) |
| `/404` | `public/404.html` | Placeholder wording |
| `/401` password page, `/search` | — | Dropped (not needed on a static host) |
| `/template` (draft) | — | Dropped |
| Unpublished templates (Personas, Topics, Positions/experience, Workplaces, References, Posts/blog…) | — | Data only, no pages |

URLs now end in a slash (`/project/saas-design-system/`). The rewrite rules
in `public/_redirects` match both forms. See the README for how collection
URLs work on hosts without rewrites.

## To do before launch

1. **Images.** Everything except the avatar still loads from Webflow's CDN.
   Write a script that downloads every `cdn.prod.website-files.com` /
   `uploads-ssl.webflow.com` URL in `public/data/*.json` (including
   `ogImage` in `site.json`) into `public/assets/img/`, and rewrites the
   references.
2. **Fonts.** Add licensed TT Norms Pro `.woff2` files (see
   `public/assets/fonts/README.md`).
3. **Contact form.** Pick a backend (Formspree, Netlify Forms, a Cloudflare
   Worker…) and set `contactFormAction` in `public/data/site.json`. Until then the
   form shows its error message on submit.
4. **Resume.** Set `resumeUrl` in `public/data/site.json`; the "View resume"
   buttons stay hidden until it's set.
5. **Illustration library.** Cards and case heroes on Webflow layered an
   inset illustration per scene (`cathlab`, `nightroad`, `dojang`, `hospital`,
   `cabin`, `faxdesk`) from `#mc-inset-library`. CSS and markup are ported
   (`components/case-card-insets.css`, `js/templates/case-inset.js`), but the
   live Webflow cards and heroes no longer show insets, so nothing renders
   them. Call `insetFor(scene)` inside `.case-card_art` to bring them back.
   The b-roll SVG scenes were not ported: the Thumbnail Pic images replaced them.
6. **JavaScript to port.** Done. The last piece, the case hero carousel
   (`case-template-e7.js`), is `js/ui/hero-carousel.js`.
7. **Work sample template.** Port the Webflow template's real markup.
8. **Design system page.** Ported. The Webflow handoff sections (variables,
   class map, CMS, custom code) are kept as written; they describe the
   Webflow build, so edit or drop them once Webflow is retired.
9. **CSS loading.** `main.css` uses `@import`, which the browser fetches as
   a chain. If it's slow in testing, switch to `<link>` tags per page (no
   build step needed).
10. **Hosting.** Choose a static host and publish the `public/` folder.
    Netlify or Cloudflare Pages read `public/_redirects` for the collection
    URLs; on other hosts, add the same two rewrites.
11. **Link previews for case studies.** Pages render in the browser, so
    crawlers that don't run JavaScript see the template's generic `<title>`
    and Open Graph tags. If that matters, either add a short static HTML
    file per case study holding just its `<head>` tags, or use the host's
    edge functions to inject them.

## Webflow custom code

Read from the Webflow project's Custom Code settings (site-wide and every
page) on 2026-12-11. Only two places had any:

| Where | What | Here |
| --- | --- | --- |
| Site settings, head | A 99-color legacy palette (`--gray-10` … `--magenta-90`) | End of `css/tokens.css`. Unused by the current design. |
| Projects Template, head | Image viewer CSS, plus CSS for a chapter dot rail | `css/pages/case-study-chrome.css` (viewer). Original: `reference/webflow/case-template-page-head.css` |
| Projects Template, footer | Image viewer script, plus a chapter dot rail script | `js/ui/image-viewer.js` (viewer). Original: `reference/webflow/case-template-page-footer.js` |

Home, Work Samples, 404, password, search and the draft Template page have
no custom code. No registered (hosted or inline)
scripts exist.

The image viewer ("zoom mode") also relied on code in page embeds, ported
alongside it:

- Image groups: Previous/Next, dots and swipe (`case-template-e3.js` →
  `js/ui/image-viewer.js`)
- Before/after sliders, which open each side in the viewer, plus data
  tables (`system-script.js` → `js/ui/rich-text.js`)
- Video aspect ratios and drag-to-resize iframe embeds
  (`case-template-e3.js` → `js/ui/rich-text.js`)

The page head's CMS color bindings (`--rte-glow-bright`,
`--rte-glow-ambient`) are set by `js/pages/project.js` from the project's
color tokens (`laser-shaft`, `laser-glow`).

**Not ported: the chapter dot rail.** The footer script builds a floating
rail of chapter dots, but it looks for `#section1`–`#section8`. The live
template's chapters are `#problem`, `#insight` and so on, so on mcrowe.net
the script stops with a console warning and the rail never appears. The
sticky subnav covers the same need. To bring the rail back, port the first
half of the footer script and its CSS with the current chapter IDs.

## Already ported

- No build step: the Eleventy templates became HTML pages plus small ES
  module renderers (`public/assets/js/`), and the Markdown content files
  became `public/data/*.json`.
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
| Page structure (`ds-shell`, `ds-nav`, sections) and section embeds | `public/design-system/index.html` |
| Style embeds 1–3 and the closing embed's CSS | `css/pages/design-system.css`, scoped under `.ds-page`. Originals: `reference/webflow/design-system-*.css` |
| Closing embed script (copy chips, scrollspy, stacked tables, demos, hue demo) | `js/pages/design-system.js`. Original: `reference/webflow/design-system-footer.js` |
| Short token names the embeds use (`--ink`, `--small`, `--dur-fast`…) | Aliases in `css/tokens.css` |

Components the page documents that weren't in the repo yet, now added:
status pill (`components/status-pill.css`), artifact index
(`components/artifact-index.css`), `case-hero_read` and `case-hero_note`
(`pages/case-hero.css`), `avatar_img` (`pages/home.css`) and the inset
templates (`js/templates/case-inset.js`). Specimen images still load from
Webflow's CDN (to-do 1).

