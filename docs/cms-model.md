# CMS model

How the Webflow CMS collections map to JSON files in `public/data/`. Each
file is an array of items, one per CMS item. Produced by
`tools/import-webflow-cms.mjs`; every item also keeps its `webflowId` so a
re-import can be matched up.

References are stored as **slugs** of the other collection's items.

## Projects → `projects.json` (pages at `/project/<slug>/`)

| Field | Webflow field | Notes |
| --- | --- | --- |
| `title`, `slug`, `sort` | Name, Slug, sort | `sort` orders cards, switcher and pager |
| `status` | Portfolio status | `ready`, `under-construction` (Draft badge), `hidden` (no page, no card) |
| `eyebrow` | eyebrow | Client/product name in the hero |
| `headline`, `tldr` | H1 headline, subtitle | Hero title and lede; also used on cards |
| `differentiator` | differentiator | "What sets this work apart" |
| `color` | Color → Semantic colors | Accent hue for the page and card |
| `positions[]` | Which job? → Positions | Role, company, place, years |
| `topics[]` | Topics → Topics | Skill tags and home page lenses |
| `card.role`, `card.result`, `card.readTime` | card fields | Home page card |
| `images.thumbnail/hero/screens` | images | `{src, alt}`; thumbnail is the card/hero art |
| `carousel[]` | hero carousel slides | `{src, alt, caption, orientation: mobile/desktop}` |
| `outcomes[]` | outcome 1–2 | `{value, label, method}` metric cards |
| `sections.overview` | stage-content | Rich text (HTML) |
| `sections.problem` | 1-problem | |
| `sections.insight` | 2-research-insight | |
| `sections.decision` | 3-decisions | |
| `sections.delivery` | 4-build | |
| `sections.validation` | 5-proof | |
| `sections.impact` | 6-reflection | |
| `sections.reflection` | conclusion | |
| `gallery[]` | gallery 1–4 | `{eyebrow, title, content}` → "Build" chapter |

Empty chapters are skipped and the rest renumbered, as on Webflow.

## Work samples → `work-samples.json` (pages at `/work-sample/<slug>/`)

`title, slug, hidden, category (→ sample-categories), positions[], topics[],
project (→ projects), summary, embedUrl, embed (HTML)`.

## Data-only collections

| File | Fields |
| --- | --- |
| `personas.json` | `name, slug, project, sort, role, avatar{src}, problemShort, problemLong, outcomeShort, outcomeLong, jobToBeDone` |
| `topics.json` | `name, slug, fullName, sort, statement, lede, icons{default, faded, large}` |
| `positions.json` | `name, slug, jobTitle, dek, workplace, type, current, start, end, withinOneYear, hideWorkLinks, projects[], workSamples[], highlights, inDepth` |
| `workplaces.json` | `name, slug, location, description, startYear, positions[]` |
| `colors.json` | `name, slug, hue, tokens{button, laser-shaft, …}` |
| `sample-categories.json` | `name, slug, defaultSample` |

## Derived in the browser (`caseMeta()` in `public/assets/js/lib/cms.js`)

The Webflow pages computed these from hidden nested lists; `caseMeta()`
computes them from the JSON.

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
