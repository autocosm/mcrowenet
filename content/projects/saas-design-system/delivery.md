### I shipped the design as production code

I owned the UI audit, system architecture, Figma components, prototypes, front-end code, documentation, and release coordination. Writing the HTML/CSS myself meant the design reached production as designed. Changes that touched many screens still went through Jira, engineering review, QA, and phased releases.

<figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1318px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1318px"><div><img alt="Confluence page for the Button component spec, with sections on user experience, usability, consistency and responsive design." src="https://uploads-ssl.webflow.com/5f7adb39bb40d193cbd0226f/65ab34a005de67519207ca08_ds03.png" width="auto" height="auto" loading="lazy"></div>
<figcaption>Every component spec opened with an audit of what already existed, then covered rationale, states, usage rules, and code requirements. Designers, developers, managers, and QA reviewed it before it became a standard.</figcaption>
</figure>

<figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:899px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="899px"><div><img alt="Bitbucket commit history for the UI-14 branch, listing commits and merges with their build statuses." src="https://uploads-ssl.webflow.com/5f7adb39bb40d193cbd0226f/663b9581b37164c6c519ecc5_ds05.png" width="auto" height="auto" loading="lazy"></div>
<figcaption>My branch commit history on Bitbucket</figcaption>
</figure>

### Engineers adopted it because they could inspect it

The system fit outcomes the team already wanted:

- Faster implementation
- Fewer repeated decisions
- Easier QA
- Brand consistency

Engineers reviewed my code in their normal process, product leaders and SMEs reviewed workflow impact, and engineering kept merge and release control. Developers trusted the system because they could read it, challenge it, and reuse it.

### Read the design system docs

I documented the tokens and components in a standalone page organized by **Atomic Design**. It is the single source of truth for both the visual language and the front-end code.

<a href="https://autocosm.github.io/portfolio/ircoder-design-system/iRCoder-design-system.html" target="_blank">**Open design system in a new tab ↗**</a>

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
