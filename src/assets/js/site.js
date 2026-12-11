// Loaded by every page. The header, footer and contact dialog are already in
// the HTML (built from src/templates/components/); this wires up their
// behaviour: the theme switch and the contact dialog. Page-specific modules
// live in pages/ and are listed in each page's front matter or template.

import { initTheme } from "./ui/theme.js";
import { initContact } from "./ui/contact.js";

initTheme();
initContact();
