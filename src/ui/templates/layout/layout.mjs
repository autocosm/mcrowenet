// The document shell every page is wrapped in: <html>, <head> and <body>.
//
// `page` comes from a page's front matter (src/pages/*.html) or from a
// collection template's return value (src/ui/templates/<name>/<name>.mjs):
//
//   title        <title> (required): keywords first, "| Michael Crowe" last
//   description  meta description and og:description (default: site.json),
//                about 150 characters so search results don't cut it
//   ogTitle, image, imageAlt, ogType, schema, article, jsonld
//                link previews and structured data: see lib/seo.mjs
//   noindex      true to keep the page out of search results
//   scripts      module scripts for this page, after site.js (in this folder)
//   htmlStyle    inline style on <html>, e.g. "--hue: 213;"
//   body         the page's <body> content
//   path         the page's URL path, set by the build
import { html, raw } from "../../../lib/html.mjs";
import { abs, jsonLd, live } from "../../../lib/seo.mjs";

// The site font: Plus Jakarta Sans from the Google Fonts API, variable weight
// 300–800 in upright and italic (every weight the design system uses).
// Used by --font-sans in src/ui/tokens/tokens.css.
const FONTS_URL = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300..800;1,300..800&display=swap";

// FONT_TRIAL (temporary, molecules/font-trial): applies the font picked in
// the corner picker before first paint. Keep the list in step with FONTS in
// font-trial.js. Remove this and its <script> line when the font is chosen.
const FONT_TRIAL_BOOT = `(function(){try{var f=localStorage.getItem('mc-font');if(!f||['Figtree','Archivo','Jost','Xmind'].indexOf(f)<0)return;var l=document.createElement('link');l.rel='stylesheet';l.dataset.fontTrial=f;l.href='https://fonts.googleapis.com/css2?family='+f.replace(/ /g,'+')+':ital,wght@0,300..800;1,300..800&display=swap';document.head.appendChild(l);document.documentElement.style.setProperty('--font-sans','"'+f+'", system-ui, sans-serif')}catch(e){}})();`;

// Sets the theme class before first paint so there's no light flash.
const THEME_BOOT = `(function(){try{var t=localStorage.getItem('mc-theme');var d=t==='dark'||(t!=='light'&&window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('u-theme-dark')}catch(e){}})();`;

export default function layout(page, { site }) {
  const url = abs(site, page.path);
  const description = page.description || site.description;
  const scripts = ["/assets/ui/templates/layout/site.js", ...(page.scripts || [])];
  const ogTitle = page.ogTitle || page.title;
  // Previews use the serving host (lib/seo.mjs `live`); canonical stays on site.url.
  const image = live(site, page.image || site.ogImage);
  const liveUrl = live(site, page.path);
  const imageAlt = page.imageAlt || (page.image ? "" : site.ogImageAlt) || ogTitle;
  const ogType = page.ogType || "website";
  const article = page.article || {};
  const person = site.person || {};
  const robots = page.noindex ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1";

  return html`<!doctype html>
<html lang="en"${page.htmlStyle && html` style="${page.htmlStyle}"`}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${page.title}</title>
  <meta name="description" content="${description}">
  <meta name="robots" content="${robots}">
  <meta name="author" content="${person.name || site.title}">
  <link rel="canonical" href="${url}">

  <meta property="og:site_name" content="${site.title}">
  <meta property="og:locale" content="${site.locale || "en_US"}">
  <meta property="og:type" content="${ogType}">
  <meta property="og:title" content="${ogTitle}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${liveUrl}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${imageAlt}">
  ${ogType === "profile" && html`<meta property="profile:first_name" content="${person.givenName}">
  <meta property="profile:last_name" content="${person.familyName}">
  `}${ogType === "article" && html`<meta property="article:author" content="${site.url}/">
  ${article.published && html`<meta property="article:published_time" content="${article.published}">
  `}${article.modified && html`<meta property="article:modified_time" content="${article.modified}">
  `}${article.section && html`<meta property="article:section" content="${article.section}">
  `}${(article.tags || []).map((t) => html`<meta property="article:tag" content="${t}">
  `)}`}<meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${ogTitle}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${image}">
  <meta name="twitter:image:alt" content="${imageAlt}">

  <script type="application/ld+json">${raw(jsonLd(page, site))}</script>

  <meta name="color-scheme" content="light dark">
  ${site.themeColor && html`<meta name="theme-color" content="${site.themeColor.light}" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="${site.themeColor.dark}" media="(prefers-color-scheme: dark)">
  `}<link rel="icon" href="/assets/img/brand/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="icon" href="/assets/img/brand/logo-mark-tile.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/assets/img/brand/apple-touch-icon.png">
  ${(person.sameAs || []).map((u) => html`<link rel="me" href="${u}">
  `)}<link rel="sitemap" type="application/xml" href="/sitemap.xml">
  <script>${raw(THEME_BOOT)}</script>
  <script>${raw(FONT_TRIAL_BOOT)}</script>

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="${FONTS_URL}">
  <link rel="stylesheet" href="/assets/css/main.css">
  ${scripts.map((src, i) => html`${i ? raw("\n  ") : ""}<script type="module" src="${src}"></script>`)}
</head>
<body>
  ${raw(page.body)}
</body>
</html>
`;
}
