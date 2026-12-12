// Post page behaviour (/writing/<slug>/): rich text extras and the image viewer,
// the same as the case study body.
import { initRichText } from "../../organisms/rich-text/rich-text.js";
import { initImageViewer } from "../../organisms/image-viewer/image-viewer.js";

const main = document.getElementById("main") || document;
initRichText(main);
initImageViewer(main);
