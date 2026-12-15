// Post page behaviour (/writing/<slug>/): rich text extras (tables, embeds).
// Post images are plain captioned figures: no image viewer. Posts have no
// contents bar; headings keep their ids so #anchors still work.
import { initRichText } from "../../organisms/rich-text/rich-text.js";

initRichText(document.getElementById("main") || document);
