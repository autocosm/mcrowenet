### Simulated testers found where the model broke

Before the final iteration, I ran a simulated usability evaluation. Ten automated tester personas, varied by touring experience, role, device, and accessibility needs, each tried seven end-to-end tasks aimed at the assumptions most likely to fail:

- Can people tell whether a show is ready without the planner explaining it?
- Can missing information become shared work instead of another text?
- Can different people work from one record with different access?
- Can Today work as a live day-of view?

<figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1600px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1600px"><div><img alt="Results from 10 simulated persona walkthroughs: six of seven tasks scored 5.1 to 6.5 out of 7 for ease, but Find the gaps scored 3.9 and all 10 testers struggled." src="/assets/img/projects/daysheet-app/usability-task-results.png" width="auto" height="auto" loading="lazy"></div>
<figcaption>Six of seven tasks averaged 5.1 to 6.5 out of 7 for ease. Finding and requesting missing information averaged 3.9, and all ten testers had trouble with it.</figcaption>
</figure>

### The assumption that failed: Asking for missing information

I assumed that flagging a date as incomplete would be enough: a band member would see the gap and fill it. Every simulated tester struggled here. The person who notices a missing load-in time usually isn't the person who has it.

So requests became part of the shared record: a member asks a specific person for a specific detail inside DaySheet. A later black-box round confirmed the change in the prototype. Real users haven't tried it yet.

<figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1535px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1535px"><div><img alt="Four findings cards: managers need to ask, not just enter; different roles need different clarity; a tour day runs past midnight; a complete label must mean something." src="/assets/img/projects/daysheet-app/research-summary.png" width="auto" height="auto" loading="lazy"></div>
<figcaption>Findings from persona walkthroughs, code review, and later black-box testing fell into four themes.</figcaption>
</figure>

I sorted the findings into three groups so they didn't become a flat bug list:

1. **P0: Fix before another round**: anything that hid the intended interaction or failed accessibility.
2. **P1: Iterate and retest**: model questions such as requests, confirmation, and shows that run past midnight.**‍**
3. **P2: Keep as future product research**: multiple shows in one day, multi-night lodging, time zones, and settlement.

<figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1600px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1600px"><div><img alt="Table tracing seven findings from observed evidence and severity through the design decision, the prototype change and its validation status." src="/assets/img/projects/daysheet-app/evidence-to-change.png" width="auto" height="auto" loading="lazy"></div>
<figcaption>These seven findings shaped the final prototype. The last column shows which fixes I was able to retest.</figcaption>
</figure>
