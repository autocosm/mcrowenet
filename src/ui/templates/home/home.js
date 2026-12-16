// Home page behaviour. The case study cards and the career map are in the
// HTML (built from content/); this adds the hiring filter and the career map's filters and panel.

import { initLens } from "../../molecules/hiring-filter/hiring-filter.js";
import { initCareerMap } from "../../organisms/career-map/career-map.js";

initLens();
initCareerMap();
