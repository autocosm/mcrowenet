---
title: iRCoder design system
slug: saas-design-system
sort: 1
status: ready
eyebrow: iRCoder
headline: Build and ship a design system for legacy B2B SaaS
tldr: I designed, coded, and documented the first design system in this medical SaaS product's 15-year history. Shared tokens, components, and layouts replaced one-off UI decisions, and I shipped them as production code.
differentiator: I designed the system, wrote its production front-end code, and drove adoption the way a product owner would.
color: 213-azure
positions:
  - mami-design-director
topics:
  - ux
  - process
  - ds
  - ui
  - product
  - colors
card:
  role: First designer at the company. I led the audit, system architecture, Figma components, and wrote the production CSS.
  result: Comparable UI work went from 12 months to 3. Identified UI debt fell 40% in a year.
  readTime: 8 min read
images:
  thumbnail:
    src: https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6b09dbfa7c35ae7333ef40e5_6b00c892d7c401453301b85b_cel_irc-ui.webp
    alt: Illustration of a surgical team in scrubs, overlaid with a dark UI card showing type tokens and Save coding, Preview and Disabled buttons.
  hero:
    src: https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6a66af0476451e4c3524be5c_cs_irc-ui--00_splash.png
  screens:
    src: https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6a67dceb73c03f8bd4cfff77_irc-ui_screens.png
carousel:
  - src: https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6b175bc273103ae4607c92c2_6b175b6cc4f49aa095b94b96_hero-carousel_ircoder-1-mobile.webp
    alt: "iRCoder design system on a phone: the Contrast section listing approved text pairings with ratios and AA passes."
    caption: Contrast ratios computed live from the tokens
    orientation: mobile
  - src: https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6b175bc273103ae4607c92cb_6b175b6c37e8d73ab76446ec_hero-carousel_ircoder-2-desktop.webp
    alt: "iRCoder Design System overview: a navy hero, three principles, and a sidebar of foundations, atoms, molecules and organisms."
    caption: The iRCoder design system documentation site
    orientation: desktop
  - src: https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6b175bc273103ae4607c92c8_6b175b6c70d7c145ffec1490_hero-carousel_ircoder-3-desktop.webp
    alt: "iRCoder Buttons documentation: Proceed, Save, Back, Start coding, Cancel and Void case variants with their classes and usage."
    caption: "Buttons: one flavor-and-rank system for every action"
    orientation: desktop
outcomes:
  - value: 75%
    label: shorter UI ticket cycle time
    method: Median time for a UI Jira ticket to move from In Progress to Done, comparing the year full-stack developers handled UI work to the year I handled it.
  - value: 40%
    label: reduction in UI debt
    method: Redundant component variants and one-off CSS overrides removed, counted by source-code diff over 12 months. Hard-coded color references alone fell from about 390 to 7.
