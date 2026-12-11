# Images

Images copied from Webflow (via the "Asset Load" Drive export, December 2026),
renamed to describe what they show. Content and pages reference them as
`/assets/img/...`; the build adds the `/mcrowenet` prefix on GitHub Pages.

| Folder | What |
| --- | --- |
| `mc-av.webp` | Home page avatar |
| `projects/<slug>/` | One folder per case study: `illustration.webp` (card art), `hero-N-mobile` / `hero-N-desktop` (hero carousel), `compare-*-before` / `-after` (before/after sliders), and descriptively named gallery and rich-text images |
| `personas/` | Persona portraits, named after the persona |
| `brand/` | Logo mark variants and favicon (not wired up yet) |
| `about/` | Extra portraits and the career timeline (not wired up yet) |
| `icons/` | Loose icons from the export (not wired up yet) |

Some files in `brand/`, `about/`, `icons/` and the case study folders were in
the export but aren't referenced anywhere yet; they're here so nothing has to
be pulled from Webflow later.

## Still on Webflow's CDN

These references had no matching file in the export, so they still load from
`cdn.prod.website-files.com` / `uploads-ssl.webflow.com`:

- Topic icons in `content/topics/` (`icon_*`, `huge_*`) and the icons and
  color GIF on the design system page
- `huge_dev.svg` / `huge_seo.svg` in `content/positions/atrcabins-web-designer/in-depth.md`
- Case card splash and screens images (`cs_*--00_splash.png`, `*_screens.png`,
  `daysheet-hero__TEMP.png`) in each `content/projects/*/index.json`
- `ogImage` (`og-mcrowe.png`) in `content/site.json`
- About 20 gallery images in the `saas-design-system` case study

Find them with `grep -rn "website-files.com\|webflow.com" content src`.
