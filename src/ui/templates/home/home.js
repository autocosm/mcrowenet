// Home page behaviour. The case study cards and the career map are in the
// HTML (built from content/); this adds the subnav highlight, the hiring
// filter and the career map's filters and panel.

import { initSubnav } from "../../organisms/subnav/subnav.js";
import { initLens } from "../../molecules/hiring-filter/hiring-filter.js";
import { initCareerMap } from "../../organisms/career-map/career-map.js";

initSubnav();
initLens();
initCareerMap();
