# CMS model

How the Webflow CMS collections map to files in `content/`. Each collection
is a folder with one entry per CMS item, named for the item's slug. Two shapes:

- **Item folders** (projects, posts, topics, references): `<slug>/index.json`
  plus everything else that defines the item, its Markdown and its images,
  so the data shape matches the page-building shape. The build requires a
  folder for these four collections, even when an item has no rich text.
- **Single files** (workplaces): one `<slug>.json` per item, for items with
  no Markdown and no images.

Data-only collections (topics, workplaces, references) have no Markdown
files: rich text there is an array of strings (one per paragraph or bullet;
inline Markdown allowed), like a position's `highlights` or a reference's `body`.

```
content/
  site.json                          site-wide settings
  projects/
    daysheet-app/                    a page item with rich text is a folder:
      index.json                       its structured fields (JSON)
      0-overview.md  1-problem.md  …   one Markdown file per rich text field, in page order
  posts/
    20261120_tokens-first/           Writing posts: yyyymmdd_<slug>/, index.json + body.md
  topics/
    ds/                              index.json + icon.svg
  references/
    sean-ogawa/                      index.json + photo.jpg
  workplaces/nuesoft.json            a single file: no Markdown, no images
  career.json                        the home page career map (one file, not a collection)
```

- **The slug is the file or folder name.** Rename the folder to change the URL.
  A leading `yyyymmdd_` is not part of the slug: the loader keeps it as
  `filedAs`. Posts must have it, and it must match their `date`, so
  `content/posts/` lists oldest to newest (`npm run new:post` names them).
- **Rich text** lives in `.md` files. In `index.json`, the field holds the file
  name (`"problem": "problem.md"`) and the build swaps in the rendered HTML.
  Rich text that plain Markdown can't express (figures with Webflow classes,
  before/after sliders, embeds, captioned tables) is kept as HTML inside the `.md`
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
| `color.hue` | Color → Semantic colors › Hue° | Accent hue for the page and card (`--hue`) |
| `color.accent` | Semantic colors › button | Card and page accent (`--accent`) |
| `color.accentHi` | Semantic colors › laser-shaft | Highlight (`--accent-hi`, `--rte-glow-bright`) |
| `color.glow` | Semantic colors › laser-glow | Ambient glow on rich text media (`--rte-glow-ambient`) |
| `positions[]` | Which job? → Positions | Position slugs from `workplaces/*`: role, company, place, years |
| `topics[]` | Topics → Topics | Skill tags and home page lenses |
| `card.role`, `card.result`, `card.readTime` | card fields | Home page card |
| `images.thumbnail/hero/screens` | images | `{src, alt}`; thumbnail is the card/hero art. `src` is relative to the case folder (`images/…`); every case image lives in `content/projects/<slug>/images/` |
| `carousel[]` | hero carousel slides | `{src, alt, caption, orientation: mobile/desktop}`. An animated slide sets `src` to a GIF and `still` to a WebP of its first frame: the page loads the still, and the carousel plays the GIF from the start when the slide comes up and holds it for the GIF's length (read from the file at build time). Reduced motion keeps the still |
| `outcomes[]` | outcome 1–2 | `{value, label, method}` metric cards |
| `personas[]` | Personas (Case study project → this project), by sort | `{name, role, avatar{src}, problemShort, outcomeShort}` (`avatar.src` like `images/personas/priya.png`); Problem short shows after Insight, Outcome short after Impact |
| `references[]` | (repo only) | 0–2 `{name, relationship}`. `name` must match a `content/references/` item (the build fails otherwise); `relationship` is their role on this project. Shown as testimonials (molecules/reference-card) at the end of the Validation chapter, not in the subnav. Re-add after a Webflow import |
| `sections.overview` | stage-content | Rich text: `0-overview.md` |
| `sections.problem` | 1-problem | `1-problem.md` |
| `sections.insight` | 2-research-insight | `2-insight.md` |
| `sections.decision` | 3-decisions | `3-decision.md` |
| `sections.gallery[]` | gallery 1–4 | `{eyebrow, title, content: "4a-gallery.md"}` (`4a`…`4d`) → "Build" chapter |
| `sections.delivery` | 4-build | `5-delivery.md` |
| `sections.validation` | 5-proof | `6-validation.md` |
| `sections.impact` | 6-reflection | `7-impact.md` |
| `sections.reflection` | conclusion | `8-reflection.md`. Rendered last on the full-bleed hue aurora band (`case-chapter.is-aurora`) |

