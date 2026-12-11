I carried the system into production myself, so nothing got lost between Figma and code. Working against cloned production markup, I moved styling from scattered declarations into tokens and component rules, and resolved legacy cascade conflicts in DevTools. The .NET team reviewed my HTML/CSS through its normal code review.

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
