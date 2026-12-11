LiveRez offered custom CSS and a few content fields over rigid, outdated Bootstrap templates. I hand-wrote a CSS layer with token-based brand colors and small interactions that made the stock platform **look and feel like a custom build**. I packaged the Webflow prototype so the vendor could build from it directly. I also set formatting rules so the owners could edit WYSIWYG content without breaking the page hierarchy.

<figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:2506px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="2506px"><div><img alt="Live site before custom CSS: hero text overlapping a pool table photo after the client edited the content." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/68800487f4f28866b67bd4b5_61231dbd4c22ec3d580300b2_Screen%2520Shot%25202021-08-23%2520at%252012.00.38a.png" width="auto" height="auto" loading="lazy"></div>
<figcaption>Before custom CSS, after the client attempted editing their own content</figcaption>
</figure>

<figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1000px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1000px"><div><img alt="Token specimen: info, success, warning and error message cards above color ramps named sky, dusk, rose, peach, sun, earth, moss, pine, spring and lake." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/68800486f4f28866b67bd4a4_612c272a54a6a6a393d9dfd5_atrcabins_specimen-dark.png" width="auto" height="auto" loading="lazy"></div>
<figcaption>Hues chosen for design tokens and utility colors</figcaption>
</figure>

<figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1548px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1548px"><div><img alt="Browser inspector listing the palette as CSS custom properties, beside the live home page." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/68800486f4f28866b67bd492_612229bbd8fd7224188cf0ef_Screen%2520Shot%25202021-08-22%2520at%25206.39.47%2520AM.png" width="auto" height="auto" loading="lazy"></div>
<figcaption>Color palette entered into global stylesheet as custom properties (CSS variables). <a href="https://www.abovetherestcabins.com/css/css-custom.asp" target="_blank">CSS↗</a></figcaption>
</figure>

<figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1053px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1053px"><div><img alt="Live home page with the new styling: Enjoy a better kind of cabin fever over a game room photo, with a booking bar." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/68800487f4f28866b67bd4ae_61222a78fe7d235920840dc1_Screen%2520Shot%25202021-08-22%2520at%25206.43.50%2520AM.png" width="auto" height="auto" loading="lazy"></div>
</figure>

<figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1138px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1138px"><div><img alt="Cabin detail page for Dream Catcher, with a photo of a hot tub deck, the listing title and cabin stats." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6a822832426ababfb53b3cdd_atrc_property-page.png" width="auto" height="auto" loading="lazy"></div>
<figcaption>After the custom CSS was applied, allowing a LiveRez template to <strong>behave like a custom build</strong>.</figcaption>
</figure>

### Read the design system docs

This page documents it the way a product team would use it, following the **Atomic Design** framework. Every component on the page is the same live markup that runs the site prototype, so the documentation can't drift from the product.

<a href="https://autocosm.github.io/portfolio/atrc-website/atrc-design-system.html" target="_blank">**Open design system in a new tab ↗**</a>

<div data-rt-embed-type='true'><div class='daysheet-prototype-embed'>
  <iframe style='width:111.12%;height:111.12%;transform:scale(0.9);transform-origin:0 0' src='https://autocosm.github.io/portfolio/atrc-website/atrc-design-system.html' title='Above The Rest Cabins UI Design System' loading='lazy' allow='clipboard-write'></iframe>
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