Empty chapters are skipped and the rest renumbered, as on Webflow.

The 11 other Semantic colors swatches (nav-bg, grid-*, menu-link…) and the
color's name were not used by any page and were dropped. Missing swatches
fall back to `oklch(0.57 0.195 <hue>)` and `oklch(0.85 0.16 <hue>)`.

## Workplaces → `content/workplaces/<slug>.json` (no pages)

`name, location, description, startYear, positions[]`, one file per
workplace.

Each workplace holds its **positions** (Webflow's Positions collection), most
recent first, so one workplace can list several roles and a project can name
any of them. The link lives only on the project (`positions[]`); positions
don't list their projects:

| Field | Notes |
| --- | --- |
| `slug` | Unique across all workplaces; projects refer to it in `positions[]` |
| `name, jobTitle, dek` | Internal name, title shown on the case page, one-line summary |
| `type` | `employer`, `client`, `school`, `volunteer`, `personal` |
| `current, start, end, withinOneYear` | Dates; `years` is computed from `start`/`end` |
| `hideWorkLinks` | Webflow flag, kept |
| `highlights[]` | Résumé bullets, one string each; inline Markdown (`**bold**`, links) allowed |

Webflow's "What I learned" rich text (`inDepth`) is no longer kept: the
site shows no in-depth content for positions.

The position with no Webflow workplace (Personal Project) is under
`independent.json`.

## Topics → `content/topics/<slug>/` (no pages)

`name, fullName, sort, hue, statement, icon`, one file per topic. Webflow's
`desc` rich text (`lede`) and the `huge_*` icon aren't kept: nothing used
them.

`icon` is one canonical SVG per topic, `content/topics/<slug>/icon.svg` next to
its `index.json` (`"icon": "icon.svg"`, published at `/assets/img/topics/<slug>/icon.svg`)
(dark `#111` fill; dark mode inverts it). Webflow kept a second, 30% "faded"
file; here the faded look is the same SVG with `.tag_icon.is-faded`
(atoms/tag), so there is never a second copy. Pages use it on the case
summary skill tags.

`hue` (repo only, OKLCH degrees) tints the topic's tags in post-meta and the
/writing/ filter. It no longer sets a post's accent: posts carry their own.

## References → `content/references/<slug>/` (no pages)

Testimonials from the Webflow References collection. A project lists the
ones that speak to it in its `references[]` (by `name`), and the case study
shows them at the end of Validation.

| Field | Webflow field | Notes |
| --- | --- | --- |
| `name` | Name | |
| `linkedin` | LinkedIn profile | |
| `photo{src, alt}` | Photo | `"photo.jpg"`: `content/references/<slug>/photo.jpg`, next to its `index.json` |
| `body[]` | Body | One string per paragraph |
| `webflowId` | item id | |

**Phone and Email are never imported.** They are private contact details
of real people; the importer drops them and they stay only in Webflow.

## Career map → `content/career.json` (no pages; repo only)

One file that drives `organisms/career-map` on the home page. Not in Webflow.

| Field | Notes |
| --- | --- |
| `start` | First year on the map. The map ends at the build date |
| `lanes[]` | `{id, name, sub}`: Creative, Content, Product, left to right |
| `types[]` | `{id, name}`: employee, client, independent, study (border style; the kind-of-work toggles) |
| `skills{}` | key → dropdown label. Keys match `content/topics` where one exists |
| `tools{}` | skill key (or `all`) → up to 3 strings shown under the experience figure |
| `quotes{}` | reference name → excerpt, checked word for word against `content/references` |
| `overviewQuote` | the reference quoted on the panel's overview |
| `roles[]` | `position` (a slug in `content/workplaces`) or `id`, `title`, `org`, `type`, `start`, `end` (`YYYY-MM`); plus `x0`, `x1`, `mix{}`, `skills[]`, `short`, `dek`, `highlights[]`, `projects[]`, `rail`, `music`, `approx`, `links[]` (`{label, post}` or `{label, href}`) |
| `threads[]` | `{from, to, synthesis?}` role ids joined by a line. `synthesis` routes the line down the lane and across to the target (for roles far apart in time); it looks like every other line |
| `chapters[]` | `{years, from, to, title, body, roles[]}` the story steps |

Positions map their `type` as employer → employee, school → study. A role's
case studies are the projects whose `positions` name it, unless the role
lists `projects` itself. Music roles are left out of the whole-career total.

## Posts → `content/posts/yyyymmdd_<slug>/` (pages at `/writing/<slug>/`)

Repo-only collection (the Webflow Posts collection held only template
placeholders). Rendered by `src/ui/templates/post/post.mjs`; listed on
`/writing/` and in the home page's Latest writing.

| Field | Notes |
| --- | --- |
| `title`, `summary` | h1, card text, lede, meta description fallback |
| `date`, `updated` | ISO dates; newest first; `article:published_time`, BlogPosting dates |
| _(read time)_ | computed at build from the body by `readingMinutes` (238 words a minute, +10 s per image, rounded up); no field. Shown in post-meta, and as `timeRequired` in the BlogPosting JSON-LD |
| `status` | `published`, `draft` (page, noindex), `hidden` (no page) |
| `sample` | placeholder post: Sample badge, noindex, out of the sitemap |
| `topics[]` | topic slugs: tags and the /writing/ filter. May be empty for personal posts (filtered under "Other") |
| `project` | one project slug (optional): the Related case study row (organisms/case-row) |
| `hue` | the post's accent (OKLCH degrees, 0–359). Every post stores one. `npm run new:post` writes the default, the previous post's hue + 137.5° (golden angle), so neighbours never look alike; `--hue` picks your own. A post without one gets the same default at build time, with a warning |
| `image{src, alt, credit}` | hero and card image, og:image; optional (cards fall back to `POST_PLACEHOLDER`). `src` is relative to the post folder (`images/hero.png`) |
| `seo{title, description}` | optional overrides |
| `body [body.md]` | the post; `##` headings get ids (no contents bar); a standalone `![alt](src "Caption")` becomes a captioned figure |
| `filedAs` | set by the loader from the folder's `yyyymmdd_` prefix; must equal `date` |

Helpers in `src/lib/cms.mjs`: `postUrl`, `publishedPosts`, `readingMinutes`, `postReadTime`, `postHue`, `postHues`, `nextHue`,
`headingsOf`, `figuresOf`, `formatDate`, `postProject`, `POST_PLACEHOLDER`.

## Derived at build time (`caseMeta()` in `src/lib/cms.mjs`)

The Webflow pages computed these in the browser from hidden nested lists;
`caseMeta()` computes them from the content while the site builds.

- **client**: workplace names of the project's positions (`allPositions()`
  flattens the workplaces' positions and errors on a duplicate slug)
- **years**: earliest start to latest end; `2021–present` if any position is open
- **lenses**: topic slugs mapped to the six hiring filters
  (`ds→systems, ux→research, service→service, dev→frontend,
  product/process→strategy, writing/seo→content`)
- **accent / accentHi / glow**: `color.accent`, `color.accentHi` and
  `color.glow`, falling back to `oklch(0.57 0.195 <hue>)` / `oklch(0.85 0.16 <hue>)`

## Not imported

- **References' Phone and Email**: private contact details (see References).
- **Posts**: only placeholder posts existed in Webflow. Posts are now a
  repo-only collection (see Posts above).
- **Dynamic colors**: unused by published pages.
- **Work samples, Sample categories**: retired; the `/work-sample/` pages are gone.
  The last copy is in git history before this change.
