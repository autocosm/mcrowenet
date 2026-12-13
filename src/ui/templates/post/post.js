// Post page behaviour (/writing/<slug>/): the contents bar and rich text extras
// (tables, embeds). Post images are plain captioned figures: no image viewer.
import { initSubnav } from "../../organisms/subnav/subnav.js";
import { initRichText } from "../../organisms/rich-text/rich-text.js";

const main = document.getElementById("main") || document;
initSubnav();
initRichText(main);
