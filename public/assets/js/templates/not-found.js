// "Not found" block for collection template pages when the slug in the URL
// matches no published item (same wording as /404.html).
import { html } from "../lib/html.js";

export const notFound = ({
  title = "That page isn’t here",
  text = "It may have moved when this site left Webflow. The case studies are all on the home page.",
} = {}) => html`
  <section class="util_section">
    <div class="padding-global">
      <div class="container-large">
        <div class="util_content">
          <p class="util_code">404</p>
          <h1 class="heading-style-h2">${title}</h1>
          <p class="text-size-large text-color-secondary">${text}</p>
          <div class="util_actions">
            <a class="button" href="/#work">See selected work</a>
            <a class="text-link" href="/">Go to the home page</a>
          </div>
        </div>
      </div>
    </div>
  </section>`;
