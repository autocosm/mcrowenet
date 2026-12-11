---
title: Daysheet app
slug: daysheet-app
sort: 2
status: ready
eyebrow: DaySheet
headline: Design a shared source of truth for touring musicians
tldr: I designed a mobile app concept that gives a touring band one shared itinerary and shows less-experienced members what each show still needs.
differentiator: Most tour tools organize the planner's work. DaySheet works out whether each date is ready from what has been entered, so a first-time tourer can see what's missing without knowing what to ask.
color: 327-magenta
positions:
  - google-ux-design-student
topics:
  - ux
  - product
  - ui
  - ds
  - ai
card:
  role: "Solo product designer: research, prototyping, testing, design system"
  result: Ten prototype rounds. Simulated task testing showed the collaboration model broke down, so I redesigned it.
  readTime: 9 min read
images:
  thumbnail:
    src: https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6b09dc6192a898d1c4d499d2_6b00c8de57bf62dff70e4d06_cel_daysheet-ux.webp
    alt: Black-and-white illustration of a band and fans cheering together in a packed concert crowd under stage lights.
  hero:
    src: https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6a77c3ad466e2f3a4a747f2e_daysheet-hero__TEMP.png
  screens:
    src: https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6afe974c6cc848e2ea2fe691_daysheet-ux_screens.png
carousel:
  - src: https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6b175bbf73103ae4607c9281_6b175b6be778dc1187032817_hero-carousel_daysheet-1-mobile.webp
    alt: "DaySheet Today screen for Knoxville: the next radio session at 1:45 PM, venue address, contact and a Wi-Fi field still to fill."
    caption: "Today: the next call, address and contacts in one place"
    orientation: mobile
  - src: https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6b175bbf73103ae4607c9278_6b175b6b9f197198b0a34c25_hero-carousel_daysheet-2-desktop.webp
    alt: "DaySheet prototype shell: a Viewing As panel of band and guest roles beside the Fall run tour list with status badges for each date."
    caption: The tour, previewed as each band member or guest
    orientation: desktop
  - src: https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6b175bbf73103ae4607c9272_6b175b6b73853dd90b244349_hero-carousel_daysheet-3-mobile.webp
    alt: "DaySheet day sheet for Chattanooga: 9 of 11 details entered, with Load-in flagged as the next thing to add."
    caption: Each show says what is missing and what to add next
    orientation: mobile
outcomes:
  - value: "10"
    label: iterations shaped by test findings
    method: Coded prototype versions grouped into four rounds, each starting from evidence by simulated persona walkthroughs, code review, or black-box testing.
  - value: "7"
    label: findings traced to design changes
    method: Tracked from what was observed to the design decision, the prototype change, and whether a later round confirmed the fix.
