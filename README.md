# mcrowenet

Source for [mcrowe.net](https://mcrowe.net): Michael Crowe's personal site and
portfolio, moving off Webflow.

**Live preview on GitHub Pages: https://autocosm.github.io/mcrowenet/**

The site is plain static HTML, CSS and JavaScript. A small build script turns
the content (JSON for structured fields, Markdown for rich text) and the page
templates into finished HTML files. Nothing is rendered in the browser: every
page arrives complete, and JavaScript only adds behaviour (theme switch,
contact dialog, image viewer…).

The build has **no dependencies**. There's nothing to `npm install`; it uses
only Node.js itself.

## Build it in Terminal

You need [Node.js](https://nodejs.org) 20 or later (`node --version` to check).
From the project folder:

**Build the site** into `dist/`:

```bash
npm run build
```

It takes well under a second and prints something like
`Built 25 pages and 16 assets into dist/ in 55 ms`.

**Preview it** at http://localhost:8080. This builds, starts a local server,
and rebuilds whenever you save a change in `content/` or `src/` (refresh the
browser to see it). Press `Ctrl+C` to stop.

```bash
npm start
```

Without npm, the same commands are `node tools/build.mjs` and
`node tools/serve.mjs`.

## Publish it

Pushing to `main` publishes the site. The GitHub Actions workflow
(`.github/workflows/deploy.yml`) builds it and deploys `dist/` to GitHub Pages
at https://autocosm.github.io/mcrowenet/. Pushes to other branches run the
build as a check without publishing. You can also run it by
hand from the **Actions** tab (**Deploy to GitHub Pages > Run workflow**).

**One-time setup:** in the repository's **Settings > Pages > Build and
deployment**, set **Source** to **GitHub Actions**.

The Pages address has a `/mcrowenet/` prefix, so the workflow builds with
`--base`, which adds the prefix to every root-relative link (`/assets/…`,
`/project/…`). Locally, or once a custom domain like mcrowe.net is set in
Settings > Pages, no prefix is used. To build for a prefix yourself:

```bash
node tools/build.mjs --base /mcrowenet
```

Any other static host works too: run `npm run build` and upload the `dist/`
folder. No rewrite rules are needed, since every page is its own file.

## How it's organized

```
content/                       the CMS: one file per item, as JSON and Markdown
  site.json                    site-wide settings (LinkedIn, resume, form endpoint…)
  projects/<slug>/             case studies: index.json (with the case's color and
                               personas) + one .md per rich text field
  workplaces/<slug>            employers and schools, each with its positions
  topics/                      skill tags
                               (one .json per item, or a folder when it has .md files)
src/
  pages/                       hand-written pages: HTML with front matter
    index.html                 home page             -> /
    design-system/index.html   design system         -> /design-system/
    404.html                   not found             -> /404.html
  templates/                   run at build time only, never in the browser
    layout.mjs                 the <html>/<head> shell every page shares
    collections/               one page per CMS item
      project.mjs              -> /project/<slug>/
    components/                tags usable in pages: <site-header>, <site-footer>,
                               <site-contact-cta>, <contact-dialog>, <case-cards>, <resume-link>
    partials/                  pieces the templates share: case card, subnav, persona card…
    lib/                       html`` helper, joins between collections, icons
  assets/                      copied into dist/assets/
    css/main.css               imports every stylesheet; the build bundles them into one file
    js/site.js                 behaviour on every page: theme switch, contact dialog
    js/pages/                  behaviour per page: home, project, design-system
    js/ui/                     the behaviours themselves (subnav, filter, carousel, image viewer…)
    img/ fonts/
tools/
  build.mjs                    the build
  serve.mjs                    local preview server with rebuild on save
  import-webflow-cms.mjs       Webflow CMS export -> content/
  lib/                         Markdown renderer, HTML-to-Markdown converter, content loader
dist/                          the built site (not committed; made by the build)
docs/                          CMS model and migration notes
reference/webflow/             the original Webflow scripts, kept for porting
```

## What the build does

`tools/build.mjs`, in order:

1. **Loads `content/`.** Every JSON file is read, and each `"field": "name.md"`
   value is replaced by that Markdown file rendered to HTML.
2. **Copies `src/assets/`** to `dist/assets/`. `main.css` and the stylesheets
   it `@import`s become one file, so the browser makes one request for CSS.
3. **Builds pages.** Each HTML file in `src/pages/` becomes a page at the same
   path. Each template in `src/templates/collections/` makes one page per
   item in its collection (projects whose status is `hidden` are skipped).
4. **Fills in components.** Tags like `<site-header></site-header>` are
   replaced by their HTML from `src/templates/components/`, and
   `{{ site.linkedin }}` by the value from `content/site.json`.
5. **Writes** each page inside `src/templates/layout.mjs` to `dist/`, plus a
   `sitemap.xml`, and warns about any link to a page that doesn't exist.

## Editing content

### A case study

Each case study is a folder in `content/projects/`, and the folder name is its
URL (`content/projects/daysheet-app/` → `/project/daysheet-app/`).

- `index.json` holds the structured fields: title, headline, card text,
  outcomes, images, color (the Hue° and three swatches), personas (the
  case's three people, in order), topics, and the positions it came from. Field by field, see
  [`docs/cms-model.md`](docs/cms-model.md).
- Each chapter's text is a Markdown file next to it, numbered in page order:
  `0-overview.md`, `1-problem.md`, `2-insight.md`, `3-decision.md`,
  `4a-gallery.md`…`4d-gallery.md` (the Build chapter), `5-delivery.md`,
  `6-validation.md`, `7-impact.md`, `8-reflection.md`. `index.json` names
  them in its `sections` object, in the same order
  (`"problem": "1-problem.md"`, `"gallery": [{…, "content": "4a-gallery.md"}]`). A
  chapter left out of `index.json`, or whose file is empty, is skipped, and
  the rest are renumbered.

To **add a case study**, copy a project folder, rename it to the new slug,
and edit its files. To **hide one**, set `"status": "hidden"` in its
`index.json`; `"status": "under-construction"` shows it with a Draft badge.
`"sort"` sets its place in the list.

### Writing Markdown

The usual Markdown works: `### Headings`, `**bold**`, `*italic*`,
`[links](https://…)`, `- bullets`, `1. numbered lists`, `> quotes`,
`` `code` ``, and `![images](src "title")`.

Tables use the GitHub syntax that Obsidian also uses, and render as the
site's data table:

```markdown
| Signal | Before | After |
| :--- | ---: | ---: |
| Hard-coded hex values | 71 | **7** |
```

The second row sets each column's alignment (`:---` left, `:---:` center,
`---:` right). Outer pipes are optional; write `\|` for a pipe inside a cell.
For a caption, sorting or the phone stack layout, write the table as HTML
instead (see `saas-design-system/impact.md`).

HTML works too, as in any Markdown. Start a line with a tag such as
`<figure>`, `<div>` or `<table>`, and everything up to the next blank line is
copied into the page as written. Webflow figures, before/after sliders and
embeds came across that way, so they keep their classes:

```html
<figure class="w-richtext-figure-type-image w-richtext-align-fullwidth"><div><img src="…" alt="…" loading="lazy"></div>
<figcaption>Caption text.</figcaption>
</figure>
```

Components work in Markdown as well: a line with
`<resume-link class="button"></resume-link>` adds the "View resume" button.

### Pages

A page in `src/pages/` is the HTML inside `<body>`, with a short front matter
block on top for its `<head>`:

```html
---
title: Design system | Michael Crowe
description: Tokens, components, and build notes for the portfolio.
scripts: /assets/js/pages/design-system.js
---
<a class="visually-hidden" href="#main">Skip to content</a>
<div class="page-wrapper" id="top">
  <site-header></site-header>
  <main id="main">…</main>
  <site-footer></site-footer>
</div>
<contact-dialog></contact-dialog>
```

Front matter keys: `title` (required), `description`, `image` (social
preview), `scripts` (page JavaScript), `noindex: true`. Lines starting with
`#` are comments. To add a page, add an HTML file: `src/pages/about/index.html`
becomes `/about/`. Other files in `src/pages/` (a `robots.txt`, a favicon)
are copied to the same place in `dist/` unchanged.

### Templates and components

Templates are JavaScript template literals that run during the build. The
`html` helper escapes values and joins lists:

```js
html`<h3>${p.headline}</h3>
     <ul>${p.topics.map((t) => html`<li>${t}</li>`)}</ul>`
```

To make a new component, add `src/templates/components/<name-with-hyphen>.mjs`
(see the [README there](src/templates/components/README.md)). To give
another collection its own pages, add a template to
`src/templates/collections/`, modelled on `project.mjs`: it names the
collection, which items get pages, each page's path, and returns the page's
title, description and body.

## Syncing from Webflow

To pull the latest CMS items from Webflow, export each collection's items from
the Webflow Data API (`GET /v2/collections/:id/items`, the `items` array) into
a folder as `projects.json`, `personas.json`, `positions.json`,
`workplaces.json`, `semantic-colors.json` and `topics.json`, then:

```bash
npm run import:webflow -- path/to/export-folder
```

It writes each item into `content/` as JSON plus Markdown, converting rich text
to Markdown and keeping HTML where Markdown can't express it. Colors and
personas are folded into their project and positions into their workplace.
A re-import overwrites the repo-only fields too (such as `seo`), so check
the diff before committing. Items not in
the export are left alone. Keep raw exports out of git: the `.gitignore`
already skips `_webflow-export/`.

## Status

What's left before the site can replace Webflow (images, fonts, the contact
form backend, the custom domain) is in
[`docs/migration-notes.md`](docs/migration-notes.md).
