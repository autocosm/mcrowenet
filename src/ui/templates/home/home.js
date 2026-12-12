// Home page behaviour. The case study cards are in the HTML (built from
// content/projects/); this adds the subnav highlight and the hiring filter.

import { initSubnav } from "../../organisms/subnav/subnav.js";
import { initLens } from "../../molecules/hiring-filter/hiring-filter.js";

initSubnav();
initLens();
