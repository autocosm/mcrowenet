# CMS model

How the Webflow CMS collections map to files in `content/`. Each collection
is a folder with one file per CMS item, named for the item's slug:

```
content/
  site.json                          site-wide settings
  projects/
    daysheet-app/                    an item with rich text is a folder:
      index.json                       its structured fields (JSON)
      overview.md  problem.md  …       one Markdown file per rich text field
  topics/
    ds.json                          an item with no rich text is one file
```

- **The slug is the file or folder name.** Rename the folder to change the URL.
- **Rich text** lives in `.md` files. In `index.json`, the field holds the file
  name (`"problem": "problem.md"`) and the build swaps in the rendered HTML.
  Rich text that plain Markdown can't express (figures with Webflow classes,
  before/after sliders, embeds, tables) is kept as HTML inside the `.md`
  file, which Markdown allows.
- **References** between collections are stored as **slugs** of the other
  collection's items.
- Items are ordered by `sort`, then title.
- Produced by `tools/import-webflow-cms.mjs`; every item keeps its
  `webflowId` so a re-import can be matched up.

## Projects → `content/projects/<slug>/` (pages at `/project/<slug>/`)

| Field | Webflow field | Notes |
| --- | --- | --- |
| `title`, `slug`, `sort` | Name, Slug, sort | `sort` orders cards, switcher and pager |
| `status` | Portfolio status | `ready`, `under-construction` (Draft badge), `hidden` (no page, no card) |
| `eyebrow` | eyebrow | Client/product name in the hero |
| `headline`, `tldr` | H1 headline, subtitle | Hero title and lede; also used on cards |
| `differentiator` | differentiator | "What sets this work apart" |
| `seo.title`, `seo.description` | (repo only) | `<title>` and meta description; fall back to title + tldr. Optional `seo.metric` `{value, label}` (or `false`) replaces outcome 1 on the link-preview image. Re-running the Webflow import drops these, so re-add after an import |
| `color` | Color → Semantic colors | Accent hue for the page and card |
| `positions[]` | Which job? → Positions | Role, company, place, years |
| `topics[]` | Topics → Topics | Skill tags and home page lenses |
| `card.role`, `card.result`, `card.readTime` | card fields | Home page card |
| `images.thumbnail/hero/screens` | images | `{src, alt}`; thumbnail is the card/hero art |
| `carousel[]` | hero carousel slides | `{src, alt, caption, orientation: mobile/desktop}` |
| `outcomes[]` | outcome 1–2 | `{value, label, method}` metric cards |
| `sections.overview` | stage-content | Rich text: `overview.md` |
| `sections.problem` | 1-problem | `problem.md` |
| `sections.insight` | 2-research-insight | `insight.md` |
| `sections.decision` | 3-decisions | `decision.md` |
| `sections.delivery` | 4-build | `delivery.md` |
| `sections.validation` | 5-proof | `validation.md` |
| `sections.impact` | 6-reflection | `impact.md` |
| `sections.reflection` | conclusion | `reflection.md` |
| `gallery[]` | gallery 1–4 | `{eyebrow, title, content: "gallery-1.md"}` → "Build" chapter |

Empty chapters are skipped and the rest renumbered, as on Webflow.

## Work samples → `content/work-samples/<slug>/` (pages at `/work-sample/<slug>/`)

`title, hidden, category (→ sample-categories), positions[], topics[],
project (→ projects), summary, embedUrl, embed (embed.md)`.

## Data-only collections

| Folder | Fields (rich text files in brackets) |
| --- | --- |
| `personas/` | `name, project, sort, role, avatar{src}, problemShort, problemLong [problem-long.md], outcomeShort, outcomeLong [outcome-long.md], jobToBeDone` |
| `topics/` | `name, fullName, sort, statement, lede [lede.md], icons{default, faded, large}` |
| `positions/` | `name, jobTitle, dek, workplace, type, current, start, end, withinOneYear, hideWorkLinks, projects[], workSamples[], highlights [highlights.md], inDepth [in-depth.md]` |
| `workplaces/` | `name, location, description, startYear, positions[]` |
| `colors/` | `name, hue, tokens{button, laser-shaft, …}` |
| `sample-categories/` | `name, defaultSample` |

## Derived at build time (`caseMeta()` in `src/templates/lib/cms.mjs`)

The Webflow pages computed these in the browser from hidden nested lists;
`caseMeta()` computes them from the content while the site builds.

- **client**: workplace names of the project's positions
- **years**: earliest start to latest end; `2021–present` if any position is open
- **lenses**: topic slugs mapped to the six hiring filters
  (`ds→systems, ux→research, service→service, dev→frontend,
  product/process→strategy, writing/seo→content`)
- **accent / accentHi**: the color's `button` and `laser-shaft` tokens,
  falling back to `oklch(0.57 0.195 <hue>)` / `oklch(0.85 0.16 <hue>)`

## Not imported

- **References**: contains private contact details; leave in Webflow or
  store outside the repo.
- **Posts**: only placeholder posts existed.
- **Dynamic colors**: unused by published pages.