sections:
  overview: |
    <p>Independent bands handle routing, lodging, venue contacts, schedules, production, and payouts without support staff. I've lived that as a touring musician, so I asked: <strong>how might a product free the tour knowledge trapped in one bandmate's head</strong> without becoming heavyweight tour-management software?</p>
    <p>I started out designing for the planner. Research and ten rounds of prototyping pointed somewhere else: the whole band needed one current record, with guidance for members who don't yet know what a ready show requires.</p>
  problem: |
    <h3>Independent bands run professional logistics on texts, spreadsheets, and one person’s memory</h3>
    <p>A multi-date tour is an operations problem without an operations staff. Venue details live in email. Changes happen in group texts. Routing sits in spreadsheets. Lodging may exist only in somebody's notes. Production requirements are repeated from venue to venue, while show-specific answers change every night.</p>
    <p>The most organized member becomes the unofficial tour manager, and eventually the person everyone asks for information that already exists somewhere.</p>
    <h3>A dropped detail costs more than inconvenience</h3>
    <p>A missing load-in time makes a band late. An unclear payout becomes a settlement dispute. A lodging gap becomes an unexpected expense. Off the road, members coordinate jobs, families, transportation, and other commitments around dates planned months earlier, so uncertainty affects people who may never touch the planning themselves.</p>
    <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:960px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="960px"><div><img alt="Photo of a printed tour day sheet listing venue, contacts, travel, lodging and show times, with some details redacted." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6a779dd46ed37e52917a5a9a_daysheet_daysheet.png" width="auto" height="auto" loading="lazy"></div>
    <figcaption>A real touring day sheet combining venue details, contacts, lodging, parking, Wi-Fi, schedules, curfew, bus call, and next-day routing. It worked because someone upstream had already reconciled everything manually.</figcaption>
    </figure>
  insight: |
    <h3>I started by solving for the planner and found a band-wide information problem</h3>
    <p>I came in knowing the domain well, which was useful and risky: I already had opinions about how touring works. So I sorted what I had by what each source could actually tell me:</p>
    <ul><li><strong>My own touring experience and archived day sheets</strong> gave me context and candidate requirements. They couldn't tell me whether other bands wanted a product.</li>
    <li><strong>A competitive review of five tools</strong> showed where they left gaps. It couldn't show that bands would choose DaySheet.</li>
    <li><strong>Proto-personas and journey maps</strong> turned my assumptions into three roles to test against: the planner, the member who depends on the planner, and the first-timer.</li>
    </ul>
    <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1398px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1398px"><div><img alt="Three columns comparing what I knew from experience, what I was assuming, and what the audit revealed, with three points in each." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6a9e438e1e25c8d9ba22eff1_ChatGPT%20Image%20Aug%2022%2C%202026%2C%2011_45_36%20AM%20(2).png" width="auto" height="auto" loading="lazy"></div>
    <figcaption>I separated what I knew from what I was assuming. The riskiest assumptions became things the research had to challenge.</figcaption>
    </figure>
    <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:960px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="960px"><div><img alt="Research slide of four pain points: fragmented tour information, everyone depends on the planner, no standard confirmation checklist, and no real-time expense visibility." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6a9e464448aca47bbd8f5e0b_Google%20UX%20Design%20Certificate%20-%20Portfolio%20Project%201%20-%20Case%20study%20slide%20deck%20-%20ACTIVE.png" width="auto" height="auto" loading="lazy"></div>
    <figcaption>While one person assumes the burden of logistics, others operate with incomplete information</figcaption>
    </figure>
    <h3>The band didn’t have an organization problem; it had a distribution problem</h3>
    <p>The planner usually had the information. Everyone else had to wait for the planner to answer. So the product shifted from helping one person organize a tour to giving the whole band <strong>one current record</strong>.</p>
    <p>Experienced tourers carry a mental checklist of what makes a date ready. Newer musicians don't know which missing detail matters. DaySheet had to be fast for the first group and carry part of that checklist for the second.</p>
    <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1314px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1314px"><div><img alt="Comparison table rating Master Tour, Artist Growth, Bandsintown for Artists, Notion and DaySheet on shared visibility, confirmation, routing, ease of use, cost and printable day sheets." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6a99ed2b7d58b60d78e9d8a3_daysheet_competitive-audit.png" width="auto" height="auto" loading="lazy"></div>
    <figcaption>Purpose-built tools offered depth and DIY tools offered flexibility. None offered light structure for bands that shouldn't have to invent their own touring system.</figcaption>
    </figure>
    <blockquote><strong>Jobs to be done:</strong> When tour information changes, a self-managed band needs one current record that shows what is known, what is missing, and what each person needs next—without routing every question through the planner.</blockquote>
  decision: |
    <h3>A flexible workspace, a lighter tour manager, or a guided model?</h3>
    <p>Evan maintains the tour, Riley depends on it, and Theo doesn't yet know what complete looks like. Their journey maps produced four working requirements:</p>
    <ul><li>shared read access</li>
    <li>visible missing information</li>
    <li>fast day-of answers</li>
    <li>guidance that doesn't slow experts down</li>
    </ul>
    <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:960px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="960px"><div><img alt="Animated journey maps for personas Evan and Riley, each listing actions, tasks, feelings and improvement opportunities across five stages." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6a99eb9d5ce10bb340c2332e_Google%20UX%20Design%20Certificate%20-%20User%20Journey%20Map.gif" width="auto" height="auto" loading="lazy"></div>
    <figcaption>Journey maps for personas Evan, Riley, and Theo.</figcaption>
    </figure>
    <p>Too much structure would recreate the heavyweight software bands avoid. I considered three approaches:</p>
    <ol><li><strong>Flexible workspace</strong> — Let bands configure their own fields, views, statuses, and workflow, like a purpose-built Notion template.</li>
    <li><strong>Simplified tour manager</strong> — Provide fixed itinerary, lodging, routing, contact, and expense modules; and leave it to users to decide when a date is ready.</li>
    <li><strong>Guided tour model</strong> — Structure the product around Tour → Date → Advance, with readiness states determined by the information entered.</li>
    </ol>
    <blockquote><strong>Design tension:</strong> Experienced tourers needed speed and flexibility, while first-timers needed the interface to reveal what they didn't yet know.</blockquote>
    <h3>With the guided model, I made structure do the teaching</h3>
    <p><strong>I chose the guided model.</strong> A blank workspace helps the expert who already has a system and leaves the first-time tourer to invent one. DaySheet shows three states instead: Needs Info, Ready, and Confirmed. The tradeoff: bands give up some freedom to define their own workflow, and nobody can mark a date complete while required details are missing, so the model has to be right.</p>
  delivery: |
    <h3>I built the prototype in code so it could break realistically</h3>
    <p>I built DaySheet as a stateful HTML and JavaScript prototype and published it on GitHub Pages. Working in code let me test states a click-through can't fake: missing details, changed set times, lost connectivity, and blocked confirmations.</p>
    <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1974px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1974px"><div><img alt="GitHub repository page for DaySheet, with the live prototype link and tester instructions in the README." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6afcd618d3d0136842ce130f_ds_proto_github.png" width="auto" height="auto" loading="lazy"></div>
    <figcaption>Serving HTML from Github put working screens in testers' hands, with instructions in the README.</figcaption>
    </figure>
    <h3>My expertise was also my bias, so I wrote my assumptions down</h3>
    <p>I kept a running list of assumptions and designed each round of evaluation to attack the model, especially the parts I was surest of. Each iteration turned one more assumption into something the prototype could test.</p>
    <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1600px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1600px"><div><img alt="Research loop of four rounds: validate the product model, make the workflow testable, increase fidelity, and evidence-driven hardening, each with its question, evidence and design direction." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6afcda0b6da436ca7032ad21_Frame%2001%20%C2%B7%20Research%20Loop.png" width="auto" height="auto" loading="lazy"></div>
    <figcaption>Ten prototype iterations in four rounds: check the tour model, make the workflow testable, raise fidelity, then fix problems with sharing, permissions, accessibility, and unusual tour schedules.</figcaption>
    </figure>
  validation: |
    <h3>Simulated testers found where the model broke</h3>
    <p>Before the final iteration, I ran a simulated usability evaluation. Ten automated tester personas, varied by touring experience, role, device, and accessibility needs, each tried seven end-to-end tasks aimed at the assumptions most likely to fail:</p>
    <ul><li>Can people tell whether a show is ready without the planner explaining it?</li>
    <li>Can missing information become shared work instead of another text?</li>
    <li>Can different people work from one record with different access?</li>
    <li>Can Today work as a live day-of view?</li>
    </ul>
    <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1600px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1600px"><div><img alt="Results from 10 simulated persona walkthroughs: six of seven tasks scored 5.1 to 6.5 out of 7 for ease, but Find the gaps scored 3.9 and all 10 testers struggled." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6afcda2a9d90ee7aee493672_Frame%2002%20%C2%B7%20Usability%20Study%20%26%20Task%20Results.png" width="auto" height="auto" loading="lazy"></div>
    <figcaption>Six of seven tasks averaged 5.1 to 6.5 out of 7 for ease. Finding and requesting missing information averaged 3.9, and all ten testers had trouble with it.</figcaption>
    </figure>
    <h3>The assumption that failed: Asking for missing information</h3>
    <p>I assumed that flagging a date as incomplete would be enough: a band member would see the gap and fill it. Every simulated tester struggled here. The person who notices a missing load-in time usually isn't the person who has it.</p>
    <p>So requests became part of the shared record: a member asks a specific person for a specific detail inside DaySheet. A later black-box round confirmed the change in the prototype. Real users haven't tried it yet.</p>
    <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1535px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1535px"><div><img alt="Four findings cards: managers need to ask, not just enter; different roles need different clarity; a tour day runs past midnight; a complete label must mean something." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6afe31b771e3e49bfd15c3b8_ds_research-summary.png" width="auto" height="auto" loading="lazy"></div>
    <figcaption>Findings from persona walkthroughs, code review, and later black-box testing fell into four themes.</figcaption>
    </figure>
    <p>I sorted the findings into three groups so they didn't become a flat bug list:</p>
    <ol start="1"><li><strong>P0: Fix before another round</strong>: anything that hid the intended interaction or failed accessibility.</li>
    <li><strong>P1: Iterate and retest</strong>: model questions such as requests, confirmation, and shows that run past midnight.<strong>‍</strong></li>
    <li><strong>P2: Keep as future product research</strong>: multiple shows in one day, multi-night lodging, time zones, and settlement.</li>
    </ol>
    <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1600px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1600px"><div><img alt="Table tracing seven findings from observed evidence and severity through the design decision, the prototype change and its validation status." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6afcda6f4c2711bcf521876d_Frame%2004%20%C2%B7%20Evidence%20to%20Decision%20to%20Change.png" width="auto" height="auto" loading="lazy"></div>
    <figcaption>These seven findings shaped the final prototype. The last column shows which fixes I was able to retest.</figcaption>
    </figure>
  impact: |
    <h3>The first collaboration model failed to support missing info requests</h3>
    <p>The live Today view, automatic status, and recovery from a blocked confirmation held up. The collaboration model didn't, and finding that early let me change how requests work before building more on top of them.</p>
    <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1600px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1600px"><div><img alt="Before-and-after validation summary: 4 scenarios, 470 browser states, 28 of 28 tasks, a mean ease of 6.05 out of 7 and 12 findings, above three before-and-after screen pairs." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6afcda92a12a10af9882c9bf_Frame%2005%20%C2%B7%20Before%20After%20Validation.png" width="auto" height="auto" loading="lazy"></div>
    <figcaption>After the changes, a black-box run covered 4 scenarios and 470 browser states, and all 28 tasks completed. Requests now go to a named person, schedule changes affect confirmation, and the touring day runs past midnight so show night stays on one page.</figcaption>
    </figure>
    <h3>Did the design answer the needs I started with?</h3>
    <p>The north-star measure I'd use now is the out-of-band ask rate: how often someone still has to leave DaySheet, by text, call, or memory, to answer a question about the tour. The product succeeds when those questions get answered inside the shared record.</p>
  reflection: |
    <h3>A familiar logistics problem became a lesson about expertise</h3>
    <p>DaySheet started as a logistics problem I knew firsthand and turned into a project about tacit knowledge. An experienced tour manager looks at an incomplete show and knows what's dangerous. A first-timer sees blank fields. So DaySheet carries part of the expert's checklist: it works out each date's status, shows the gaps, uses plain terms, and won't let a date be marked complete when it isn't.</p>
    <h3>What I'd do differently next time...</h3>
    <p>If I continued the concept, I would widen the evidence before widening the product:</p>
    <ul><li>Recruit testers outside my music network.</li>
    <li>Stress-test the model with fly dates, festivals, and split bills.</li>
    <li>Test money workflows early, since permissions and trust may matter more than the itinerary.</li>
    <li>Instrument the out-of-band ask rate.</li>
    <li>Validate demand separately from usability.<br></li>
    </ul>
