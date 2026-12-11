### Why did routine interface work require so much engineering effort?

I started with the shipped product. I inventoried screens, selectors, colors, type, controls, alerts, and repeated wording, then tested cloned markup in DevTools to find which rules produced what users saw.

<figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1528px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1528px"><div><img alt="Three panels of legacy CSS for buttons, alert boxes and links, each above a screenshot of the UI it styles, showing repeated one-off rules." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6a9d57417a9470764f10b1b7_irc-ui_asset-code.png" width="auto" height="auto" loading="lazy"></div>
<figcaption>The legacy stylesheet archaeology uncovered 390 hard-coded hex references, 749 px references, 79 font: shorthand declarations, and 72 !important declarations.</figcaption>
</figure>

### Each inconsistency cost a decision, a QA pass, and a regression risk

With 390 hard-coded color references, a change to the palette meant finding and reviewing individual declarations instead of updating shared values. As an implementation audit, I took each proposed standard to the people who could prove me wrong:

- **Product leaders and clinical SMEs** checked it against real hospital workflows, so familiar task order stayed put.
- **Engineers** checked what the legacy .NET stack could absorb, which set the pace of migration.
- **QA** checked regression risk, which shaped how changes were batched into releases.

> **Jobs to be done:** When clinical staff complete high-frequency workflows, they need consistent behavior so they can work without relearning each screen.
