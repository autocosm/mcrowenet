### Define the whole system first, then release it one piece at a time

The application was in daily use, and engineering couldn't pause feature work for a rewrite. The audit showed the cost lived in the CSS and markup, so a visual refresh would only have added more one-off rules. Fixing patterns as screens came up in the backlog would have left every screen solving design alone.

> **Design tension:** The interface needed greater consistency and maintainability without disrupting trusted workflows or requiring an application-wide rewrite.

So I split the work in two. The design covered the whole system up front: foundations, components, layouts, and content rules, so every local decision had something to point to.

<figure class="w-richtext-figure-type-image w-richtext-align-fullwidth" style="max-width:1342px" data-rt-type="image" data-rt-align="fullwidth" data-rt-max-width="1342px"><div><img alt="Workflow diagram: design-system stories move from To Do through Research, In Design and Review to Send to Dev, then through the IPD project's Ready, In Progress, Review and Done." src="https://uploads-ssl.webflow.com/5f7adb39bb40d193cbd0226f/6586204d5acb890d2eea692e_handoff.png" width="auto" height="auto" loading="lazy"></div>
<figcaption>Design-system stories moved through research, design, and review in Jira before joining the development queue.</figcaption>
</figure>

The release followed the team's normal sprints, one pattern at a time, so each change was small enough to review and roll back. The cost was time. Defining the full system took longer than a refresh would have, and old and new styles lived side by side until each screen was migrated.
