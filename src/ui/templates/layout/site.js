// Loaded by every page. The header, footer and contact dialog are already in
// the HTML (built from components in src/ui/); this wires up their
// behaviour: the theme switch and the contact dialog. Page-specific modules
// live in each template's folder (src/ui/templates/<name>/<name>.js) and are
// listed in each page's front matter or collection template.

import { initTheme } from "../../molecules/theme-switch/theme-switch.js";
import { initContact } from "../../organisms/contact-dialog/contact-dialog.js";
import { initFontTrial } from "../../molecules/font-trial/font-trial.js"; // FONT_TRIAL (temporary)

initTheme();
initContact();
initFontTrial(); // FONT_TRIAL (temporary)

// Header links: mark the current section. /writing/ and its posts light up
// "Writing"; the home page's links are in-page anchors, so none is current there.
{
  const here = location.pathname.replace(/\/index\.html$/, "/");
  for (const a of document.querySelectorAll(".nav_link")) {
    const target = new URL(a.href, location.href);
    if (!target.hash && here.startsWith(target.pathname) && target.pathname !== "/") a.setAttribute("aria-current", "page");
  }
}
