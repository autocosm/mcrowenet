// Design system page: fills in the collection counts.
import { load } from "../lib/cms.js";

const el = document.querySelector("[data-collection-counts]");
if (el) {
  load("projects", "work-samples", "topics", "personas", "positions", "colors").then((db) => {
    const cases = db.projects.filter((p) => p.status !== "hidden").length;
    el.textContent = `${cases} projects, ${db.workSamples.length} work samples, ${db.topics.length} topics, ${db.personas.length} personas, ${db.positions.length} positions, ${db.colors.length} colors.`;
  });
}
