// Loaded by every page. The header, footer and contact dialog are already in
// the HTML (built from components in src/ui/); this wires up their
// behaviour: the theme switch and the contact dialog. Page-specific modules
// live in each template's folder (src/ui/templates/<name>/<name>.js) and are
// listed in each page's front matter or collection template.

import { initTheme } from "../../molecules/theme-switch/theme-switch.js";
import { initContact } from "../../organisms/contact-dialog/contact-dialog.js";

initTheme();
initContact();
