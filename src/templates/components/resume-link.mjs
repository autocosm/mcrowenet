// <resume-link class="button is-secondary"></resume-link>
// A "View resume" link to resumeUrl in content/site.json. Renders nothing
// until resumeUrl is set. Optional: class (default "button is-ghost-dark"),
// children (the link text).
import { html, raw } from "../lib/html.mjs";

export default ({ class: cls = "button is-ghost-dark", children }, { site }) =>
  site.resumeUrl
    ? html`<a class="${cls}" href="${site.resumeUrl}" target="_blank" rel="noopener">${children?.trim() ? raw(children) : "View resume"}</a>`
    : "";
