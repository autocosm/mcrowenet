// Post page behaviour (/writing/<slug>/): rich text extras and the image viewer,
// the same as the case study body.
import { initSubnav } from "../../organisms/subnav/subnav.js";
import { initRichText } from "../../organisms/rich-text/rich-text.js";
import { initImageViewer } from "../../organisms/image-viewer/image-viewer.js";

const main = document.getElementById("main") || document;
initSubnav();
initRichText(main);
initImageViewer(main);
