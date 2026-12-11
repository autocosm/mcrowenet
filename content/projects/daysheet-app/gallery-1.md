The guided concept needed a model for what a tour contains and what makes a show ready. I defined **Tour → Date → Advance**, then grouped requirements such as venue, contacts, schedule, lodging, routing, production, hospitality, and business. A date's status comes from that information. Nobody picks it from a menu.

<figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:4000px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="4000px"><div><img alt="Whiteboard sketches of the Today, Tour and Show/Date screens, with notes on cards, status and jumping back to today." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6a9d5a29c1e7334b7e9ba6d4_daysheet-ux_whiteboard.jpg" width="auto" height="auto" loading="lazy"></div>
<figcaption>Whiteboarding helped me iterate quickly, map early navigation, and spot redundant concepts.</figcaption>
</figure>

<figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1363px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1363px"><div><img alt="Information architecture of four tabs, Today, Tour, Inbox and More, listing each tab's screens and the entry paths for Evan, Riley and Theo." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6a9f2818a25bfbf96d7e5f77_daysheet_ia.gif" width="auto" height="auto" loading="lazy"></div>
<figcaption>The early information architecture gave each role its own entry point. Reviewing the flows showed several destinations could merge into shared views.</figcaption>
</figure>

<figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1227px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1227px"><div><img alt="Object model: a Tour contains Dates, each Date has an Advance, and each Advance groups venue, contacts, schedule, lodging, routing, production, hospitality and business details." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6a9d5b95d8c61f7eef3d13f9_daysheet_object-model.png" width="auto" height="auto" loading="lazy"></div>
<figcaption>Building the model exposed three questions the diagram had hidden: 1) Today turned out to be a date page, not a separate dashboard; 2) A day can hold one full show plus lighter events such as a radio session or after-party; 3) Lodging belongs to the day, not the show, so an off day still has requirements.</figcaption>
</figure>
