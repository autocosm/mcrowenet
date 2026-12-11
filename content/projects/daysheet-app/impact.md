### The first collaboration model failed to support missing info requests

The live Today view, automatic status, and recovery from a blocked confirmation held up. The collaboration model didn't, and finding that early let me change how requests work before building more on top of them.

<figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1600px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1600px"><div><img alt="Before-and-after validation summary: 4 scenarios, 470 browser states, 28 of 28 tasks, a mean ease of 6.05 out of 7 and 12 findings, above three before-and-after screen pairs." src="https://cdn.prod.website-files.com/5f7adb39bb40d193cbd0226f/6afcda92a12a10af9882c9bf_Frame%2005%20%C2%B7%20Before%20After%20Validation.png" width="auto" height="auto" loading="lazy"></div>
<figcaption>After the changes, a black-box run covered 4 scenarios and 470 browser states, and all 28 tasks completed. Requests now go to a named person, schedule changes affect confirmation, and the touring day runs past midnight so show night stays on one page.</figcaption>
</figure>

### Did the design answer the needs I started with?

The north-star measure I'd use now is the out-of-band ask rate: how often someone still has to leave DaySheet, by text, call, or memory, to answer a question about the tour. The product succeeds when those questions get answered inside the shared record.
