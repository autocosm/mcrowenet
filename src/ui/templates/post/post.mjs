// Posts collection template: one page per post at /writing/<slug>/.
// tools/build.mjs calls the default export once per post in content/posts/.
//
// Glue only, like case-study.mjs: the parts are components rendered with
// ui(name, props):
//
//   organisms/subnav        "In this post" contents (h2s) with reading progress
//   organisms/post-header   aurora band, title, summary, post-meta, hero image
//   organisms/rich-text     the body (styles + behaviour; markup is Markdown)
//   organisms/case-card     related case studies (compact)
//   organisms/post-card     next / previous post (compact)

import { html, raw } from "../../../lib/html.mjs";
import { abs, ids } from "../../../lib/seo.mjs";
import { figuresOf, headingsOf, pick, postHue, postUrl, publishedPosts } from "../../../lib/cms.mjs";

export const collection = "posts";
export const include = (p) => p.status !== "hidden";
export const path = (p) => postUrl(p.slug);

export default function render(p, { db, site, ui }) {
  const url = abs(site, path(p));
  const tags = pick(db.topics, p.topics).map((t) => t.fullName || t.name).filter(Boolean);
  const related = pick(db.projects, p.projects).filter((x) => x.status !== "hidden");
  const list = publishedPosts(db.posts);
  const i = list.findIndex((x) => x.slug === p.slug);
  const newer = list[i - 1];
  const older = list[i + 1];
  const description = p.seo?.description || p.summary;
  const hue = postHue(p, db);
  const body = headingsOf(figuresOf(p.body));

  return {
    title: p.seo?.title || `${p.title} | ${site.title}`,
    description,
    ogTitle: p.title,
    ogType: "article",
    // Placeholder posts stay out of search results and the sitemap.
    image: p.image?.src || null,
    imageAlt: p.image?.alt,
    noindex: Boolean(p.sample || p.status === "draft"),
    article: { section: "Writing", tags, published: p.date, modified: p.updated || p.date },
    jsonld: [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: p.title,
        description,
        url,
        datePublished: p.date,
        dateModified: p.updated || p.date,
        mainEntityOfPage: { "@id": `${url}#webpage` },
        image: abs(site, p.image?.src || site.ogImage),
        author: { "@id": ids(site).person },
        publisher: { "@id": ids(site).person },
        keywords: tags.join(", "),
        isAccessibleForFree: true,
        inLanguage: "en-US",
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${site.url}/` },
          { "@type": "ListItem", position: 2, name: "Writing", item: `${site.url}/writing/` },
          { "@type": "ListItem", position: 3, name: p.title },
        ],
      },
    ],
    scripts: ["/assets/ui/templates/post/post.js"],
    htmlStyle: `--post-hue: ${hue};`,
    body: html`
  <a class="visually-hidden" href="#main">Skip to content</a>
  <div class="page-wrapper post-page post-scope" id="top" style="--post-hue: ${hue};">
    <site-header></site-header>
    ${body.items.length > 1 && ui("organisms/subnav", { label: "In this post", items: body.items })}
    <main class="main-wrapper" id="main">
      ${ui("organisms/post-header", { post: p, hue })}
      <section class="post-body_component">
        <div class="padding-global">
          <div class="container-large">
            <article class="post-body_main case-prose w-richtext" data-read-target>${raw(body.html)}</article>
            <aside class="post-signoff" aria-label="About the author">
              <img class="post-signoff_avatar" src="${site.person.image}" alt="" width="64" height="64" loading="lazy">
              <div>
                <p class="post-signoff_name">Written by ${site.person.name}</p>
                <p class="post-signoff_text">${site.person.description}</p>
                <p class="post-signoff_links"><button class="text-link" type="button" data-contact-open aria-haspopup="dialog">Send me a note</button> · <a class="text-link" href="/writing/">More writing</a></p>
              </div>
            </aside>
          </div>
        </div>
      </section>
      ${related.length > 0 && html`
      <section class="post-related_component" aria-labelledby="related-title">
        <div class="padding-global"><div class="container-large">
          <h2 class="heading-style-h3" id="related-title">Related case studies</h2>
          <div class="post-related_list">${related.map((x) => ui("organisms/case-card", { project: x, compact: true }))}</div>
        </div></div>
      </section>`}
      ${(newer || older) && html`
      <nav class="post-pager_component" aria-label="More posts">
        <div class="padding-global"><div class="container-large post-pager_list">
          ${older && ui("organisms/post-card", { post: older, kicker: "Previous post", compact: true })}
          ${newer && ui("organisms/post-card", { post: newer, kicker: "Next post", compact: true })}
        </div></div>
      </nav>`}
    </main>
    <site-contact-cta></site-contact-cta>
    <site-footer></site-footer>
  </div>
  <contact-dialog></contact-dialog>`,
  };
}
