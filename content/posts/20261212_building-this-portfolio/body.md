> **Draft for Mike to rewrite.** Claude drafted this from the project history and the repository, with edits by GPT-6.3 Astra. The facts are checked against the repo; the opinions and the voice are a starting point, not Mike's words. This is a starting point for my own writing. Anyone who sees this before publication needs to get off my case.

Today, I finally say goodbye to Webflow.

After several years, a few professional websites, numerous abandoned projects, and more subscription fees than I care to calculate, I've moved [my portfolio](https://www.mcrowe.net/) to GitHub Pages. My monthly hosting bill is now $0, and I have AI-assisted coding to thank for it.

Hosting a static website for free might sound underwhelming to anyone who's been writing code since the Clinton administration. A much younger version of me did something similar on GeoCities. But leaving was harder than it sounds. Webflow was the safe choice, and it's what turned me from someone who wrote about software into someone who could design and build it. Ironically, what it taught me is what made me comfortable leaving.

## How a technical writer ended up building websites

### How I discovered Webflow

I started my career in technical writing. I liked untangling something complicated and explaining it to someone who knew less about it. I liked Word documents and PDFs less. After enough paragraphs explaining an unnecessarily complicated interface, you start wondering why nobody simplified the interface. At Nuesoft Technologies, someone noticed, and I moved from managing documentation into product management. Sometimes I could eliminate the need to write the paragraph.

Later, during my first tenure at Medical Asset Management (MAMI), I was back in documentation, and conscious of how far the web had moved while I was busy doing other things. An HTML email template sent me Googling. A refresher on HTML became an education in CSS, semantic markup, and responsive layouts. Somewhere in there, I found Webflow.

### A conveniently timed catastrophe

I was also MAMI's contact for a vendor building our new WordPress site. Shortly after they handed it over, _it was hacked_. The site and its admin went down, and we had no way to recover it ourselves.

