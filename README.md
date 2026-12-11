# mcrowenet

Source for [mcrowe.net](https://mcrowe.net): Michael Crowe's personal site and
portfolio, moving off Webflow.

It's plain HTML, CSS and JavaScript (ES modules) that fill themselves in from
JSON files. **There's no build step:** the `public/` folder is the website,
exactly as it's served.

## Quick start

```bash
npm start
```

That runs `node tools/serve.mjs`, a small preview server for `public/` at
http://localhost:8080. It has no dependencies, so there's nothing to install.
It's only needed because of the collection-page URLs (see
[URLs](#urls-for-collection-pages)); any static server shows the other pages.

Node 20 or later (see `.nvmrc`), only for the tools. The site itself needs
nothing but a static host.

## How it's organized

```
public/                      the website: deploy this folder as-is
  index.html                 home page               /
  design-system/index.html   design system           /design-system/
  404.html                   not found
  project/index.html         Projects template       /project/<slug>/
  work-sample/index.html     Work Samples template   /work-sample/<slug>/
  _redirects                 URL rewrites for collection pages (Netlify, Cloudflare Pages)
  data/                      the "CMS": one JSON file per collection
    site.json                site-wide settings (LinkedIn, resume, form endpoint…)
    projects.json            6 case studies (have pages)
    work-samples.json        16 samples (have pages)
    personas.json topics.json positions.json workplaces.json
    colors.json sample-categories.json
                             data only: they feed the pages above
  assets/
    css/main.css             imports tokens, reset, base, layout, components, pages
    js/
      site.js                loaded by every page
      chrome.js              <site-header>, <site-footer>, <site-contact-cta>, <contact-dialog>
      lib/html.js            html`` templating with escaping
      lib/cms.js             loads /data/*.json, joins references, case meta
      lib/icons.js           inline SVG icons
      templates/             case card, case insets, case switcher, persona card, subnav, not found
      pages/                 one module per page: home, project, work-sample, design-system
      ui/                    behaviours: theme, contact, subnav, lens filter, case switcher, toast,
                             image viewer (zoom mode), rich text (before/after, tables, embeds)
    fonts/ img/
tools/
  serve.mjs                  local preview server with the same rewrites as _redirects
  import-webflow-cms.mjs     Webflow CMS export -> public/data/*.json
reference/webflow/           the original Webflow scripts, kept for porting
docs/                        CMS model and migration notes
```

## The CMS, without a CMS

Webflow collection pages are a template plus items. Here it's the same idea,
done in the browser:

- **Items** live in `public/data/<collection>.json`, one array per collection.
  Rich text fields are HTML strings.
- **Templates** are HTML pages. `public/project/index.html` is the one page
  every case study uses; `assets/js/pages/project.js` reads the slug from the
  URL, loads the JSON, and renders the case study into it.
- **References** between collections are stored as slugs
  (`"positions": ["mami-design-director"]`) and resolved in
  `assets/js/lib/cms.js` (`pick`, `bySlug`, `caseMeta`).
- **Static pages** (home, design system) are written in HTML. Only their
  collection lists, such as the home page's case study cards, come from JSON.
- **Shared chrome** (header, footer, contact band, contact dialog) is a set of
  custom elements in `assets/js/chrome.js`, so it's written once.

To add a case study, copy an item in `public/data/projects.json`, change its
`slug` and fields, and reload. Set `"status": "hidden"` to keep it off the
site, or `"status": "under-construction"` to show it with a Draft badge.

Field-by-field mapping from Webflow is in [`docs/cms-model.md`](docs/cms-model.md).
What's left before the site can replace Webflow is in
[`docs/migration-notes.md`](docs/migration-notes.md).

## URLs for collection pages

Case studies keep their Webflow addresses (`/project/<slug>/`), but there's no
file at that path: one template page serves them all. Each host needs to be
told that:

- **Netlify, Cloudflare Pages:** `public/_redirects` already does it.
- **GitHub Pages and other hosts without rewrites:** they serve `404.html`,
  which sends the visitor on to `/project/?slug=<slug>`. It works, but the
  address changes and the first response is a 404.
- **Locally:** `npm start` applies the same rules.

The template pages also accept `?slug=` directly, so
`/project/?slug=daysheet-app` works on any server.

## Trade-offs of rendering in the browser

- Case study and work sample pages are empty until their JavaScript runs.
  Google runs it; link previews (LinkedIn, Slack, iMessage) don't, so shared
  case study links show the site-wide title, description and image.
- Every page needs JavaScript for its header, footer and contact dialog.
- `projects.json` is about 200 KB (about 50 KB compressed) and the home page
  loads all of it for the cards.
