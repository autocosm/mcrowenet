// Case study page behaviour (/project/<slug>/). The page itself is built from
// content/projects/<slug>/ by src/templates/collections/project.mjs; this adds
// the chapter subnav, case switcher menus, hero carousel, rich text extras
// (before/after sliders, tables, embeds) and the image viewer.

import { initSubnav } from "../ui/subnav.js";
import { initCaseSwitch } from "../ui/case-switch.js";
import { initRichText } from "../ui/rich-text.js";
import { initImageViewer } from "../ui/image-viewer.js";
import { initHeroCarousel } from "../ui/hero-carousel.js";

const main = document.getElementById("main") || document;

initSubnav();
initCaseSwitch();
initHeroCarousel(main);
// Rich text first: the before/after slider adds figures the viewer groups.
initRichText(main);
initImageViewer(main);