Within 24 hours, I had a temporary page up in Webflow. Within a week, I'd pitched the company, secured a subscription, and built a landing page to rebuild from. Over two tenures, I'd oversee [three generations of that website](https://www.mcrowe.net/project/ux-wireframe-relaunch). That breach also taught me what happens when nobody owns security, a lesson that came back when it was time to own mine.

### The best web development course I never enrolled in

Webflow's Designer faithfully represented how the web actually works. Learning it meant learning the box model, inheritance, breakpoints, Flexbox, Grid, and what belongs in a `<head>`. And Webflow University's videos were concise, funny, and remarkably effective. I shared them with Steve, my former director and writing mentor, and later used Webflow to prototype [his cabin rental website](https://www.mcrowe.net/project/small-biz-site) as a working site instead of static mockups.

## Building my own portfolio in Webflow

### The cobbler's children have no shoes

Eventually, I needed a portfolio. Surely a simple website about myself would be easy?

Knowing how things *should* be built makes starting anything an ordeal. Before building a page, I wanted a type scale, color system, spacing conventions, reusable components, and a class-naming methodology. My early attempts still collected duplicate classes and a `Div Block 47` performing some critical structural function.

The harder problem was content. Much of my experience had been in-house, often as the only designer, sometimes under a different job title. I had years of solving problems and very little practice packaging them into tidy case studies.

### Maintaining the website about maintaining websites

The portfolio grew into a substantial Webflow project: twelve CMS collections, some modeling projects, employers, personas, and colors, others archaeological evidence of abandoned ideas. Presenting an enterprise medical design system next to an app for touring musicians and a martial arts school's enrollment strategy took a flexible template. As my understanding of portfolio best practices evolved, so did my requirements, and I supplemented Webflow with custom code: an image viewer, before-and-after sliders, and a case study switcher, all running in code embeds.

Then there was the cost. For a business site that generates leads, a managed platform is easy to justify. I was paying a recurring fee to serve six case studies and a contact form, with an approval process consisting of me looking at it the next morning and deciding I hated it.

## Webflow changed, and so did AI

### Webflow and I had different ideas about AI

What attracted me to Webflow was a visual, low-code tool that respected designers enough to show them how the web works. Over the past couple of years, its priorities shifted. Prices went up more than once, and new features increasingly targeted developers: code components, hosted apps on Webflow Cloud, AI site generation. It started to feel less like a designer's tool and more like WordPress with a nicer canvas.

I understand the business case. But if an AI could build a website inside Webflow from a description, why not describe it to an AI and have it write the code directly?

### Enter vibe-coding

It actually started inside Webflow. The image zoom and case study navigation I mentioned were early experiments with AI-written code, pasted into embeds. They worked, and they quietly proved I could own more of the site than I'd thought.

![A before-and-after slider being dragged, then one side opening full screen, zooming in, panning and paging to the other side.](/assets/img/posts/building-this-portfolio/image-viewer.gif "The image viewer began as AI-written code in a Webflow embed. Ported to the new site: a before-and-after slider, then zoom, pan and paging between images.")

What held me back was everything Webflow handled for me: SEO, metadata, security, sanitizing what visitors submit. Leaving meant owning all of it. So I set four objectives:

1. **Pay less and own more.** Keep content in files I can read, compare, and take elsewhere.
2. **Minimize dependencies.** Don't trade one platform for a pile of packages to maintain.
3. **Practice what I preach.** Make the architecture enforce the design system.
4. **Preserve what works.** Keep every case study, image, and URL, so a migration bug can't pass for a design decision.

## Building it again with Claude Code

### Three ways to build a static website

Apparently, I needed to build the website three times to figure out how to build the website.

**Attempt #1: Eleventy.** [Eleventy](https://www.11ty.dev/) seemed a perfectly reasonable start: content in files, reusable templates, static HTML out. It had pages on screen within a day, along with a substantial dependency tree for turning a small amount of structured content into HTML. I had reservations about replacing one platform with packages maintained by people I'd never met.

**Attempt #2: Let the browser do it.** An HTML shell that fetches JSON and assembles the page in the browser. **No framework. No build.** Unfortunately, search crawlers and link previews could see an essentially empty page. And every visitor was doing work I could have done once, before publishing. I was asking everyone who visited my portfolio to assemble their own copy.

**Attempt #3: Build it ourselves.** A small Node.js script reads the content, applies templates, assembles components, and writes complete HTML for GitHub Pages to serve. Browser JavaScript only handles interactions like themes, filters, and carousels.

![Content files entering a single build process and emerging as finished web pages.](/assets/img/posts/building-this-portfolio/content-build-pages.png "Content in files, one small build, plain HTML out. Nothing to install.")

The first version, including the Markdown renderer, template engine, and component registry, was about 1,400 lines. Third-party dependencies in `package.json`: **zero.** Yes, deciding a static site generator was too much to maintain and then writing my own is a little absurd. I traded maintenance for control over complexity, and I'm comfortable with that trade.

### Evicting myself from the CMS

I still liked how I'd organized content in Webflow, so I kept the useful parts. Each project has its own folder, named for its URL. Structured data lives in JSON, writing lives in Markdown, and each case study chapter is a numbered file, so opening a folder reads like a table of contents. Projects reference employers and positions by slug, as they did through reference fields. Colors and personas moved into the projects that owned them.

Claude wrote an importer that pulled everything through Webflow's API, converted rich text to Markdown, preserved HTML where it had to, and kept the original IDs for later re-imports. Copying and pasting years of content would have invited errors and spontaneous editorial decisions. The result is a content management system whose admin interface is a text editor. The technical writer in me is delighted.

### A design system with teeth

This is the part I was most excited about. I've spent much of my career on design systems, including [one for a legacy medical SaaS application](https://www.mcrowe.net/project/saas-design-system). The recurring problem is the distance between documenting a decision and having it survive implementation. You can document every state of a button. Then someone needs a slightly different button by Thursday.

So I let the architecture do some of the governing, organized by Brad Frost's [Atomic Design](https://atomicdesign.bradfrost.com/).

| Level | Examples | Components at migration |
|---|---|---:|
| Atoms | Buttons, tags | 9 |
| Molecules | Theme switcher, grouped controls | 12 |
| Organisms | Case study cards, page sections | 16 |
| Templates | Page layouts, collection templates | 6 |

![Individual interface elements assembled into progressively larger components and page layouts.](/assets/img/posts/building-this-portfolio/atomic-levels.png "Atoms, molecules, organisms, templates. Each level can only use its own level or lower.")

Each component has its own folder with its markup, styles, data logic, optional script, and a JSON contract stating what it accepts and which components it may use. Put an organism inside an atom, pass the wrong data type, or use an undeclared component, and _the build fails_. I spent years writing specs and hoping someone followed them. Now a mechanism catches certain violations before the site is even published. And since I'm delegating most of the implementation to an AI, having the computer check the work of the computer seems especially prudent.

### I have opinions about CSS

Design tokens define the available values and what they mean. Components decide how to apply them. That's why I chose component CSS over a utility framework like Tailwind: a case study card should know what a case study card looks like. I kept the class naming I'd developed in Webflow, like `case-card_title` and `is-wide`.

Anyone familiar with my extracurricular color science knows I wasn't settling for a few hex values. The primitive palette is eleven OKLCH hues with nine stops each, where matching stops share the same perceptual lightness. Semantic tokens such as surface, ink, line, brand, and danger map those to light and dark themes, and each case study sets one accent hue that the rest of the page follows. A [living design system](https://www.mcrowe.net/design-system/) renders all of it with the same components as the site.

The build doesn't yet stop a stray hex value or a selector reaching into another component. Apparently, I still require supervision.

### What the AI actually did

"Built with AI" gets heard as "AI-generated": type a wish, accept whatever comes out. That stigma is fair for a lot of one-shot output, and it's not what happened here. This was AI-*assisted*.

_Claude Code wrote most of the code:_ the build, template engine, importer, components, checks, and documentation. I set the objectives, constraints, content model, architecture, design system, and acceptance criteria, then reviewed, questioned, and sometimes threw an approach away. That sounds remarkably like my former life as a product manager.

Every change went through a GitHub pull request describing what changed and how it was checked, so I could review decisions one at a time and keep a written history. That's especially valuable when the person who made a questionable architectural decision three months ago is me. When I reorganized the interface into Atomic Design, a headless browser rendered every page in both themes at desktop and mobile widths and compared every element's computed styles and position against the previous build. That beats resizing the window and declaring it looks about right, and it's verification I could never have justified building for a personal portfolio before AI-assisted coding. And reusable instructions require each pull request to update the README and design system docs. Documentation used to be something I wrote after the product was built. Now it's part of how the product gets built.

## The result

### Moving day

Getting the site working locally and actually untangling it from Webflow were two different jobs. Most of the remainder was inventory.

![A designer and an AI assistant moving website assets from a rented storefront into a house.](/assets/img/posts/building-this-portfolio/moving-day.png "Moving day: images, content, styles and scripts, out of a rented storefront and into a house I own.")

- **Images.** Every asset came down from Webflow's CDN, matched to its original ID, and converted to WebP. Nothing loads from Webflow anymore.
- **Custom code.** The embeds moved into their components. Hiding empty chapters and renumbering the rest now happens at build time.
- **Typography.** I couldn't confirm self-hosting rights for my old commercial typeface, so the site now uses Excon from Fontshare.
- **SEO and metadata.** The things I was afraid to own turned out to be the most satisfying to fix. Every page gets a title, description, canonical URL, structured data, and a generated link-preview image. Drafts stay out of search and the sitemap.
- **Security.** Templates escape every value by default. The contact form goes through Formspree, behind a honeypot and a time trap for bots.

### The $0 portfolio

The result is the latest [mcrowe.net](https://www.mcrowe.net/): six case studies across product design, design systems, front-end development, content design, and digital strategy. The site itself is becoming a seventh. A few things I built with Claude Code along the way:

- An **interactive career map** on the home page, linking roles to case studies.
- A rebuilt **image viewer** with zoom, pan, pinch, keyboard controls, image groups, and before-and-after sliders.
- **Light and dark themes**, and a home page filter by discipline.
- This **Writing section**, where each post gets its own accent hue, spaced around the color wheel by the golden angle so neighbors never match, and a reading time calculated from its text.
- A **404 page** with an Atlanta skyline drawn in inline SVG.

![The home page career map filtered by skill, then a role opened in the side panel with its highlights.](/assets/img/posts/building-this-portfolio/career-map.gif "The career map on the home page: pick a skill to see the years behind it, then open a role for its highlights and case studies.")

Adding this blog meant defining one more content collection and assembling a few components from existing pieces. I didn't have to start a new website because I had something to say. That's the return I want from a design system.

The hosting is free. The domain still costs money, AI tools have their own costs, and maintenance takes my time. But I no longer pay a subscription to publish my work.

## What leaving taught me

### Has AI made learning to code unnecessary?

My experience suggests the opposite. The more I understand front-end development, the more useful AI becomes.

Writing prompts for context woke up a skill I hadn't used in years: writing intentional specifications for software. A good prompt reads like a good spec. It states the goal, the constraints, what's out of scope, and how we'll know it's done.

Knowing how the web is built makes those specs better. Understanding the DOM lets me say where something belongs and recognize a convincing layout with a poor structure. Separation of concerns and single-responsibility components let me ask for one small, reviewable change instead of a whole page. And the Git review process means nothing lands until I've read it. That's the difference between directing a build and trying to one-shot a website from a vibe.

AI is extraordinarily good at producing something that looks right at first glance. Much of my career has been about what happens at second glance. What excites me most is how cheap experimenting has become: I can try an idea, discover it's terrible, and move on with my afternoon. And every time I hit something I don't understand, I get to learn it inside a real problem. That's what I loved about Webflow in the first place.

### Goodbye, Webflow

Looking back, there's a pattern.

- As a **technical writer**, I wanted to influence the software I was documenting.
- As a **product manager**, I wanted to understand the technology behind my decisions.
- As a **designer**, I wanted to help build what I designed.

Each time, I moved toward whatever let me follow a problem further. For years, Webflow was that tool. It let me build websites when my qualifications amounted to a decorated MySpace profile, and it taught me skills I've used on commercial sites, enterprise software, and design systems. I'd still recommend it to the right client, and I'm grateful for it.

One last irony: I left technical writing because I was frustrated writing instructions for other people to follow. Now I build entire websites by writing sufficiently good instructions.

Perhaps I was learning to program all along.
