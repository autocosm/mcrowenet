> **Draft for Mike to rewrite.** Claude drafted this from the project history and the repository, with edits by GPT-6.3 Astra. The facts are checked against the repo; the opinions and the voice are a starting point, not Mike's words. This is a starting point for my own writing. Anyone who sees this before publication needs to get off my case.

Today, I finally say goodbye to Webflow.

After several years, countless hours in the Designer, several professional websites, numerous abandoned projects, and more money in subscription fees than I care to calculate, I've migrated [my personal portfolio](https://www.mcrowe.net/) to GitHub Pages.

My monthly hosting bill is now $0. And I have vibe-coding to thank for it.

I realize that announcing you've successfully built a static website and hosted it for free on the Internet might sound a little underwhelming to anyone who's been writing code since the Clinton administration. In fact, somewhere in the recesses of the Internet, a much younger version of myself was accomplishing something remarkably similar on GeoCities.

We've come full circle. This is something of a personal milestone. Webflow played a significant role in my transition from someone who primarily wrote about software to someone who could design and build it. And, somewhat ironically, the education I received from Webflow is a large part of what made me comfortable leaving it.

## How I discovered Webflow

I've wanted to learn to code, or at least learn front-end development, for much of my professional life.

I started my career in technical writing. I enjoyed the intellectual exercise of taking something complicated, understanding how it worked, organizing that information, and communicating it to someone who knew considerably less about it.

What I didn't particularly enjoy was being confined to Word documents and PDFs. There are only so many times you can write a paragraph explaining how to navigate an unnecessarily complicated interface before you start wondering whether anyone has considered making the interface less complicated.

At Nuesoft Technologies, where I had worked my way into managing technical documentation, I was recruited internally to become a product manager. Someone recognized that the thought process I applied to understanding and explaining the product could be put to good use determining how the product should work in the first place.

I could identify a problem, think through a solution, work with developers, and see that solution implemented. Sometimes, I could even eliminate the need to write the paragraph.

### Back to the documentation department

During my first tenure at Medical Asset Management (MAMI), I found myself back in a documentation role. Working alongside software developers and highly specialized medical coding professionals, I sometimes felt like a paper-pusher. The intellectual latitude I'd enjoyed in my previous position was considerably narrower, and I found it difficult to establish the same credibility I'd enjoyed among my former colleagues.

I was also becoming increasingly conscious of how much web technology had evolved while I was busy doing other things. I didn't want to be left behind. And if I wanted to participate in more technical conversations, I figured it would probably help to speak more of the language.

An otherwise unremarkable assignment gave me my excuse. I was asked to format some information in an HTML email template. I hadn't done much with HTML since the days of customizing my MySpace profile and maintaining my personal GeoCities website.

So I started Googling. What began as a refresher on HTML quickly became an exploration of CSS, semantic markup, and responsive layouts. As someone who had spent years organizing information for a living, I found the separation of content, structure, and presentation particularly appealing. Somewhere in the course of that research, I discovered Webflow.

## A conveniently timed catastrophe

At the time, I was also serving as the company's point of contact for an outside vendor developing our WordPress website. Contributing to the information architecture of the new site resurrected some of the content design responsibilities I'd enjoyed at Nuesoft. It was refreshing to once again influence the structure of an experience.

Then, shortly after the vendor handed over the website, _it was hacked_.

The entire site went down. Our administrative interface went down with it. And we hadn't been equipped with the access, tools, or knowledge necessary to recover it ourselves. This was understandably inconvenient for a company in the business of selling software and professional services to hospitals.

It was, however, an exceptionally convenient time for me to have discovered Webflow. Within 24 hours, I had a temporary page up. I pitched the company on adopting Webflow, secured a CMS subscription, and within a week had built a basic landing page from which we could begin reconstructing the website.

Suddenly, I was building a production website.

Over two tenures at MAMI, I would eventually oversee three generations of that website, progressing from directing outside WordPress developers to building in Webflow to contributing front-end code to a platform we maintained ourselves. I've documented that progression in [one of my portfolio case studies](https://www.mcrowe.net/project/ux-wireframe-relaunch).

In retrospect, that experience foreshadowed what I would eventually do with my own website.

## The best web development course I never enrolled in

