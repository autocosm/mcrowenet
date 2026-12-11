// The document shell every page is wrapped in: <html>, <head> and <body>.
//
// `page` comes from a page's front matter (src/pages/*.html) or from a
// collection template's return value (src/templates/collections/*.mjs):
//
//   title        <title> and og:title (required)
//   description  meta description and og:description (default: site.json)
//   image        og:image (default: site.json ogImage)
//   noindex      true to keep the page out of search results
//   scripts      module scripts for this page, after /assets/js/site.js
//   htmlStyle    inline style on <html>, e.g. "--hue: 213;"
//   body         the page's <body> content
//   path         the page's URL path, set by the build
import { html, raw } from "./lib/html.mjs";

// The site font: Plus Jakarta Sans from the Google Fonts API, variable weight
// 300–800 in upright and italic (every weight the design system uses).
// Used by --font-sans in assets/css/tokens.css.
const FONTS_URL = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300..800;1,300..800&display=swap";

// Sets the theme class before first paint so there's no light flash.
const THEME_BOOT = `(function(){try{var t=localStorage.getItem('mc-theme');var d=t==='dark'||(t!=='light'&&window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('u-theme-dark')}catch(e){}})();`;

export default function layout(page, { site }) {
  const url = `${site.url}${page.path}`;
  const description = page.description || site.description;
  const scripts = ["/assets/js/site.js", ...(page.scripts || [])];

  return html`<!doctype html>
<html lang="en"${page.htmlStyle && html` style="${page.htmlStyle}"`}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${page.title}</title>
  <meta name="description" content="${description}">
  ${page.noindex && raw(`<meta name="robots" content="noindex">\n  `)}<link rel="canonical" href="${url}">

  <meta property="og:type" content="website">
  <meta property="og:title" content="${page.title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${page.image || site.ogImage}">
  <meta name="twitter:card" content="summary_large_image">

  <meta name="color-scheme" content="light dark">
  <script>${raw(THEME_BOOT)}</script>

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="${FONTS_URL}">
  <link rel="stylesheet" href="/assets/css/main.css">
  ${scripts.map((src, i) => html`${i ? raw("\n  ") : ""}<script type="module" src="${src}"></script>`)}
</head>
<body>
  ${raw(String(page.body).trim())}
</body>
</html>
`;
}
