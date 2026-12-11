// Eleventy config for mcrowe.net.
//
// How the "CMS" works:
//   src/content/<collection>/<slug>.md   one file per item, fields in front matter
//   collections.<name>                   every item of that collection (below)
//   src/_includes/layouts/*.njk          the "collection template" pages
//
// Projects and work samples get their own pages (like Webflow collection
// template pages). Everything else is data-only: it never renders a page,
// it only feeds other templates through the collections and filters here.

import { caseMeta, LENSES } from "./lib/case-meta.js";

const CONTENT = "src/content";

// Collection name -> folder under src/content.
const COLLECTIONS = {
  projects: "projects",
  workSamples: "work-samples",
  personas: "personas",
  topics: "topics",
  positions: "positions",
  workplaces: "workplaces",
  colors: "colors",
  sampleCategories: "sample-categories",
};

const bySort = (a, b) =>
  (a.data.sort ?? 999) - (b.data.sort ?? 999) ||
  String(a.data.title ?? a.data.name).localeCompare(String(b.data.title ?? b.data.name));

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addWatchTarget("src/assets/");
  // Assets are copied as-is, never rendered (keeps their READMEs out of the site).
  eleventyConfig.ignores.add("src/assets/**");

  for (const [name, folder] of Object.entries(COLLECTIONS)) {
    eleventyConfig.addCollection(name, (api) =>
      api.getFilteredByGlob(`${CONTENT}/${folder}/*.md`).sort(bySort),
    );
  }

  // Projects that may appear on the site (Webflow "Portfolio status" != Hidden).
  eleventyConfig.addCollection("caseStudies", (api) =>
    api
      .getFilteredByGlob(`${CONTENT}/projects/*.md`)
      .filter((item) => item.data.status !== "hidden")
      .sort(bySort),
  );

  // ---------- Filters: the CMS reference fields ----------

  // {{ collections.topics | findBySlug("ds") }}  -> one item's data
  eleventyConfig.addFilter("findBySlug", (items = [], slug) =>
    items.find((item) => item.data.slug === slug)?.data,
  );

  // {{ collections.topics | whereSlugIn(project.topics) }}  -> multi-reference, in field order
  eleventyConfig.addFilter("whereSlugIn", (items = [], slugs = []) =>
    (slugs || [])
      .map((slug) => items.find((item) => item.data.slug === slug)?.data)
      .filter(Boolean),
  );

  // {{ collections.personas | where("project", slug) }}  -> reverse reference
  eleventyConfig.addFilter("where", (items = [], key, value) =>
    items.filter((item) => item.data[key] === value).map((item) => item.data),
  );

  eleventyConfig.addFilter("except", (items = [], slug) =>
    items.filter((item) => item.data.slug !== slug),
  );

  eleventyConfig.addFilter("caseMeta", (project, collections) => caseMeta(project, collections));

  eleventyConfig.addFilter("year", (value) => {
    const m = String(value ?? "").match(/\b(19|20)\d{2}\b/);
    return m ? m[0] : "";
  });

  eleventyConfig.addFilter("lower", (value) => String(value ?? "").toLowerCase());

  eleventyConfig.addGlobalData("lenses", LENSES);

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data",
    },
    templateFormats: ["njk", "md", "html"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: false,
  };
}
