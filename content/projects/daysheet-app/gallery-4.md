The first interactive version tested whether people could spot missing information and recover from a blocked confirmation. Later versions kept track of state, with a test panel that changes the current person, date, time, connectivity, theme, and how complete the data is. The question moved from "Can someone click through it?" to "**Does it still make sense when people change it and break it?**"

<figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:2270px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="2270px"><div><img alt="Wireframe flow for Task 4, Change the plan: four phone screens where a load-in time is edited and the change is logged." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6aff3bfd27965c78930633ed_Task%204%20%C2%B7%20Change%20the%20plan.png" width="auto" height="auto" loading="lazy"></div>
</figure>

<figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:2850px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="2850px"><div><img alt="Wireframe flow for Task 5, Confirm and send: six phone screens taking a show from needing info to confirmed and shared." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6affcaf0f8c1a4ca94a306e2_Task%205%20%C2%B7%20Confirm%20and%20send.png" width="auto" height="auto" loading="lazy"></div>
<figcaption><strong>High-fidelity wireframes</strong> for two test tasks: changing a load-in time, and taking a show from Needs Info to confirmed and shared.</figcaption>
</figure>

<figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1987px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1987px"><div><img alt="Browser prototype with a panel for switching between band members, beside a phone view of the Fall run tour and each show's status." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6afcd6762682c5ee78864748_ds_proto_side-by-side.png" width="auto" height="auto" loading="lazy"></div>
<figcaption>I brought wireframes to life in the browser using <strong>Claude Code</strong>, allowing a tester to choose a user context and navigate through pages, field entry, and conditional states.</figcaption>
</figure>

### Stress-test the prototype

Switch between band members, change the date or time, leave details missing, or drop the connection. Then follow the suggested tasks and see where the model holds up. It's narrower than a production app and deeper than a click-through.

<a href="https://autocosm.github.io/portfolio/daysheet-app-ux/daysheet-prototype.html" target="_blank">**Open prototype in a new tab ↗**</a>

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
