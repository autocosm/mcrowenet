// Case study page behaviour (/project/<slug>/). The page itself is built from
// content/projects/<slug>/ by case-study.mjs, next to this file; this adds
// the chapter subnav, case switcher menus, hero carousel, rich text extras
// (before/after sliders, tables, embeds) and the image viewer.

import { initSubnav } from "../../organisms/subnav/subnav.js";
import { initCaseSwitch } from "../../molecules/case-switch/case-switch.js";
import { initRichText } from "../../organisms/rich-text/rich-text.js";
import { initImageViewer } from "../../organisms/image-viewer/image-viewer.js";
import { initHeroCarousel } from "../../organisms/case-hero/hero-carousel.js";

const main = document.getElementById("main") || document;

initSubnav();
initCaseSwitch();
initHeroCarousel(main);
// Rich text first: the before/after slider adds figures the viewer groups.
initRichText(main);
initImageViewer(main);