gallery:
  - eyebrow: Product Model
    title: I modeled the product before I designed its screens
    content: |
      <p>The guided concept needed a model for what a tour contains and what makes a show ready. I defined <strong>Tour → Date → Advance</strong>, then grouped requirements such as venue, contacts, schedule, lodging, routing, production, hospitality, and business. A date's status comes from that information. Nobody picks it from a menu.</p>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:4000px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="4000px"><div><img alt="Whiteboard sketches of the Today, Tour and Show/Date screens, with notes on cards, status and jumping back to today." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6a9d5a29c1e7334b7e9ba6d4_daysheet-ux_whiteboard.jpg" width="auto" height="auto" loading="lazy"></div>
      <figcaption>Whiteboarding helped me iterate quickly, map early navigation, and spot redundant concepts.</figcaption>
      </figure>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1363px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1363px"><div><img alt="Information architecture of four tabs, Today, Tour, Inbox and More, listing each tab's screens and the entry paths for Evan, Riley and Theo." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6a9f2818a25bfbf96d7e5f77_daysheet_ia.gif" width="auto" height="auto" loading="lazy"></div>
      <figcaption>The early information architecture gave each role its own entry point. Reviewing the flows showed several destinations could merge into shared views.</figcaption>
      </figure>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1227px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1227px"><div><img alt="Object model: a Tour contains Dates, each Date has an Advance, and each Advance groups venue, contacts, schedule, lodging, routing, production, hospitality and business details." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6a9d5b95d8c61f7eef3d13f9_daysheet_object-model.png" width="auto" height="auto" loading="lazy"></div>
      <figcaption>Building the model exposed three questions the diagram had hidden: 1) Today turned out to be a date page, not a separate dashboard; 2) A day can hold one full show plus lighter events such as a radio session or after-party; 3) Lodging belongs to the day, not the show, so an off day still has requirements.</figcaption>
      </figure>
  - eyebrow: Interaction
    title: I modeled status around missing details and permissions
    content: |
      <p>Low-fidelity flows covered the riskiest interactions before any visual styling:</p>
      <ul><li>finding what matters today;</li>
      <li>recognizing an incomplete date;</li>
      <li>understanding why confirmation is blocked;</li>
      <li>going straight to the missing information;</li>
      <li>asking another person for information;</li>
      <li>reviewing a change that matters.</li>
      </ul>
      <p><strong>Status describes the show. Users don't set it.</strong> When required information is missing, the app shows what's blocking confirmation and the shortest next step.</p>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:2708px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="2708px"><div><img alt="Graph-paper sketches of low-fidelity screens: welcome, today, tour overview, inbox, sharing a day sheet, and a can't-confirm error." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6a9edcb1fb8d01c78a5c8b48_daysheet_hand-sketch.jpg" width="auto" height="auto" loading="lazy"></div>
      <figcaption>Low-fidelity screens tested the riskiest flows before visual styling: day-of retrieval, unresolved requirements, and recovery from blocked confirmation.</figcaption>
      </figure>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1670px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1670px"><div><img alt="Seven phone screens of the day view across a tour, with nine numbered notes on status, day-to-day navigation, off days and missing details." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6afaa6cacdca378584b1193f_daysheet-proto-daysview.png" width="auto" height="auto" loading="lazy"></div>
      <figcaption>Across seven tour days, one day view handles confirmed shows, off days, missing details, alternate first stops, and unresolved times, with the same layout every day.</figcaption>
      </figure>
  - eyebrow: Interface System
    title: I designed for a parking lot, not a desk
    content: |
      <p>The interface shows what matters now and keeps most planning controls out of the way until they're needed. Text, icons, shape, and contrast all carry status, so the app stays readable in poor light, on a bad connection, or with half your attention.</p>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1975px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1975px"><div><img alt="Concert stage-lighting photos above three accent colors, yellow, cyan and magenta, and a full grid of tonal color ramps with hex values." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6aa2201d7d403bc2a3ae842b_daysheet_color-ramps-redux.png" width="auto" height="auto" loading="lazy"></div>
      <figcaption>The secondary colors of light evoke the art of stage lighting. Around this brand, I built a complementary color system for the UI.</figcaption>
      </figure>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:3166px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="3166px"><div><img alt="Figma file of the DaySheet design system, showing type styles, color swatches and component frames." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6afe1c5237d9b4d69a5421a1_Screen%20Shot%202026-11-18%20at%204.43.10p.png" width="auto" height="auto" loading="lazy"></div>
      <figcaption>Organized as a UI <strong>design system in Figma</strong>, shared tokens, neutral ramps, and paired light/dark components carry the visual system.</figcaption>
      </figure>
      <h3>Read the design system docs</h3>
      <p>I documented DaySheet's tokens and components in a standalone page organized by <strong>Atomic Design</strong>, generated from the same code as the prototype.</p>
      <p><a href="https://autocosm.github.io/portfolio/daysheet-app-ux/design-system.html" target="_blank"><strong>Open design system in a new tab ↗</strong></a></p>
      <div data-rt-embed-type='true'><div class='daysheet-prototype-embed'>
        <iframe style='width:111.12%;height:111.12%;transform:scale(0.9);transform-origin:0 0' src='https://autocosm.github.io/portfolio/daysheet-app-ux/design-system.html' title='Daysheet UI Design System' loading='lazy' allow='clipboard-write'></iframe>
      </div>
      <style>
        .daysheet-prototype-embed {
          width: 100%;
          height: min(920px, 90vh);
          min-height: 720px;
          overflow: hidden;
          border-radius: 20px;
          background: #e7eaf2;
        }
        .daysheet-prototype-embed iframe {
          display: block;
          width: 100%;
          height: 100%;
          border: 0;
        }
        @media (max-width: 860px) {
          .daysheet-prototype-embed {
            height: 85vh;
            min-height: 680px;
            border-radius: 12px;
          }
        }
        @media (max-width: 480px) {
          .daysheet-prototype-embed {
            height: 80vh;
            min-height: 640px;
            border-radius: 0;
          }
        }
      </style></div>
  - eyebrow: Prototype
    title: I prototyped the riskiest assumptions first
    content: |
      <p>The first interactive version tested whether people could spot missing information and recover from a blocked confirmation. Later versions kept track of state, with a test panel that changes the current person, date, time, connectivity, theme, and how complete the data is. The question moved from "Can someone click through it?" to "<strong>Does it still make sense when people change it and break it?</strong>"</p>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:2270px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="2270px"><div><img alt="Wireframe flow for Task 4, Change the plan: four phone screens where a load-in time is edited and the change is logged." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6aff3bfd27965c78930633ed_Task%204%20%C2%B7%20Change%20the%20plan.png" width="auto" height="auto" loading="lazy"></div>
      </figure>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:2850px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="2850px"><div><img alt="Wireframe flow for Task 5, Confirm and send: six phone screens taking a show from needing info to confirmed and shared." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6affcaf0f8c1a4ca94a306e2_Task%205%20%C2%B7%20Confirm%20and%20send.png" width="auto" height="auto" loading="lazy"></div>
      <figcaption><strong>High-fidelity wireframes</strong> for two test tasks: changing a load-in time, and taking a show from Needs Info to confirmed and shared.</figcaption>
      </figure>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1987px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1987px"><div><img alt="Browser prototype with a panel for switching between band members, beside a phone view of the Fall run tour and each show's status." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6afcd6762682c5ee78864748_ds_proto_side-by-side.png" width="auto" height="auto" loading="lazy"></div>
      <figcaption>I brought wireframes to life in the browser using <strong>Claude Code</strong>, allowing a tester to choose a user context and navigate through pages, field entry, and conditional states.</figcaption>
      </figure>
      <h3>Stress-test the prototype</h3>
      <p>Switch between band members, change the date or time, leave details missing, or drop the connection. Then follow the suggested tasks and see where the model holds up. It's narrower than a production app and deeper than a click-through.</p>
      <p><a href="https://autocosm.github.io/portfolio/daysheet-app-ux/daysheet-prototype.html" target="_blank"><strong>Open prototype in a new tab ↗</strong></a></p>
      <div data-rt-embed-type='true'><div class='daysheet-prototype-embed'>
        <iframe style='width:111.12%;height:111.12%;transform:scale(0.9);transform-origin:0 0' src='https://autocosm.github.io/portfolio/daysheet-app-ux/daysheet-prototype.html' title='Interactive DaySheet UX Prototype' loading='lazy' allow='clipboard-write'></iframe>
      </div>
      <style>
        .daysheet-prototype-embed {
          width: 100%;
          height: min(920px, 90vh);
          min-height: 720px;
          overflow: hidden;
          border-radius: 20px;
          background: #e7eaf2;
        }
        .daysheet-prototype-embed iframe {
          display: block;
          width: 100%;
          height: 100%;
          border: 0;
        }
        @media (max-width: 860px) {
          .daysheet-prototype-embed {
            height: 85vh;
            min-height: 680px;
            border-radius: 12px;
          }
        }
        @media (max-width: 480px) {
          .daysheet-prototype-embed {
            height: 80vh;
            min-height: 640px;
            border-radius: 0;
          }
        }
      </style></div>
webflowId: 6a778972fb9ecfa5fab1936f
---