One of the things I appreciated most about Webflow was how faithfully its visual design environment represented the underlying mechanics of the web. As I learned to use it, I was also learning about HTML elements, classes, the CSS box model, inheritance, responsive breakpoints, Flexbox, Grid, and the various bits of information that belong inside a website's `<head>`. I could change a property, immediately see its effect, inspect the resulting code in my browser, break something, and figure out why I'd broken it.

And then there was Webflow University. If you've never watched Webflow's original instructional videos, you've missed out on some genuinely entertaining instructional design. They were concise, conversational, occasionally absurd, and remarkably effective at explaining technical concepts.

I remember sharing them with Steve, my former director at Nuesoft and someone who had mentored me in writing and content design. We shared an appreciation for economical writing, *The Elements of Style*, and the apparently controversial proposition that instructional material could have a personality.

Steve had since become the owner of Above the Rest Luxury Cabins, and I would eventually work with him on [redesigning his vacation rental website](https://www.mcrowe.net/project/small-biz-site).

Webflow proved particularly useful for that project. I could build a functioning prototype, send Steve a link, and let him experience the proposed design in a browser. That was considerably more productive than emailing static mockups back and forth, describing interactive behavior in writing, and waiting for everyone to establish that they were imagining approximately the same thing.

## The cobbler's children have no shoes

Eventually, I needed a design portfolio. Naturally, I turned to Webflow.

I had already built websites for other people. Surely, building a relatively simple website about myself would be a straightforward undertaking?

One of the occupational hazards of being a designer is knowing just enough about how things *should* be built to make starting anything an ordeal. Before I could comfortably build a single page, I wanted to establish a sensible type scale, color system, spacing conventions, responsive behavior, reusable components, and a coherent class-naming methodology.

Naturally, my earliest attempts contained an impressive assortment of duplicate classes, inconsistent naming conventions, and highly specific styles whose original purpose had been lost to history. Somewhere in there was probably a `Div Block 47` performing a critical structural function.

There was also a more fundamental problem. I wasn't entirely sure what constituted a good product design portfolio. Much of my experience had been in-house, frequently as the sole designer or as someone performing design responsibilities under an entirely different job title. I'd worked in organizations with relatively little formal UX infrastructure, where the person identifying a problem might also be responsible for researching it, designing the solution, writing the copy, managing its development, and training customers to use it.

That experience had made me a fairly versatile product designer. It hadn't given me many opportunities to observe how other designers presented their work to prospective employers. I had years of experience solving problems and surprisingly little experience packaging those problems into tidy, digestible case studies.

## Maintaining the website about maintaining websites

Over time, my portfolio became a fairly substantial Webflow project.

At one point, I had accumulated twelve CMS collections. Some represented relationships between projects, employers, positions, personas, colors, and outcomes. Others were archaeological evidence of ideas I'd entertained during previous iterations of the website.

Presenting an enterprise medical design system alongside a mobile application for touring musicians and a martial arts school's enrollment strategy required a reasonably flexible template.

And as my understanding of portfolio best practices evolved, so did my requirements.

I was increasingly supplementing Webflow's native functionality with custom code. By the time I migrated, the image viewer, before-and-after slider, and case study switcher were all running through code embeds.

Then there was the recurring financial cost. I've never particularly begrudged Webflow its subscription fees. When you're building a commercial website that generates leads or facilitates bookings, the business case for a managed visual development platform can be fairly straightforward.

The economics of a personal portfolio are a little different. I was paying a recurring fee to serve six case studies and a contact form, maintained by one person, with an editorial approval process consisting of me looking at something the following morning and deciding I hated it. I was beginning to wonder how much infrastructure I actually needed.

## Webflow and I had different ideas about AI

The company that had originally impressed me by making the underlying mechanics of web development accessible to visual designers was now investing in AI-assisted website generation. I understand the appeal. Reducing the time between an idea and a functioning website has been part of Webflow's value proposition all along. But I found myself approaching the same technology from a different direction.

If I could describe a website to an AI and have it build that website inside Webflow, what was stopping me from describing it to an AI and having it write the underlying code directly?

By this point in my career, I had some fairly strong opinions about what that code should look like. I'd spent years thinking about reusable components, design tokens, semantic structure, accessibility, and the relationship between structured content and its presentation. I could explain what I wanted in considerably more detail than *make me a modern, professional-looking portfolio website*. In fact, explaining complicated things in precise, unambiguous language was how I'd gotten into this business in the first place.

## Enter vibe-coding

The term *vibe-coding* suggests a certain carefree indifference to whatever is happening beneath the surface. Anyone who has worked with me, or had the misfortune of discussing color systems with me, can probably appreciate how poorly that describes my disposition.

For me, it's a fun way to build things.

I decided to use Claude Code to help me migrate my portfolio. I established four objectives:

1. **Pay less and own more.** Keep my content in files I could read, edit, compare, back up, and take elsewhere.
2. **Minimize dependencies.** Avoid inheriting an ecosystem of third-party software that would itself require ongoing maintenance.
3. **Practice what I preach about design systems.** Have the architecture enforce the design decisions I made.
4. **Preserve what was already working.** Retain every case study, chapter, image, and existing URL.

That last point was important. The temptation, when presented with an opportunity to rebuild your entire website, is to immediately begin redesigning your entire website. I have considerable experience succumbing to this temptation.

This time, I wanted a baseline against which I could evaluate subsequent design changes. Otherwise, I'd have a difficult time distinguishing a deliberate design decision from a migration bug.

## Three ways to build a static website

Apparently, I needed to build the website three times to figure out how I wanted to build the website.

### Attempt #1 — Eleventy

[Eleventy](https://www.11ty.dev/) seemed like a perfectly reasonable starting point. It would allow me to maintain content in files, apply reusable templates, and generate static HTML. Within a day, I had pages on the screen.

I was also looking at a substantial dependency tree for what amounted to turning a relatively small collection of structured information into HTML. I had some reservations about replacing one platform with a collection of packages maintained by people I'd never met.

### Attempt #2 — Just let the browser do it

What if I dispensed with the build process altogether? I could serve an HTML shell, have JavaScript retrieve the appropriate JSON files, and assemble the page in the visitor's browser. **No framework. No dependency tree. No build process.**

Unfortunately, search crawlers and social media link-preview services could encounter an essentially empty document. Every visitor would also be performing work I could have performed once, before publishing the site. I was asking everyone who visited my portfolio to assemble their own copy.

### Attempt #3 — Fine. We'll build it ourselves.

I ultimately settled on a relatively small Node.js build script. It reads the content, applies the templates, assembles the components, and writes complete HTML documents to a directory that GitHub Pages serves. Browser-side JavaScript handles interactions such as switching themes, filtering projects, and navigating carousels.

![Content files entering a single build process and emerging as finished web pages.](/assets/img/posts/building-this-portfolio/content-build-pages.png "Content in files, one small build, plain HTML out. Nothing to install.")

The entire build, including the Markdown renderer, template engine, and component registry, came to approximately 1,400 lines of code. The number of third-party dependencies listed in `package.json`? **Zero.**

There is, of course, a certain absurdity in deciding that maintaining a static site generator sounds like too much work and proceeding to write your own. I've assumed responsibility for maintaining that code in exchange for considerably more control over its complexity. For this particular project, I was comfortable with that trade.

## Evicting myself from the CMS

One of the more interesting discoveries I made during the migration was how much I still liked the way I'd organized my content in Webflow.

So I kept the useful parts. Each project now occupies its own directory, with the directory name doubling as its URL slug. Structured information lives in JSON files, while the writing lives in Markdown. Each chapter of a case study has its own numbered Markdown file. Opening a project directory gives me something resembling a table of contents.

Projects reference their respective employers and positions by slug, much as they previously did through Webflow's reference fields. The build resolves those relationships when assembling the page. Colors and personas, meanwhile, had occupied separate collections despite belonging exclusively to their respective projects. I moved them into the projects that owned them.

Claude also wrote an importer that retrieved content through Webflow's API, converted rich text to Markdown, preserved HTML where necessary, and retained the original Webflow IDs for subsequent imports.

Manually copying and pasting several years' worth of content would have given me ample opportunity to introduce errors, omissions, and spontaneous editorial decisions. The end result is a content management system of sorts. Its administrative interface is a text editor. The former technical writer in me is quite pleased with this arrangement.

## A design system with teeth

This is the part of the project I was probably most excited about.

I've spent a considerable portion of my career working with design systems, including [building one for a legacy medical SaaS application](https://www.mcrowe.net/project/saas-design-system).

One recurring challenge is the distance between documenting a design decision and ensuring that it survives implementation.

You can build a beautiful component library in Figma, document every conceivable state, establish naming conventions, define spacing scales, and conduct presentations explaining the virtues of consistency. Then someone needs a slightly different button by Thursday.

I wanted to see how much of the governance of my own design system I could delegate to the architecture of the website. I organized the interface according to Brad Frost's [Atomic Design](https://atomicdesign.bradfrost.com/) methodology.

| Level | Examples | Components at migration |
|---|---|---:|
| Atoms | Buttons, tags | 9 |
| Molecules | Theme switcher, grouped controls | 12 |
| Organisms | Case study cards, page sections | 16 |
| Templates | Page layouts, collection templates | 6 |

![Individual interface elements assembled into progressively larger components and page layouts.](/assets/img/posts/building-this-portfolio/atomic-levels.png "Atoms, molecules, organisms, templates. Each level can only use its own level or lower.")

Each component occupies its own directory containing its markup, styles, data transformation logic, optional JavaScript, and a JSON file that serves as its contract. That contract specifies what kind of component it is, what information it accepts, the expected data types, and which other components it's allowed to use.

The interesting part is what happens when I violate the contract. _The build fails._ If I attempt to include an organism inside an atom, supply the wrong data type, or introduce an undeclared component dependency, the build tells me where I've gone wrong.

I find this enormously satisfying. I've spent years communicating design specifications in the hope that someone implementing them would follow them. Now I have a mechanism that identifies certain violations before the website is even published. And considering how much of the implementation I'm delegating to an AI, having the computer check the work of the computer seems like a particularly prudent arrangement.

## I have opinions about CSS

For this project, I wanted most visual decisions to live in two places. Design tokens establish the available values and their intended meaning. Components determine how those values are applied. That's one reason I opted for component-specific CSS over a utility-first framework like Tailwind.

A case study card should know what a case study card looks like. The page on which it appears shouldn't need to supply a small dissertation on its padding, border radius, background color, and typography every time it requests one. I retained much of the class-naming methodology I'd developed in Webflow, including conventions such as `case-card_title` and `is-wide`.

And then there's the color system. Anyone familiar with my extracurricular activities in color science will understand that I was unlikely to settle for a handful of hex values I thought looked nice.

The primitive palette consists of eleven hues with nine stops each, constructed using OKLCH. Corresponding stops share the same perceptual lightness value, giving me a more predictable starting point when substituting hues. Semantic tokens assign those colors responsibilities, such as surface, ink, line, brand, and danger, with appropriate values for light and dark themes. Each case study has its own accent hue. Change it in one place, and the rest of the page follows along.

I've also published a [living design system](https://www.mcrowe.net/design-system/) alongside the portfolio. Its examples are rendered using the same components that generate the website, some using actual production content.

There is still work to do. The build enforces component relationships and data contracts, but it doesn't yet prevent me from introducing a stray hex value or writing a CSS selector that reaches into another component's territory.

Apparently, I still require some supervision.

## What the AI actually did

The expression *built with AI* has become sufficiently ambiguous that I think it's worth explaining the division of labor.

I didn't type most of the code for this website. _Claude Code did._ It wrote the build process, template engine, Webflow importer, and much of the component implementation. It ran checks and produced accompanying documentation.

I established the objectives, constraints, content model, architecture, design system, visual design, and acceptance criteria. I reviewed implementations, questioned decisions, requested revisions, and occasionally decided that an entire approach needed to be abandoned.

Which, incidentally, sounds remarkably familiar to my former life as a product manager.

### Everything goes through a pull request

Changes were organized into discrete GitHub pull requests, each describing what had changed and how it had been checked. This allowed me to evaluate decisions in isolation and left me with a written history of how the website arrived at its current state. That's particularly valuable when the person who made a questionable architectural decision three months ago is me.

### Trust, but inspect the DOM

When I reorganized the interface into its Atomic Design structure, I wanted to establish that the refactoring hadn't inadvertently changed what visitors would see. The verification process rendered every page in a headless browser, in both light and dark modes, at desktop and mobile widths. It recorded the computed styles and positions of individual elements and compared them against the previous build.

That's considerably more reassuring than opening the home page, resizing the browser a few times, and declaring that everything looks about right. It's also the sort of verification process I would have had difficulty justifying the time to develop for a personal portfolio before AI-assisted coding.

### Documentation comes with the territory

I established reusable instructions requiring the AI to review and update the README and design system documentation as part of the pull request process. I've also documented the architecture as a reusable blueprint for future static websites.

Writing documentation used to be something I was brought in to do after other people had finished building the product. I now have the opportunity to make documentation part of the process by which the product gets built. Old habits die hard.

## Moving day

Getting the new website to work locally and actually disentangling it from Webflow were two different undertakings. Much of the remaining work amounted to taking inventory.

![A designer and an AI assistant moving website assets from a rented storefront into a house.](/assets/img/posts/building-this-portfolio/moving-day.png "Moving day: images, content, styles and scripts, out of a rented storefront and into a house I own.")

- **Images.** I downloaded assets from Webflow's content delivery network, matched them against their original asset IDs, rewrote their references, and inventoried outstanding dependencies.
- **Custom code.** I moved the existing JavaScript embeds into their respective components. Tasks such as hiding empty case study chapters and renumbering the remaining sections now happen at build time.
- **Typography.** The old website used a commercial typeface whose licensing terms I couldn't confidently establish for self-hosting. I switched to Plus Jakarta Sans.
- **Search and social sharing.** I finally addressed some longstanding deficiencies in my metadata. Each case study now has its own page title, description, structured data, and Open Graph image. The build generates a sitemap.

Considering the entire purpose of a portfolio is to persuade people to look at your work, it seemed prudent to give some thought to what they would see when someone sent them a link to it.

## The $0 portfolio

The result is the latest iteration of [mcrowe.net](https://www.mcrowe.net/).

It's a collection of six case studies spanning product design, design systems, front-end development, content design, instructional design, and digital strategy.

The website itself is increasingly becoming a seventh case study.

I have a version-controlled content management system, a static site generator, a component library, automated architectural checks, and a documented development workflow. All of which is arguably an excessive amount of engineering for a website about one person looking for a job.

But take the blog you're reading, for example. Adding it to the website became an exercise in defining another content collection, creating a layout, and assembling a few additional components from existing pieces. Typography, navigation, responsive behavior, and theme switching were already accounted for.

I didn't have to begin another website project simply because I'd decided I had something to say. That's the return on investment I look for in a design system.

And the hosting is free. My domain still costs money. Access to AI coding tools has its own associated costs. Maintaining the website will continue to consume some portion of my time and attention. But I no longer need a recurring hosting subscription to publish my work.

## Has AI made learning to code unnecessary?

My experience has led me to almost the opposite conclusion.

The more I've learned about front-end development, the more useful AI coding assistants have become to me. Knowing that a layout problem can be solved with CSS Grid changes the conversation you have with an AI. Understanding semantic HTML helps you recognize when a visually convincing implementation has a poor underlying structure. Experience maintaining a design system helps you identify unnecessary variations of existing components.

AI is extraordinarily capable of producing something that looks correct at first glance. A considerable portion of my professional experience has been devoted to discovering what happens at second glance.

What excites me most is how inexpensive experimentation has become. I can entertain an idea, establish some constraints, produce a working implementation, interact with it, discover that it was a terrible idea, and move on with my afternoon. That's a wonderful luxury for a designer.

I still have plenty to learn about software development, and I'm under no illusion that rebuilding a portfolio qualifies me to take over the engineering department of a SaaS company. But I can now explore technical territory that would previously have required considerably more time, specialized knowledge, or assistance from someone else. Every time I encounter something I don't understand, I have an opportunity to learn it in the context of an actual problem I'm interested in solving.

That feels remarkably familiar. It's what I enjoyed about Webflow in the first place.

## Goodbye, Webflow

There's a recurring theme in my career that I've become increasingly aware of while assembling this portfolio.

- As a **technical writer**, I wanted to influence the design of the software I was documenting.
- As a **product manager**, I wanted to understand more about the technology behind the decisions I was making.
- As a **designer**, I wanted to participate in the implementation of the experiences I was designing.

At each stage, I've been drawn toward whatever would give me a little more latitude to follow a problem through to its resolution.

For several years, Webflow was precisely that tool. It gave me an opportunity to build a website when my professional qualifications for doing so consisted largely of having once decorated a MySpace profile. It helped me develop skills that I would go on to apply to commercial websites, enterprise software, and design systems.

I can still think of plenty of circumstances in which I'd recommend Webflow to a client. I'm grateful for the role it's played in my career. But there's one final bit of professional irony that I find particularly amusing. I originally pursued product management and design because I was frustrated by the limitations of writing instructions for other people to follow. I've now reached a point in my career where I can build an entire website by writing sufficiently good instructions.

Perhaps I was learning to program all along.