> **Draft for Mike to rewrite.** Claude drafted this from the project history and the repository. The facts are checked against the repo; the opinions and the voice are a starting point, not Mike's words. Before publishing, check the items marked *(verify)* and set `status` to `published`.

This site used to live on Webflow. It worked. It was also a monthly bill for six case studies and a contact form, and every design decision I made lived inside a tool I couldn't version, test or move.

So I rebuilt it. Not as a redesign first, but as a move: same pages, same URLs, same content, on a setup I own. Then I used the move as an excuse to do the thing I tell teams to do at work, which is to make the design system the thing that enforces the design.

This post is the why and the how: the architecture, the CSS approach, the way I worked with AI to write most of the code, and what moving a CMS out of Webflow actually involved.

## What I wanted out of it

I wrote down four goals before touching anything:

1. **Pay less, own more.** Static files on GitHub Pages cost nothing to host. The content should live in files I can read, diff and back up.
2. **No dependencies.** I didn't want a portfolio that breaks because a package I've never heard of shipped a bad release. If it runs on Node, it should run on Node in five years.
3. **The design system enforces the design.** Not a style guide people are asked to follow. Rules the build checks.
4. **Keep everything that was working.** Every case study URL, every chapter, every image, the SEO I'd been meaning to fix anyway.

## Three tries at the architecture

I didn't get the architecture right the first time, and I think the path is more useful than the destination.

**First try: Eleventy.** It's the obvious choice for a static site from Markdown, and it got pages on screen in a day. But it brought a large dependency tree to turn JSON into HTML, and I'd be maintaining someone else's opinions about templates.

**Second try: no build at all.** Pages shipped as HTML shells that fetched JSON and rendered in the browser. Zero dependencies, zero build. It also meant search engines and link previews saw empty pages, and every visitor paid for rendering I could have done once.

**Third try, the one that stuck: a small build with no dependencies.** A single Node script reads the content, renders every page to complete HTML, and writes it to a folder that GitHub Pages serves. Nothing renders in the browser except behaviour: the theme switch, the case study carousel, the filters.

![Document and data files on the left feed a single compact machine in the middle, which outputs a stack of finished web pages on the right.](/assets/img/posts/building-this-portfolio/content-build-pages.png "Content in files, one small build, plain HTML out. Nothing to install.")

The lesson I took from the three tries: **a build step is fine; a dependency is the cost.** The whole build, including the Markdown renderer, the template engine and the component registry, is about 1,400 lines of my own code, and `package.json` lists no dependencies at all.

## Content in files, shaped like the CMS

Webflow's CMS had twelve collections. Most were leftovers. The ones that mattered were Projects, the people and outcomes inside each case study, and the jobs and workplaces the projects came from.

I kept the shape and changed the medium:

- **One folder per item.** `content/projects/daysheet-app/` is the DaySheet case study, and the folder name is the URL.
- **Structured fields in JSON, writing in Markdown.** Each chapter is its own Markdown file, numbered in page order, so opening the folder reads like the table of contents.
- **References are slugs.** A project lists the positions it came from by name, the same way the Webflow multi-reference fields did, and the build does the joins.
- **The project is the source of truth.** In Webflow, colors and personas were separate collections linked to projects. In the repo they live inside the project they belong to, because nothing else ever used them.