sections:
  overview: |
    <p>Medical Asset Management's flagship product, iRCoder, helps hospital teams turn procedure details into accurate billing codes. It led its niche, but fifteen years of feature-by-feature development had left the interface inconsistent and expensive to change.</p>
    <p>As the company's first designer, I traced the inconsistency back to the code, set shared design standards, and shipped production HTML/CSS through the existing engineering process. Median time for a UI ticket to go from In Progress to Done fell 75%, and the clinical application never needed a rewrite.</p>
  problem: |
    <h3>A trusted product grew for fifteen years without a designer</h3>
    <p>iRCoder led its niche, but it never had a design function. For fifteen years, full-stack engineers made interface decisions feature by feature, as an afterthought to the server work they were hired for. Workflows stayed intact while typography, spacing, controls, color, and wording drifted into a patchwork.</p>
    <div data-rt-embed-type='true'><figure class='ba-compare' data-ba data-ba-ratio='16/10'><div class='ba-compare_frame'><img class='ba-compare_img' src='https://cdn.prod.website-files.com/5e9695a1cd7c08156b4c26a7/6b18e15e8c1b1a140ff2397e_irc-ba_case-header--after-v2.webp' alt='Redesigned iRCoder Case Header screen: one typeface, short menu labels, a numbered step list on the left, and aligned form fields grouped in sections, with required fields shaded pink.' loading='lazy' draggable='false'><div class='ba-compare_before'><img class='ba-compare_img' src='https://cdn.prod.website-files.com/5e9695a1cd7c08156b4c26a7/6b187a51fcb576c636f0c84f_irc-ba_case-header--before.webp' alt='Legacy iRCoder Case Header screen: mixed fonts, a gray-and-blue header with all-caps tabs, a red warning line, and crowded form fields in a boxed table.' loading='lazy' draggable='false'></div>
    <span class='ba-compare_tag is-before' aria-hidden='true'>Before</span><span class='ba-compare_tag is-after' aria-hidden='true'>After</span><div class='ba-compare_handle' role='slider' tabindex='0' aria-label='Compare before and after' aria-valuemin='0' aria-valuemax='100' aria-valuenow='65'><span class='ba-compare_knob' aria-hidden='true'></span></div>
    <span class='ba-compare_hint' aria-hidden='true'>Drag to compare</span></div>
    <figcaption class='ba-compare_caption'>The Case Header screen before and after the system. Before, this one screen used four typefaces and one-off colors. After, shared tokens set type, color, and controls, and every field stays where coders expect it.</figcaption>
    </figure>
    </div>
    <h3>Every screen solved design alone, and the exceptions piled up</h3>
    <p>Without shared components or anyone owning the front end, similar actions looked different, and each new screen added more exceptions. Customers saw a dated product. Engineers paid by rebuilding the same decisions. The job was to modernize without disrupting workflows clinical teams trusted.</p>
  insight: |
    <h3>Why did routine interface work require so much engineering effort?</h3>
    <p>I started with the shipped product. I inventoried screens, selectors, colors, type, controls, alerts, and repeated wording, then tested cloned markup in DevTools to find which rules produced what users saw.</p>
    <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1528px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1528px"><div><img alt="Three panels of legacy CSS for buttons, alert boxes and links, each above a screenshot of the UI it styles, showing repeated one-off rules." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6a9d57417a9470764f10b1b7_irc-ui_asset-code.png" width="auto" height="auto" loading="lazy"></div>
    <figcaption>The legacy stylesheet archaeology uncovered 390 hard-coded hex references, 749 px references, 79 font: shorthand declarations, and 72 !important declarations.</figcaption>
    </figure>
    <h3>Each inconsistency cost a decision, a QA pass, and a regression risk</h3>
    <p>With 390 hard-coded color references, a change to the palette meant finding and reviewing individual declarations instead of updating shared values. As an implementation audit, I took each proposed standard to the people who could prove me wrong:</p>
    <ul><li><strong>Product leaders and clinical SMEs</strong> checked it against real hospital workflows, so familiar task order stayed put.</li>
    <li><strong>Engineers</strong> checked what the legacy .NET stack could absorb, which set the pace of migration.</li>
    <li><strong>QA</strong> checked regression risk, which shaped how changes were batched into releases.</li>
    </ul>
    <blockquote><strong>Jobs to be done:</strong> When clinical staff complete high-frequency workflows, they need consistent behavior so they can work without relearning each screen.</blockquote>
  decision: |
    <h3>Define the whole system first, then release it one piece at a time</h3>
    <p>The application was in daily use, and engineering couldn't pause feature work for a rewrite. The audit showed the cost lived in the CSS and markup, so a visual refresh would only have added more one-off rules. Fixing patterns as screens came up in the backlog would have left every screen solving design alone.</p>
    <blockquote><strong>Design tension:</strong> The interface needed greater consistency and maintainability without disrupting trusted workflows or requiring an application-wide rewrite.</blockquote>
    <p>So I split the work in two. The design covered the whole system up front: foundations, components, layouts, and content rules, so every local decision had something to point to. </p>
    <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1342px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1342px"><div><img alt="Workflow diagram: design-system stories move from To Do through Research, In Design and Review to Send to Dev, then through the IPD project's Ready, In Progress, Review and Done." src="https://uploads-ssl.webflow.com/5f7adb39bb40d193cbd0226f/6586204d5acb890d2eea692e_handoff.png" width="auto" height="auto" loading="lazy"></div>
    <figcaption>Design-system stories moved through research, design, and review in Jira before joining the development queue.</figcaption>
    </figure>
    <p>The release followed the team's normal sprints, one pattern at a time, so each change was small enough to review and roll back. The cost was time. Defining the full system took longer than a refresh would have, and old and new styles lived side by side until each screen was migrated.</p>
  delivery: |
    <h3>I shipped the design as production code</h3>
    <p>I owned the UI audit, system architecture, Figma components, prototypes, front-end code, documentation, and release coordination. Writing the HTML/CSS myself meant the design reached production as designed. Changes that touched many screens still went through Jira, engineering review, QA, and phased releases.</p>
    <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1318px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1318px"><div><img alt="Confluence page for the Button component spec, with sections on user experience, usability, consistency and responsive design." src="https://uploads-ssl.webflow.com/5f7adb39bb40d193cbd0226f/65ab34a005de67519207ca08_ds03.png" width="auto" height="auto" loading="lazy"></div>
    <figcaption>Every component spec opened with an audit of what already existed, then covered rationale, states, usage rules, and code requirements. Designers, developers, managers, and QA reviewed it before it became a standard.</figcaption>
    </figure>
    <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:899px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="899px"><div><img alt="Bitbucket commit history for the UI-14 branch, listing commits and merges with their build statuses." src="https://uploads-ssl.webflow.com/5f7adb39bb40d193cbd0226f/663b9581b37164c6c519ecc5_ds05.png" width="auto" height="auto" loading="lazy"></div>
    <figcaption>My branch commit history on Bitbucket</figcaption>
    </figure>
    <h3>Engineers adopted it because they could inspect it</h3>
    <p>The system fit outcomes the team already wanted:</p>
    <ul><li>Faster implementation</li>
    <li>Fewer repeated decisions</li>
    <li>Easier QA</li>
    <li>Brand consistency</li>
    </ul>
    <p>Engineers reviewed my code in their normal process, product leaders and SMEs reviewed workflow impact, and engineering kept merge and release control. Developers trusted the system because they could read it, challenge it, and reuse it.</p>
    <h3>Read the design system docs</h3>
    <p>I documented the tokens and components in a standalone page organized by <strong>Atomic Design</strong>. It is the single source of truth for both the visual language and the front-end code.</p>
    <p><a href="https://autocosm.github.io/portfolio/ircoder-design-system/iRCoder-design-system.html" target="_blank"><strong>Open design system in a new tab ↗</strong></a></p>
    <div data-rt-embed-type='true'><div class='daysheet-prototype-embed'>
      <iframe style='width:111.12%;height:111.12%;transform:scale(0.9);transform-origin:0 0' src='https://autocosm.github.io/portfolio/ircoder-design-system/iRCoder-design-system.html' title='iRCoder UI Design System' loading='lazy' allow='clipboard-write'></iframe>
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
  validation: |
    <h3>Each pattern had to survive staging, review, and QA</h3>
    <p>Before it became standard, every pattern passed four checks:</p>
    <ul><li>HTML prototypes in staging, where reviewers could <strong>use it before production</strong></li>
    <li>Browser implementation, which caught cascade and server-rendering conflicts</li>
    <li>Product and SME review of workflow impact</li>
    <li>QA regression testing, batched by release</li>
    </ul>
    <p>When a pattern broke in production, the fix went into the shared component rules, so the next screen inherited it. The measured results are delivery speed and UI debt, rather than clinical task speed or error rates.</p>
    <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1073px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1073px"><div><img alt="QA report for Round 1: a table of numbered UI issues, each with a summary, a solution and linked tickets." src="https://uploads-ssl.webflow.com/5f7adb39bb40d193cbd0226f/66389b8ebabac3e55a9e8e07_Screen%20Shot%202024-05-06%20at%204.49.43%20AM.png" width="auto" height="auto" loading="lazy"></div>
    <figcaption>Batching UI updates into releases allowed QA to review the application holistically. Issues were logged in Jira and documented in Confluence.</figcaption>
    </figure>
  impact: |
    <h3>Reusable patterns cut UI ticket time by 75%</h3>
    <p>Median UI ticket time fell 75%, and identified UI debt fell 40% in twelve months. I wrote more than 5,000 lines of production front-end code, so the system lives in the shipped application.</p>
    <div data-rt-embed-type='true'><figure class='rt-table is-caption-below is-stack' data-rt-table><div class='rt-table_scroll'><table><caption>The CSS before and after. Hard-coded hex values fell from about 390 to 7, and var() references rose from 17 to about 449.</caption><thead><tr><th scope='col'>Signal</th><th scope='col' class='is-num'>Earlier CSS</th><th scope='col' class='is-num'>New CSS</th><th scope='col'>What changed</th></tr>
    </thead>
    <tbody><tr><th scope='row'>Hard-coded hex references</th><td class='is-num'>~390</td><td class='is-num'><strong>7</strong></td><td><strong>↓ 98%</strong></td></tr>
    <tr><th scope='row'>Unique hard-coded hex values</th><td class='is-num'>71</td><td class='is-num'><strong>7</strong></td><td>Almost eliminated downstream literals</td></tr>
    <tr><th scope='row'><code>var()</code> usage</th><td class='is-num'>17</td><td class='is-num'><strong>~449</strong></td><td>~26× greater token consumption</td></tr>
    <tr><th scope='row'>App-level custom-property declarations</th><td class='is-num'>4</td><td class='is-num'><strong>~158</strong></td><td>Semantic/component tokens now do real work</td></tr>
    <tr><th scope='row'>Pixel values</th><td class='is-num'>~749</td><td class='is-num'><strong>~175</strong></td><td><strong>↓ 77%</strong></td></tr>
    <tr><th scope='row'><code>rem</code> values</th><td class='is-num'>1</td><td class='is-num'><strong>~442</strong></td><td>Relative sizing becomes the norm</td></tr>
    <tr><th scope='row'><code>font:</code> shorthand declarations</th><td class='is-num'>79</td><td class='is-num'><strong>0</strong></td><td>Typography stops being locally reset</td></tr>
    <tr><th scope='row'><code>:is()</code>, <code>:where()</code>, <code>:has()</code></th><td class='is-num'>0</td><td class='is-num'><strong>22</strong></td><td>Modern low-specificity composition</td></tr>
    <tr><th scope='row'><code>display: flex</code> / <code>grid</code></th><td class='is-num'>0</td><td class='is-num'><strong>12</strong></td><td>Modern layout enters the architecture</td></tr>
    <tr><th scope='row'>Border-radius declarations</th><td class='is-num'>6</td><td class='is-num'><strong>31</strong></td><td>More coherent contemporary component language</td></tr>
    </tbody>
    </table>
    </div>
    </figure>
    </div>
    <p>Clinical users kept the workflows they knew. Developers stopped rebuilding the same controls. Design decisions lived in shared code, where anyone on the team could find them.</p>
  reflection: |
    <h3>Shipping through live releases kept the system honest</h3>
    <p>Releasing through active sprints made the system solve real implementation problems early. It also gave design, engineering, product, and QA the same names for the same parts.</p>
    <h3>What I'd do differently next time...</h3>
    <p>I would keep the incremental delivery and set up foundations and measurement much earlier:</p>
    <ul><li>Define first-principles rationale and governance.</li>
    <li>Plan migration beyond .NET Web Forms.</li>
    <li>Measure component adoption and task usability.</li>
    <li>Build a versioned, testable component library.<br></li>
    </ul>
