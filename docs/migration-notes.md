# Migration notes

Where the Webflow → static move stands, and what's left.

## Source of this scaffold

mcrowe.net itself couldn't be fetched from the build environment, so the
structure, copy, CMS items, class styles and custom code were read from the
Webflow project through its API (site `5e9695a1cd7c08156b4c26a7`).

## Site map

| Webflow | Here | Status |
| --- | --- | --- |
| `/` Home | `src/index.njk` → `/` | Markup and copy ported |
| `/project/<slug>` Projects template | `layouts/project.njk` → `/project/<slug>/` | Ported |
| `/work-sample/<slug>` Work Samples template | `layouts/work-sample.njk` | Bones only |
| `/design-system` | `src/design-system.njk` | Stub (tokens + components) |
| `/404` | `src/404.njk` → `/404.html` | Placeholder wording |
| `/401` password page, `/search` | — | Dropped (not needed on a static host) |
| `/template` (draft) | — | Dropped |
| Unpublished templates (Personas, Topics, Positions/experience, Workplaces, References, Posts/blog…) | — | Data only, no pages |

URLs now end in a slash (`/project/saas-design-system/`). Most static hosts
redirect the slashless form; add explicit redirects if the host doesn't.

## To do before launch

1. **Images.** Everything except the avatar still loads from Webflow's CDN.
   Write a script that downloads every `cdn.prod.website-files.com` /
   `uploads-ssl.webflow.com` URL in `src/content/**` and `site.ogImage` into
   `src/assets/img/`, and rewrites the references.
2. **Fonts.** Add licensed TT Norms Pro `.woff2` files (see
   `src/assets/fonts/README.md`).
3. **Contact form.** Pick a backend (Formspree, Netlify Forms, a Cloudflare
   Worker…) and set `contactFormAction` in `src/_data/site.js`. Until then the
   form shows its error message on submit.
4. **Resume.** Set `resumeUrl` in `src/_data/site.js`; the "View resume"
   buttons stay hidden until it's set.
5. **Illustration library.** Cards and case heroes on Webflow layered an
   inset illustration per scene (`cathlab`, `nightroad`, `dojang`, `hospital`,
   `cabin`, `faxdesk`) from `#mc-inset-library`. The CSS is ported
   (`components/case-card-insets.css`); the markup templates aren't yet.
6. **JavaScript still to port** from `reference/webflow/`:
   - hero carousel with controls (`case-template-e7.js`)
   - image viewer and chapter nav (`case-template-page-footer.js`)
   - before/after slider and data-table helpers (`system-script.js`)
   - image-group detection inside rich text (`case-template-e3.js`)
7. **Work sample template.** Port the Webflow template's real markup.
8. **Design system page.** Port the Webflow `/design-system` content.
9. **CSS bundling.** `main.css` uses `@import`; bundle and minify for
   production (Lightning CSS or similar).
10. **Hosting.** Choose a static host, point the domain, and add redirects
    for any old URLs.

## Already ported

- All CSS: Webflow class styles plus custom-code CSS, with Webflow variables
  renamed to `tokens.css` names (`--color-ink`, `--space-5`, `--radius-md`…).
  Breakpoints stay at 991 / 767 / 479px.
- Light/dark theme (same `mc-theme` localStorage key, so visitors keep their
  choice).
- Contact dialog, subnav highlighting and reading progress, home page lens
  filter, case study switcher.
- Rich text keeps Webflow's markup and classes (`w-richtext`, figure classes,
  `ba-compare`, `rt-table`), with compatible base styles in `reset.css`.
