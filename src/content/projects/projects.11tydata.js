// Projects collection template: /project/<slug>/
// Same URL shape as Webflow (/project/<slug>), with a trailing slash.
export default {
  layout: "layouts/project.njk",
  eleventyComputed: {
    permalink: (data) => (data.status === "hidden" ? false : `/project/${data.slug}/`),
  },
};