An importer pulls items from the Webflow API, converts rich text to Markdown (keeping HTML where Markdown can't say it, like before/after sliders), and keeps each item's Webflow ID so a re-import can match things up. Once the move was done I stopped using it, but it made the first pass honest: everything on the new site came from the CMS, not from me retyping it.

## Components that enforce the design

Here's the part I care about most.

Everything visual is a component in a folder, sorted by [Atomic Design](https://atomicdesign.bradfrost.com/) level: atoms (a button, a tag), molecules (a few atoms doing one job, like the theme switch), organisms (a section of a page, like a case study card) and templates (page skeletons). Today that's 9 atoms, 12 molecules, 16 organisms and 6 templates.

![Small shapes on the left grow into groups, then a card section, then a full page layout on the right.](/assets/img/posts/building-this-portfolio/atomic-levels.png "Atoms, molecules, organisms, templates. Each level can only use its own level or lower.")

Each component folder has the same few files: a contract (`.json`), its markup (`.hbs`), a view model that shapes the data (`.mjs`), its styles and, if it needs one, a script. The contract is what makes this a system and not a folder convention. It says what level the component is, what props it takes and their types, and which other components it uses.

**The build checks the contracts and stops when one breaks.** A component that includes something above its own level fails the build. So does a prop the contract doesn't name, or the wrong type, or using a component without declaring it. The error names the file and the reason. That's the difference between "please follow the design system" and a design system that holds.

The markup language is deliberately dumb. It can print a value, loop, branch and include another component. It can't compute anything. Anything that joins, formats or decides goes in the view model, in plain JavaScript, where it can be read and tested.

## Why component CSS and not Tailwind

I get asked about Tailwind, so here's my honest answer.

Tailwind is good at moving fast inside a product team that already agrees on a scale. What it does, though, is move design decisions into markup: every element carries its own spacing, color and type choices as classes. That's fine until you want to change a decision. Then you're searching templates, not changing a token.

I wanted the opposite. Decisions live in two places only:

- **Tokens.** Color primitives are 11 hues with 9 stops each, and every hue has the same OKLCH lightness at each stop, so the stop number predicts contrast. Semantic tokens (surface, ink, line, brand, danger) point at primitives and carry the light and dark values. Each case study has one accent hue, and everything accented on that page derives from it.
- **Components.** Each component's CSS is scoped by its own class names and reads tokens. A case card knows how a case card looks; a page doesn't get a vote.

The class names follow the convention the Webflow build already used (`case-card_title`, `is-wide`), so the move didn't need a rename and the naming still tells you which component owns a rule.

There's a living [design system page](/design-system/) built from the same components, so a specimen can't drift from production. Some specimens render from real content, so when I add a post, its card shows up there too.

I'll be straight about the gaps. The structure enforces levels, props and dependencies. It doesn't yet stop a stray hex value: the last audit found 87 colors written outside the tokens *(verify: count from the blueprint audit)*. It doesn't stop one component's CSS from reaching into another's. Those are next.

## Building it with AI

I didn't type most of this code. Claude Code did, working in the repo through pull requests. I want to be specific about what that means, because "built with AI" can mean anything.

**What I did:** set the goals and the constraints (no dependencies, static output, enforceable components), made the architecture calls, including throwing away the first two, decided the content model, reviewed every pull request, and pushed back when something looked right but wasn't. I also did the design: the system, the tokens, the layouts and the case studies themselves.

**What the AI did:** wrote the build, the template engine, the importer and the component port; ran the checks; and wrote the documentation that goes with each change.

A few habits made that work:

- **Every change is a pull request.** Twenty-one so far *(verify before publishing)*, each small enough to review in one sitting, each with a description of what changed and how it was checked.
- **Verification, not vibes.** When the whole UI moved into the Atomic Design structure, I didn't eyeball it. The check rendered every page in a headless browser, in light and dark, at phone and desktop widths, recorded every element's computed style and position, and compared that against the build from before the move. A refactor should change nothing a visitor can see, and that's how you prove it.
- **Docs ship with the code.** I turned "check the README and the design system page before opening a PR" into a reusable instruction, so documentation updates are part of every change instead of a cleanup task.
- **Write it down so the next project starts ahead.** The approach is now a written blueprint I can reuse for other static sites, with the same zero-dependency rule.

The result I care about isn't that it was faster, although it was. It's that I spent my time on decisions instead of syntax, and every decision is written down in a contract, a token or a pull request.

## Moving out of Webflow

The move itself was less about code and more about inventory.

![A designer and a friendly robot carry boxes marked with image, document, color and gear icons from a glass storefront to a small brick house.](/assets/img/posts/building-this-portfolio/moving-day.png "Moving day: images, content, styles and scripts, out of a rented storefront and into a house I own.")

**Images.** Every image on the old site lived on Webflow's CDN, some in a different site's bucket. I downloaded them into the repo, matched them to their Webflow asset IDs and rewrote the references. About 75 references, mostly topic icons and one case study's gallery, still point at the old CDN, and they're listed in the repo so they don't get forgotten *(verify the current count)*.

**Custom code.** Webflow had no interactions on this site; all the behaviour was my own code in embeds: the image viewer, the before/after slider, the case switcher. I kept the originals in the repo as reference and ported each into the component that owns it.

**Templates.** Webflow's Projects template became a collection template: one function that receives a project and returns a page, built from components. Empty chapters are skipped and the rest renumbered, the same way the old page script did it in the browser, except now it happens once at build time.

**Fonts.** The old site used a commercial typeface I couldn't confirm I was licensed to self-host, so I switched to Plus Jakarta Sans, which I can.

**SEO.** The old case study pages had no titles or descriptions of their own. Now every page has a written title and description, structured data, a sitemap, and a link-preview image made for that case study.

**Still open:** the contact form needs a new handler, and the domain still points at Webflow *(verify both before publishing)*. When both are done, Webflow gets cancelled.

## What I'd tell someone doing the same

- **Move first, redesign second.** A 1:1 move gives you a baseline to test against. Redesigning during a migration means you can't tell a bug from a decision.
- **Count your dependencies like money.** Each one is a future maintenance bill.
- **Make the system say no.** A design system that can fail a build gets followed. One that lives in a document gets admired.
- **If an AI writes the code, own the decisions and the review.** Small pull requests, real checks, and a written reason for every call.

---

The proof is that this section of the site, the one you're reading, came together from those same pieces in an afternoon: a new collection, a new template and a few new components built from existing ones. That's what I wanted from the rebuild. *(verify: adjust once the post is final)*