gallery:
  - eyebrow: Brand
    title: I replaced scattered values and wording with shared tokens and rules
    content: |
      <p>I collapsed years of scattered color, type, spacing, icons, states, and interface copy into tokens and rules. <strong>Five typefaces became one brand family plus a monospace.</strong> I applied the same approach to wording: standard action labels, and messages rewritten around what happened and what the user should do next.</p>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:332px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="332px"><div><img alt="Animated contrast grid for a red color ramp, cycling through shades and marking which pairs pass AA and AAA contrast." src="https://uploads-ssl.webflow.com/5f7adb39bb40d193cbd0226f/663b8f333d36a80c64ec793a_animcolor.gif" width="auto" height="auto" loading="lazy"></div>
      <figcaption>Testing contrast across hues live in the browser. Every color is perceptually uniform in OKLab.</figcaption>
      </figure>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:2106px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="2106px"><div><img alt="Full color system: brand blue, navy and gold swatches, a blue-tinted gray ramp, and twelve hue ramps from orange to red with hex values." src="https://uploads-ssl.webflow.com/5f7adb39bb40d193cbd0226f/658620baf68856e55441c126_irc_ui-colors--bg90.png" width="auto" height="auto" loading="lazy"></div>
      <figcaption>I created a cool grayscale tinted with our brand blue and reduced the number of available lightness values for our color system.</figcaption>
      </figure>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1178px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1178px"><div><img alt="Legacy Diagnostic Imaging form: one question buried in dense paragraphs of help text above a small grid of radio buttons." src="https://uploads-ssl.webflow.com/5f7adb39bb40d193cbd0226f/65ab46abb3437bda9b2895f6_case28.png" width="auto" height="auto" loading="lazy"></div>
      <figcaption>BEFORE — Questions often came wrapped in paragraphs of help text that didn't change the answer, overwhelming cognitive load.</figcaption>
      </figure>
  - eyebrow: Elements & Components
    title: I made semantic purpose, hierarchy, and state reusable
    content: |
      <p>I audited recurring buttons, fields, alerts, and controls. Each one mixed two decisions: what the action does, and how much attention it deserves. Splitting those let shared components replace one-off styling, and aging scripted controls gave way to native HTML elements that are more accessible and easier to maintain.</p>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1656px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1656px"><div><img alt="Before-and-after pairs of legacy screens with arrows to the new button groups, such as Back, Save and Finish, and Comment and Proceed." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6a7cf7a48c4f49a1c3c0d454_irc-ui_asset-01_buttons.png" width="auto" height="auto" loading="lazy"></div>
      <figcaption>Legacy buttons encoded intent through one-off classes and repeated declarations. The new system separated flavor, rank, icon, and state so recurring actions could share one component model.</figcaption>
      </figure>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:640px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="640px"><div><img alt="Button component matrix: Default, Accent, Create and Destroy styles, each in Tertiary, Secondary and Primary weights, with hover states." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/687fd4708bc92fec0f7e0af0_61638ceb9a87fbc9c66b4c3a_20211010204853955.gif" width="auto" height="auto" loading="lazy"></div>
      <figcaption>My new Button component specification identified UI treatment and appropriate uses for <strong>flavor</strong> and <strong>rank</strong>.</figcaption>
      </figure>
      <div data-rt-embed-type='true'><figure class='ba-compare' data-ba data-ba-ratio='16/10'><div class='ba-compare_frame'><img class='ba-compare_img' src='https://cdn.prod.website-files.com/5e9695a1cd7c08156b4c26a7/6b18e15eff21e79679b0e7ee_irc-ba_cath-procedures--after-v2.webp' alt='Redesigned Cardiac Catheterization Procedures step: a numbered step list with sub-steps on the left, a patient summary bar, and option rows in rounded section panels with blue What’s this? help links.' loading='lazy' draggable='false'><div class='ba-compare_before'><img class='ba-compare_img' src='https://cdn.prod.website-files.com/5e9695a1cd7c08156b4c26a7/6b187a51cf10229e72520985_irc-ba_cath-procedures--before.webp' alt='Legacy Cardiac Catheterization Procedures step: small bold labels, tight checkbox rows, tiny red What’s this? links, and a Proceed button with ASCII arrows.' loading='lazy' draggable='false'></div>
      <span class='ba-compare_tag is-before' aria-hidden='true'>Before</span><span class='ba-compare_tag is-after' aria-hidden='true'>After</span><div class='ba-compare_handle' role='slider' tabindex='0' aria-label='Compare before and after' aria-valuemin='0' aria-valuemax='100' aria-valuenow='65'><span class='ba-compare_knob' aria-hidden='true'></span></div>
      <span class='ba-compare_hint' aria-hidden='true'>Drag to compare</span></div>
      <figcaption class='ba-compare_caption'>A coding step before and after. Section panels, option rows, step navigation, and help links became shared components, so every step of the coding workflow looks and behaves the same way.</figcaption>
      </figure>
      </div>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:655px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="655px"><div><img alt="Code review comment suggesting a native HTML date input, above the Case Header form with the browser's built-in date picker open." src="https://uploads-ssl.webflow.com/5f7adb39bb40d193cbd0226f/663897d63354265fe043753c_Screen%20Shot%202024-01-21%20at%2011.38.00%20AM.png" width="auto" height="auto" loading="lazy"></div>
      <figcaption>Some aging UI components, such as the jQuery-UI datepicker, could be replaced with semantic HTML-native elements for better accessibility and less technical dependency.</figcaption>
      </figure>
      <figure class="w-richtext-figure-type-image w-richtext-align-center" data-rt-type="image" data-rt-align="center"><div><img alt="Spacing diagram of two stacked form fields, measuring label, value and gaps in multiples of 4 pixels." src="https://uploads-ssl.webflow.com/5f7adb39bb40d193cbd0226f/65aaac446b0eb1672dd4c524_DesignSystem_Spacing01.png" width="auto" height="auto" loading="lazy"></div>
      <figcaption>Spacing schematic for input groups spaced in multiples of 4 to optimize for em/rem-based CSS</figcaption>
      </figure>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1008px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1008px"><div><img alt="Animation of the redesigned iRCoder dashboard header, opening a dropdown menu with Code New Case and View/Modify Case." src="https://uploads-ssl.webflow.com/5f7adb39bb40d193cbd0226f/663d35e7e769ce84ab7abd08_menu-ani_compressed.gif" width="auto" height="auto" loading="lazy"></div>
      <figcaption>Demonstrating updates to interactions in the header menu, including styling, hover states, and transitions</figcaption>
      </figure>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1339px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1339px"><div><img alt="Prototype Client Locations screen with facility-type filters and a US map of colored location pins, with one pin's details open." src="https://uploads-ssl.webflow.com/5f7adb39bb40d193cbd0226f/65ad6f7863bd896076560235_newmap.gif" width="auto" height="auto" loading="lazy"></div>
      <figcaption>I built high-fidelity prototypes through a dedicated Git branch in the codebase, allowing more hands-on functional testing than simple screen-to-screen navigation prototyping.</figcaption>
      </figure>
  - eyebrow: Layouts
    title: I gave dense screens a repeatable layout
    content: |
      <p>I organized dense screens into repeatable regions for navigation, status, forms, tables, and actions. Shared spacing and breakpoint rules replaced page-by-page alignment, so columns and controls could reflow on smaller screens while clinical workflows <strong>kept their familiar order</strong>.</p>
      <div data-rt-embed-type='true'><figure class='ba-compare' data-ba data-ba-ratio='16/10'><div class='ba-compare_frame'><img class='ba-compare_img' src='https://cdn.prod.website-files.com/5e9695a1cd7c08156b4c26a7/6b18e15e76cbcbf3fb9b794b_irc-ba_home--after-v2.webp' alt='Redesigned iRCoder Home screen: a page title with a Start coding button, bar and doughnut charts in cards, and a Latest updates column topped by dismissible inventory alerts.' loading='lazy' draggable='false'><div class='ba-compare_before'><img class='ba-compare_img' src='https://cdn.prod.website-files.com/5e9695a1cd7c08156b4c26a7/6b187a51d17134b48eb2ffd1_irc-ba_home--before.webp' alt='Legacy iRCoder Home screen: a boxed Welcome panel with a gray Start Coding Now button, a long list of updates, and a pale bar chart.' loading='lazy' draggable='false'></div>
      <span class='ba-compare_tag is-before' aria-hidden='true'>Before</span><span class='ba-compare_tag is-after' aria-hidden='true'>After</span><div class='ba-compare_handle' role='slider' tabindex='0' aria-label='Compare before and after' aria-valuemin='0' aria-valuemax='100' aria-valuenow='65'><span class='ba-compare_knob' aria-hidden='true'></span></div>
      <span class='ba-compare_hint' aria-hidden='true'>Drag to compare</span></div>
      <figcaption class='ba-compare_caption'>The Home screen before and after. Shared panel, heading, and spacing rules replaced page-by-page alignment, and buttons and links now follow one component model.</figcaption>
      </figure>
      </div>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:3581px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="3581px"><div><img alt="Hand-drawn wireframes on graph paper for the case header, page header and user panel, numbered 1.0 to 3.0." src="https://uploads-ssl.webflow.com/5f7adb39bb40d193cbd0226f/65aaab649824c81447214f0a_ds02.jpg" width="auto" height="auto" loading="lazy"></div>
      </figure>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:3642px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="3642px"><div><img alt="Graph-paper sketches of one screen layout at five breakpoints, from 450 to 991 pixels wide." src="https://uploads-ssl.webflow.com/5f7adb39bb40d193cbd0226f/65aaab4f79045fb6970e55a3_ds01.jpg" width="auto" height="auto" loading="lazy"></div>
      <figcaption>Wireframe sketches of proposed screen regions and how they respond at breakpoint widths for display on various devices. The application had zero responsive strategy prior.</figcaption>
      </figure>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1902px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1902px"><div><img alt="Annotated layout wireframe labeling page regions with HTML elements and class names: header, menus, page title, panels, alerts and footer." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/687fd4728bc92fec0f7e0bd8_611ffb38a24a6a2aa26646fe_ir5.png" width="auto" height="auto" loading="lazy"></div>
      <figcaption>A "developer's wireframe" to illustrate box model layout and define classes.</figcaption>
      </figure>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1852px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1852px"><div><img alt="Three stacked versions of the Case Header screen, from legacy to proposed, with numbered notes explaining each change." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6a9e3df8565179502bd2ceb4_irc_case-header-compare.png" width="auto" height="auto" loading="lazy"></div>
      <figcaption>The case header three ways: the inherited screen, the system cleanup that shipped, and a deeper redesign I proposed. The numbered notes mark what each change removed and what it kept familiar for coders.</figcaption>
      </figure>
  - eyebrow: Front-End Code
    title: I rebuilt the CSS and markup under the interface
    content: |
      <p>I carried the system into production myself, so nothing got lost between Figma and code. Working against cloned production markup, I moved styling from scattered declarations into tokens and component rules, and resolved legacy cascade conflicts in DevTools. The .NET team reviewed my HTML/CSS through its normal code review.</p>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:445px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="445px"><div><img alt="Browser inspector showing the legacy logo markup: an image inside a fixed-height div inside a one-cell table." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/687fd4728bc92fec0f7e0bbb_6124ab6d06fb2812b18f0a9d_A%25201x1%2520table%2520containing%25201%2520div.png" width="auto" height="auto" loading="lazy"></div>
      <figcaption>BEFORE — A fixed-size image inside a fixed-height &lt;div&gt; inside a 1x1 table.</figcaption>
      </figure>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1337px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1337px"><div><img alt="Nested diagram of layers from Page down to Element, grouped as outline, layout and material, beside the matching CSS selectors." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6a9d8b8827655e4fa575cf8a_Markup%20Tree.png" width="auto" height="auto" loading="lazy"></div>
      <figcaption>Mapping the rendered DOM made legacy nesting visible, showing where tables and fixed containers could give way to semantic regions and reusable layout rules.</figcaption>
      </figure>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1350px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1350px"><div><img alt="Browser inspector open beside a case list table, with arrows linking CSS rules to the elements they style." src="https://uploads-ssl.webflow.com/5f7adb39bb40d193cbd0226f/65862002634c83fd99b5a7d3_6500-issue02.png" width="auto" height="auto" loading="lazy"></div>
      <figcaption>Using the Inspector to check the cascade and test styling</figcaption>
      </figure>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1326px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1326px"><div><img alt="Four-step diagram of a spec moving from Draft to Copy, Trim and Publish across the Proposal, Components and Specification folders." src="https://uploads-ssl.webflow.com/5f7adb39bb40d193cbd0226f/658620434af0031b1feef1fe_ds-publish.png" width="auto" height="auto" loading="lazy"></div>
      <figcaption>Each spec went from draft to published in Confluence only after designers, developers, and managers reviewed it.</figcaption>
      </figure>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:644px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="644px"><div><img alt="Code listing of CSS custom properties that define orange, yellow, apple and green color ramps with hex values." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/687fd4728bc92fec0f7e0c94_61311e98e5886d6bc98c9856_Screen%2520Shot%25202021-06-21%2520at%25206.39.23%2520PM.png" width="auto" height="auto" loading="lazy"></div>
      <figcaption>CSS variable-based tokens enforced brand styling and visual consistency.</figcaption>
      </figure>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1905px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1905px"><div><img alt="VS Code editor with a stylesheet and an HTML template open side by side." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/687fd4728bc92fec0f7e0c51_611ffb297a5fe46053bf5b09_ir4.png" width="auto" height="auto" loading="lazy"></div>
      </figure>
      <figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1171px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1171px"><div><img alt="Legacy iRCoder page with developer tools open, and an arrow from the old table markup to proposed semantic HTML5 elements." src="https://uploads-ssl.webflow.com/5f7adb39bb40d193cbd0226f/6586217500518a27e244dc80_siteframe-code-target.png" width="auto" height="auto" loading="lazy"></div>
      <figcaption>Semantic HTML5 elements for page regions are easier to read and benefit SEO.</figcaption>
      </figure>
webflowId: 60585169590b8ccfb389a3d0
---
