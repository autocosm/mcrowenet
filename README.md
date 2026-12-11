# mcrowenet

Source for [mcrowe.net](https://mcrowe.net): Michael Crowe's personal site and
portfolio, moving off Webflow to plain static pages built with
[Eleventy](https://www.11ty.dev/).

## Quick start

```bash
npm install
npm start          # dev server with live reload at http://localhost:8080
npm run build      # writes the static site to _site/
```

Node 20 or later (see `.nvmrc`).

## How it's organized

```
eleventy.config.js        collections, filters, folders
lib/case-meta.js          build-time joins (client, years, lenses, accent color)
src/
  index.njk               home page        -> /
  design-system.njk       design system    -> /design-system/   (stub)
  404.njk                 not found        -> /404.html
  _data/site.js           site-wide settings (URLs, resume, form endpoint)
  _includes/
    layouts/
      base.njk            <head>, header, contact band, footer, dialog
      project.njk         Projects collection template     -> /project/<slug>/
      work-sample.njk     Work Samples collection template -> /work-sample/<slug>/
    partials/             header, footer, case card, subnav, persona card, icons…
  content/                the "CMS": one Markdown file per item
    projects/             6 case studies (have pages)
    work-samples/         16 samples (have pages)
    personas/ topics/ positions/ workplaces/ colors/ sample-categories/
                          data only: they feed the pages above
  assets/
    css/main.css          imports tokens, reset, base, layout, components, pages
    js/site.js            imports the behaviour modules
    fonts/ img/
tools/import-webflow-cms.mjs   one-off Webflow CMS export -> src/content/
reference/webflow/        the original Webflow scripts, kept for porting
docs/                     CMS model and migration notes
```

## The CMS, without a CMS

Webflow collection pages are a template plus items. Here it's the same idea:

- **Items** are files in `src/content/<collection>/<slug>.md`. Every field is
  in the YAML front matter; rich text fields are HTML in a `|` block.
- **Templates** are layouts. `src/content/projects/projects.11tydata.js` says
  "render every project with `layouts/project.njk` at `/project/<slug>/`".
- **References** between collections are stored as slugs
  (`positions: [mami-design-director]`) and resolved in templates with the
  `findBySlug`, `whereSlugIn` and `where` filters, or by `caseMeta()`.

To add a case study, copy an existing file in `src/content/projects/`, change
the `slug` and fields, and rebuild. Set `status: hidden` to keep it off the
site, or `status: under-construction` to show it with a Draft badge.

Field-by-field mapping from Webflow is in [`docs/cms-model.md`](docs/cms-model.md).
What's left before the site can replace Webflow is in
[`docs/migration-notes.md`](docs/migration-notes.md).
