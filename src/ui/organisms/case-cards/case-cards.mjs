// View model for organisms/case-cards: projects whose status isn't "hidden".
import { caseStudies } from "../../../lib/cms.mjs";

export default (_, { db }) => ({ projects: caseStudies(db.projects) });
