// Entry point for every page. Each module checks for its own markup and
// does nothing when the page doesn't have it.
//
// Ported so far: theme switch, toast, contact dialog, subnav, lens filter,
// case study switcher. Still to port from reference/webflow/: hero carousel
// (case-template-e7.js), image viewer + chapter nav (case-template-page-footer.js),
// before/after slider and data tables (system-script.js).

import { initTheme } from "./theme.js";
import { initContact } from "./contact.js";
import { initSubnav } from "./subnav.js";
import { initLens } from "./lens.js";
import { initCaseSwitch } from "./case-switch.js";

initTheme();
initContact();
initSubnav();
initLens();
initCaseSwitch();
