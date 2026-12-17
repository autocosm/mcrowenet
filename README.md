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

**Check it** before you push: `npm run check` builds, then runs
`tools/check.mjs` over every page in `dist/` (doctype, `lang`, a complete
`<head>` with description, canonical, Open Graph and X card tags and an
og:image that exists in the build, exactly one `<h1>`, `alt` on every
`<img>`, no duplicate ids, balanced tags). It lists each problem as
`page: problem` and fails on any. The deploy workflow runs it too.

### Other tools

None of these run during the build. Each uses only Node, plus, where noted,
a program already installed on your computer.

| Command | What it does |
| --- | --- |
| `npm run new:post -- "Title"` | Starts a post: `content/posts/yyyymmdd_<slug>/` with `index.json` (draft) and `body.md`. `--date 2026-12-20`, `--slug short-name` and `--hue 160` are optional (the default hue is the previous post's + 137.5°) |
| `npm run images` | Makes a full-size WebP copy of each PNG and JPEG in `src/assets/img/` and in content items' `images/` folders (lossless for PNG, so screenshots stay pixel-exact for zooming; quality 90 for JPEG) into `src/assets/img/variants/`, and lists them in `src/assets/img/images.json`. Needs ImageMagick (`magick` or `convert`), libwebp (`cwebp`) or FFmpeg; on a Mac, `brew install webp`. Run it after adding or changing images and commit both. `--force` remakes all, `--clean` removes them, `--widths 960,1600` also makes narrower copies |
| `npm run og` | Renders the link-preview images in `src/assets/img/og/` with your local Chrome |
| `npm run fetch:webflow` | Downloads images that still load from Webflow's CDN next to the content item that uses them (`images/`, or `<item>.<ext>` for a topic or reference; anything else to `src/assets/img/webflow/`) and points the content at the copies |
| `npm run import:webflow` | Webflow CMS export -> `content/` |

**How images use the WebP copies:** the build reads `images.json` and gives
each `<img>` whose `src` it lists `srcset="<copy>.webp"`: same pixels, fewer
bytes, so layout and the image viewer's zoom are unchanged. The original
stays as `src`. Narrower copies (`--widths`) are used only on tags that set
`sizes` or `data-sizes="…"`, because a `sizes` guess changes how wide an
image renders when CSS doesn't size it. An `<img>` with its own `srcset` is
left alone.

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

Link previews (Open Graph, X cards, JSON-LD images) need absolute URLs on
the host that serves the page, so the workflow also passes
`--site-url https://autocosm.github.io/mcrowenet` (from
`actions/configure-pages`). `og:image`, `og:url` and `twitter:image` use it;
`<link rel="canonical">`, the sitemap and JSON-LD ids stay on `url` in
`content/site.json` (https://mcrowe.net). Without `--site-url`, everything
uses `site.json`'s `url`. After the domain moves to GitHub Pages, both are
the same.

**URL attributes:** `--base` rewrites the attributes listed in `URL_ATTRS`
and `URL_LIST_ATTRS` at the top of the URL section in `tools/build.mjs`,
plus CSS `url()`. A new attribute that holds a site path goes in that list.

Any other static host works too: run `npm run build` and upload the `dist/`
folder. No rewrite rules are needed, since every page is its own file.

## How it's organized

```
content/                       the CMS: one folder per item (JSON, Markdown, images)
  site.json                    site-wide settings (LinkedIn, resume, form endpoint…)
  projects/<slug>/             case studies: index.json (with the case's color and
                               personas) + one .md per rich text field
    images/                    the case's own images (personas/ for its persona portraits)
  posts/yyyymmdd_<slug>/       Writing: index.json + body.md, pages at /writing/<slug>/
    images/                    the post's own images
  workplaces/<slug>/           employers and schools: index.json, each with its positions
  topics/<slug>/               skill tags: index.json (hue for Writing tags) + icon.svg
  references/<slug>/           testimonials (no contact details): index.json + photo.jpg,
                               shown on the case studies that list them in `references`
  career.json                  the home page career map: lanes, layout, chapters,
                               roles not in workplaces, tools per skill
src/
  pages/                       hand-written pages: HTML with front matter
    index.html                 home page             -> /
    writing/index.html         Writing index         -> /writing/
    design-system/index.html   design system         -> /design-system/
    404.html                   not found             -> /404.html (self-contained art)
  ui/                          the components, by Atomic Design level (see src/ui/README.md)
    tokens/tokens.css          design tokens
    base/                      reset, element defaults, layout utilities
    atoms/<name>/              button, badge, tag, icon, resume link, aurora…
    molecules/<name>/          theme switch, fact list, persona card, case switcher, post meta…
    organisms/<name>/          site header, case card, case hero, post card, post header…
    templates/<name>/          layout (the <head>), case study (one page per project),
                               post (one page per post), home, writing index, design system
                               each folder: <name>.json contract, .hbs markup,
                               .mjs view model, .css, .js
  lib/                         build-time helpers: html``, SEO head, joins between collections
  lib/media.mjs                which file is behind an image URL (content item or src/assets/)
  assets/                      copied into dist/assets/ as they are: img/ docs/
    img/                       site-wide images only: brand, avatar, og/, post placeholder
    img/variants/, images.json WebP variants and their list (made by npm run images)
tools/
  build.mjs                    the build
  check.mjs                    checks the built pages (npm run check)
  serve.mjs                    local preview server with rebuild on save
  new-post.mjs                 starts a dated post folder
  images.mjs                   WebP variants, with a locally installed encoder
  og-images.mjs                link-preview images, with local Chrome
  fetch-webflow-images.mjs     images still on Webflow's CDN -> next to the content using them
  import-webflow-cms.mjs       Webflow CMS export -> content/
  lib/                         content loader, Markdown renderer, HTML-to-Markdown,
                               hbs.mjs (the template engine), ui.mjs (the component registry),
                               images.mjs (srcset), specimens.mjs (design system contracts)
dist/                          the built site (not committed; made by the build)
docs/                          CMS model and migration notes
refs/webflow/                  the original Webflow scripts, kept for porting
```

## What the build does

`tools/build.mjs`, in order:

1. **Loads `content/`.** Every JSON file is read, and each `"field": "name.md"`
   value is replaced by that Markdown file rendered to HTML. A relative image
   path (`"images/hero-1.png"`, `![…](images/diagram.png)`) is replaced by
   that item image's public URL (see "Images" below); a missing one fails the
   build. **Loads `src/ui/`** and checks every component's contract (see below).
2. **Copies `src/assets/`** to `dist/assets/`, and each content item's images
   to their `/assets/img/…` URLs. Every stylesheet in `src/ui/`
   becomes one file, `assets/css/main.css`, in Atomic Design order: tokens,
   base, atoms, molecules, organisms, templates. The components' browser
   modules are copied to `assets/ui/`.
3. **Builds pages.** Each HTML file in `src/pages/` becomes a page at the same
   path. Each collection template makes one page per item in its collection:
   `templates/case-study/case-study.mjs` for projects and
   `templates/post/post.mjs` for posts (items whose status is `hidden` are
   skipped).
4. **Fills in components.** Tags like `<site-header></site-header>` are
   replaced by that component's HTML, and `{{ site.linkedin }}` by the value
   from `content/site.json`. `<ui-specimens></ui-specimens>` (built in) lists
   every component contract and renders its `examples`.
5. **Writes** each page inside `src/ui/templates/layout/layout.mjs` to `dist/`,
   adding `srcset` to images listed in `src/assets/img/images.json`, plus
   `sitemap.xml` and `llms.txt`, and warns about any link to a page that
   doesn't exist.

## Editing content

### Images

An image that belongs to one item lives with that item, so everything that
defines a case study, post or testimonial is in one place:

| Item | Where its images go | How content refers to them | Public URL |
| --- | --- | --- | --- |
| Case study | `content/projects/<slug>/images/` (personas in `images/personas/`) | `images/hero-1-desktop.webp` | `/assets/img/projects/<slug>/hero-1-desktop.webp` |
| Post | `content/posts/yyyymmdd_<slug>/images/` | `images/hero.png` | `/assets/img/posts/<slug>/hero.png` |
| Reference | `content/references/<slug>/photo.jpg`, next to its `index.json` | `"src": "photo.jpg"` | `/assets/img/references/<slug>/photo.jpg` |
| Topic | `content/topics/<slug>/icon.svg`, next to its `index.json` | `"icon": "icon.svg"` | `/assets/img/topics/<slug>/icon.svg` |

Paths are relative to the file that holds them (`index.json` or a chapter
`.md`), so VS Code, Obsidian and GitHub preview them. The build swaps each
for its public URL and copies the file there. Every image in an item's
folder is published under `/assets/img/<collection>/<slug>/` (a leading
`images/` is left out). A path to a missing image, or an image loose in a
collection folder outside any item, fails the build.
Only site-wide images (logo, favicons, avatar, link previews, the post
placeholder) stay in `src/assets/img/`. After adding a PNG or JPEG, run
`npm run images` as usual.

### A case study

Each case study is a folder in `content/projects/`, and the folder name is its
URL (`content/projects/daysheet-app/` → `/project/daysheet-app/`).

- `index.json` holds the structured fields: title, headline, card text,
  outcomes, images, color (the Hue° and three swatches), personas (the
  case's three people, in order), references (0–2 testimonials, below), topics, and the positions it came from. Field by field, see
  [`docs/cms-model.md`](docs/cms-model.md).
- Each chapter's text is a Markdown file next to it, numbered in page order:
  `0-overview.md`, `1-problem.md`, `2-insight.md`, `3-decision.md`,
  `4a-gallery.md`…`4d-gallery.md` (the Build chapter), `5-delivery.md`,
  `6-validation.md`, `7-impact.md`, `8-reflection.md`. `index.json` names
  them in its `sections` object, in the same order
  (`"problem": "1-problem.md"`, `"gallery": [{…, "content": "4a-gallery.md"}]`). A
  chapter left out of `index.json`, or whose file is empty, is skipped, and
  the rest are renumbered.
- `"references": [{ "name": "David Lewis", "relationship": "Technical Product Director" }]`
  shows up to two testimonials at the end of Validation ("In their words";
  not in the chapter subnav). `name` must match a file in
  `content/references/` (photo, LinkedIn, quote); `relationship` is their
  role on this project. The build fails on an unknown name.

To **add a case study**, copy a project folder, rename it to the new slug,
and edit its files. To **hide one**, set `"status": "hidden"` in its
`index.json`; `"status": "under-construction"` shows it with a Draft badge.
`"sort"` sets its place in the list.

### The career map

The home page's Career section (`<career-map></career-map>`) reads
`content/career.json`. Each entry in `roles` is either a position from
`content/workplaces` (`"position": "mami-design-director"`, which brings its
title, dates, dek and highlights; any of them can be overridden) or a role
written out in full (`id`, `title`, `org`, `type`, `start`, `end` as
`YYYY-MM`). Both add the map-only fields:

- `x0`/`x1` place the block across the lanes (0 = left edge of Creative,
  3 = right edge of Product). A block spanning two lanes fades between their
  colors. `"rail": true` puts a course on the Courses rail instead.
- `mix` is each lane's share (shown as a bar), `skills` are keys of
  `skills` (the dropdown), `short` is the label on the block.
- Case studies come from projects whose `positions` name the role, or from
  `projects` on the role (`[]` for none).
- `"music": true` keeps a role out of the whole-career total; `"approx": true`
  prints its dates as years.

`chapters` are the story steps in the panel (an open chapter highlights its
years; Clear filters clears it), `threads` the lines between roles, `tools` the up-to-three bullets shown for each skill (`all` for no
skill), and `quotes` short excerpts from `content/references` (the build
fails if one isn't word for word). The map ends at the build date.

### A post (Writing)

Each post is a folder in `content/posts/` named `yyyymmdd_<slug>`, so the
folder sorts by date. The part after the underscore is its URL
(`content/posts/20261120_tokens-first/` → `/writing/tokens-first/`), and the
date part must match `date` (the build says so if it doesn't). Start one with
`npm run new:post -- "Tokens before components"`. It has an `index.json` and
a `body.md`:

```json
{
  "title": "Tokens before components",
  "summary": "One or two sentences for the card, the lede and the meta description.",
  "date": "2026-11-20",
  "hue": 216,
  "status": "published",
  "topics": ["ds", "dev"],
  "project": "saas-design-system",
  "image": { "src": "images/hero.jpg", "alt": "…" },
  "body": "body.md"
}
```

- Posts are listed newest first by `date`; `updated` adds an Updated date.
- Read time is computed from the body at build time (`readingMinutes` in
  `src/lib/cms.mjs`: 238 words a minute plus 10 seconds per image, rounded
  up). There is no `readTime` field to keep up to date.
- `status: "draft"` builds the page with a Draft badge but `noindex`, and
  keeps it out of the sitemap and llms.txt. Set `"published"` to index it.
- `hue` (OKLCH degrees) colors the post: links, rules, hero, card art.
  Every post stores its own. `npm run new:post` fills in the default, the
  previous post's hue + 137.5° (the golden angle), so posts next to each
  other in the list never share a color; pass `--hue 160` to choose one.
  A post with no `hue` gets the same default at build time and a warning.
- `topics` reuse `content/topics/` (tags, each tinted with its topic's
  hue). Topics are optional: a personal post can use `"topics": []` and
  leave out `project`. It shows no tags and is listed under the "Other"
  chip on `/writing/`.
- `project` (optional, one slug) adds that case study as a full-width
  Related case study row at the end of the post. The old `projects` list
  fails the build with a message to use `project`.
- `"status": "draft"` builds the page with a Draft badge, noindex and out
  of the sitemap; `"hidden"` builds nothing. `"sample": true` marks
  placeholder posts the same way, with a Sample badge.
- `##` headings get an id (for `#links`); posts have no contents bar. A
  blockquote at the very top is styled as an editor's note.
- Hero images go in the post's own `images/` folder
  (`content/posts/20261120_tokens-first/images/hero.jpg`, referred to as
  `images/hero.jpg`; 16:9, about 1600×900).
  `image` is optional; without it the card shows the default image
  (`src/assets/img/posts/placeholder.png`), tinted to the post's hue, and
  the post page keeps its aurora header with no hero figure.
- **Images in the body:** put a Markdown image on its own line, with the
  caption as its title:
  `![Alt text describing the image](images/name.jpg "Caption")`.
  It renders as a numbered, captioned figure (Fig. 1, Fig. 2…), a little
  wider than the text on desktop. Post images don't open in the image
  viewer; case study images still do. Use 3:2 images, about 1500×1000.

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
scripts: /assets/ui/templates/design-system/design-system.js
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

### Components

Everything visual is a component in `src/ui/`, sorted by
[Atomic Design](https://atomicdesign.bradfrost.com/) level: **atoms** (one
element), **molecules** (a few atoms doing one job), **organisms** (a section
of a page) and **templates** (page skeletons). A component is a folder:

```
src/ui/molecules/persona-card/
  persona-card.json   contract: level, description, props, what it includes
  persona-card.hbs    markup, with {{ holes }} for values
  persona-card.mjs    view model: shapes the data for the markup (optional)
  persona-card.css    styles (optional)
```

Markup uses a small handlebars-style syntax (`{{ value }}`, `{{#if}}`,
`{{ wide ? ' is-wide' }}`, `{{#each}}`, `{{> atoms/icon name="sun"}}` to include another component). It
has no logic on purpose: anything that computes, joins or formats goes in the
view model. Glue that decides what goes on a page (the `<head>`, which
chapters a case study has) is JavaScript with `html` tagged template literals,
in `src/ui/templates/`. Both escape values the same way.

Indent templates the way they read: block tags on their own lines vanish
from the output and their content lines up at the tag's indent, so the built
HTML is as legible as the source (rules in
[src/ui/README.md](src/ui/README.md#whitespace-indent-the-source-the-way-it-reads)).

Use a component as a tag in a page or Markdown (`<site-footer></site-footer>`)
when its contract says `"tag": true`, or from a template literal with
`ui("organisms/case-hero", { project })`.

The build checks the rules and stops with the file and the reason when one
breaks: a component only includes its own level or lower, lists what it
includes in `uses`, and gets only the props its contract names, with the
right types. How to add one, the template syntax and every rule:
[`src/ui/README.md`](src/ui/README.md).

To give another collection its own pages, add
`src/ui/templates/<name>/<name>.mjs` modelled on `case-study.mjs`: it names
the collection, which items get pages, each page's path, and returns the
page's title, description and body.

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

What's left before the site can replace Webflow (the custom domain; images,
fonts and the contact form backend are done) is in
[`docs/migration-notes.md`](docs/migration-notes.md).
