# Writing (blog posts): plan and skeleton

Status: merged to `main` (PR #14, December 2026) with three sample posts.
Name decided: **Writing**, at `/writing/`. How to add a post is in the
README (Editing content › A post); fields are in `docs/cms-model.md`.

## 1. Content model: `content/posts/<slug>/`

Modeled on the Webflow Posts collection (name, slug, post body, summary,
main image, thumbnail, featured), which only ever held template placeholder
posts, so nothing is imported. Same shape as projects: an `index.json` plus
Markdown files it points to.

| Field | Type | Notes |
| --- | --- | --- |
| `title` | string | page `<h1>`, card title, og:title |
| `summary` | string | card text, lede, meta description fallback |
| `date` / `updated` | ISO date | sort order, `article:published_time`, BlogPosting dates |
| `readTime` | string | "5 min read" (could be computed from the body later) |
| `status` | `published` \| `draft` \| `hidden` | hidden = no page; draft = page but noindex |
| `sample` | boolean | placeholder content: "Sample" badge, noindex, out of sitemap |
| `topics[]` | topic slugs | reuses `content/topics/`, same as projects; drives the filter |
| `projects[]` | project slugs | "Related case studies" on the post |
| `image` | `{src, alt}` | optional; OG image (falls back to site image) |
| `seo` | `{title, description}` | optional overrides |
| `body` | `"body.md"` | one Markdown file, rendered as rich text |

URL: `/writing/<slug>/`. Index: `/writing/`. "Writing" over "Blog" fits the
site's voice and leaves room for notes, talks, etc.

## 2. Navigation

Today the header has no links (brand, theme, Contact) and the home page's
sticky subnav jumps between sections of the one page. Posts are the first
content that lives off the home page, so the site needs a primary nav that
works from any page.

Skeleton choice:

- **Header** (`organisms/site-header`) gets three links: Work → `/#work`,
  Writing → `/writing/`, About → `/#about`. Work and About stay home page
  sections, so no new pages yet. `site.js` sets `aria-current` on Writing
  for `/writing/` and posts.
- **Home subnav** stays "on this page" only, with a new Writing entry for the
  "Latest writing" teaser (three newest posts, link to all).
- **Case study and post pages** keep their own page-level navigation (chapter
  subnav; back link + pager).

Later option, once there's more than work and writing: promote Work to
`/work/` (the case card list + hiring filter moved off home), and turn home
into an introduction that features both. Not needed for a 1:1 move.

Mobile: three short links fit at 390px next to the theme switch and Contact;
a menu button is only needed if links are added.

## 3. Components (Atomic Design)

| Level | Component | Built from |
| --- | --- | --- |
| atom | `chip`, `tag`, `badge`, `text-link` | reused as is |
| molecule | **`post-meta`** (new) | date, updated, read time + `tag` atoms |
| molecule | `hiring-filter` | generalized: hides `[data-filter-item]` too, result text uses `data-noun` |
| organism | **`post-card`** (new) | lighter sibling of `case-card`: same `data-card`/`data-lenses` hooks, so the filter works unchanged |
| organism | **`post-cards`** (new, tag) | list + optional topic chips; `limit` for the home teaser |
| organism | **`post-header`** (new) | writing counterpart of `case-hero` |
| organism | `rich-text`, `case-card` (compact), `site-*`, `contact-dialog` | reused |
| template | **`post`** (new, collection) | `/writing/<slug>/`, BlogPosting + BreadcrumbList JSON-LD |
| template | **`writing-index`** (new) | styles/JS for `src/pages/writing/index.html` |

## 4. Sample data

Three sample posts in `content/posts/sample-*`. Each is titled "Sample post:",
badged "Sample", noindex and left out of the sitemap, so none of it can be
mistaken for real writing. Delete the folders before launch.

## 5. Preview

GitHub Pages deploys only `main`. Preview a branch locally with `npm start`
(http://localhost:8080/writing/).

## 6. Open decisions

1. Keep Work and About as home sections, or give Work its own `/work/` page.
2. RSS/Atom feed (`/writing/feed.xml`): cheap to add in the build, useful for readers.
3. Pinned order (now: newest is featured), and OG cards for posts like the case studies have.
4. Read time: hand-entered (now) or computed from word count.
5. Home teaser placement: after Selected work (now) or lower on the page.

Not done yet: RSS, OG images for posts, full-size hero images.

## 7. Visual treatment (round 2)

- **Accent per post:** `topics/<slug>/index.json` now carry an OKLCH `hue`.
  A post's accent is its own `hue` (`postHue()` in `src/lib/cms.mjs`).
  Round 4: every post stores one; the default is the previous post's hue +
  137.5° (golden angle), written by `npm run new:post` (`--hue` overrides). `.post-scope` (organisms/post-card) turns `--post-hue`
  into `--post-accent`, `-hi`, `-soft` and `-line` for light and dark.
  Topic tags are tinted with their own topic's hue.
- **Surface:** writing pages are a light, ruled "notebook" surface with an
  aurora band (new CSS-only atom `atoms/aurora`: three OKLCH glows from one
  hue, film grain, optional rules and slow drift that honours reduced
  motion). Case studies keep their dark art-led hero, so the two read as
  different kinds of page.
- **Post page:** aurora hero band, hero image overlapping its edge,
  42rem measure (the "In this post" contents bar was removed in Dec 2026:
  long headings made it clumsy; h2s keep their ids), drop cap, accent h2 rules and links,
  serif pull quotes, an opening blockquote styled as an editor's note, and
  an author sign-off card.
- **Index:** two-hue aurora hero, newest post as a wide featured card
  (`<post-cards feature>`), then the grid.
- **Images:** placeholders generated in Figma (file "mcrowe.net Writing
  hero placeholders"). Full-size exports (1536px PNG) replaced the 256px
  previews in December 2026, as `src/assets/img/posts/<slug>/*.png`, with
  WebP variants from `npm run images`.

## 8. Images in posts and personal posts (round 3)

- Standalone Markdown images in a post body become numbered, captioned
  `post-figure`s (`figuresOf()`), without the case study image viewer.
- Posts may have no topics and no related projects; they use the brand hue
  (or their own `hue`) and filter under "Other". Sample:
  `sample-a-winter-morning-hike` (also shows the no-hero-image layout).
- Body images are Figma AI placeholders, now at full size (1536×1024 PNG).
