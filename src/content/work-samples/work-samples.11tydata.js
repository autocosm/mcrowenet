// Work Samples collection template: /work-sample/<slug>/
export default {
  layout: "layouts/work-sample.njk",
  eleventyComputed: {
    permalink: (data) => (data.hidden ? false : `/work-sample/${data.slug}/`),
  },
};
