### Each pattern had to survive staging, review, and QA

Before it became standard, every pattern passed four checks:

- HTML prototypes in staging, where reviewers could **use it before production**
- Browser implementation, which caught cascade and server-rendering conflicts
- Product and SME review of workflow impact
- QA regression testing, batched by release

When a pattern broke in production, the fix went into the shared component rules, so the next screen inherited it. The measured results are delivery speed and UI debt, rather than clinical task speed or error rates.

<figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1073px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1073px"><div><img alt="QA report for Round 1: a table of numbered UI issues, each with a summary, a solution and linked tickets." src="https://uploads-ssl.webflow.com/5f7adb39bb40d193cbd0226f/66389b8ebabac3e55a9e8e07_Screen%20Shot%202024-05-06%20at%204.49.43%20AM.png" width="auto" height="auto" loading="lazy"></div>
<figcaption>Batching UI updates into releases allowed QA to review the application holistically. Issues were logged in Jira and documented in Confluence.</figcaption>
</figure>
