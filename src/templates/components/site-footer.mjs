// <site-footer></site-footer>. "Updated …" comes from content/site.json.
import { html } from "../lib/html.mjs";

export default (_, { site }) => html`
  <footer class="footer_component">
    <div class="padding-global">
      <div class="container-large">
        <div class="footer_row">
          <span>Designed and built by Michael Crowe.</span>
          <span>Updated ${site.updated}. <a class="footer_link" href="#top">Back to top</a> · <a class="footer_link" href="/design-system/">Design system</a></span>
        </div>
      </div>
    </div>
  </footer>`;
