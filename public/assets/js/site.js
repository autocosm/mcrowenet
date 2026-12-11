// Loaded by every page. Defines the site chrome elements (header, footer,
// contact band and dialog), which also start the theme switch and the
// contact dialog. Page-specific modules live in pages/ and are loaded by the
// page that needs them.
//
// Still to port from reference/webflow/: hero carousel (case-template-e7.js),
// image viewer + chapter nav (case-template-page-footer.js), before/after
// slider and data tables (system-script.js).

import "./chrome.js";
import { getSite } from "./lib/cms.js";

// Static pages can take values from /data/site.json:
//   <a data-site-href="linkedin" href="fallback">   href from site.json
//   <a data-resume-link hidden>                      shown once resumeUrl is set
getSite().then((site) => {
  document.querySelectorAll("[data-site-href]").forEach((a) => {
    const url = site[a.dataset.siteHref];
    if (url) a.href = url;
  });
  if (site.resumeUrl) {
    document.querySelectorAll("a[data-resume-link][hidden]").forEach((a) => {
      a.href = site.resumeUrl;
      a.hidden = false;
    });
  }
});
