# Fonts

The site's intended typeface is **TT Norms Pro** (Regular 400, Medium 500,
DemiBold 600, Bold 700). It's commercially licensed, so its files aren't in
this repo yet.

**For now the site uses Plus Jakarta Sans** from the Google Fonts API,
loaded in `src/ui/templates/layout/layout.mjs` (`FONTS_URL`) as a variable font,
weights 300–800 in upright and italic, and named first in `--font-sans` in
`src/ui/tokens/tokens.css`. Nothing needs to be in this folder for it.

To switch to TT Norms Pro once the files arrive:

1. Put the licensed `.woff2` files here (check the license covers
   self-hosting on a public site; this repository is public).
2. Add `@font-face` rules for them at the top of `src/ui/tokens/tokens.css`, and put
   `"TTNormsPro"` first in `--font-sans`.
3. Remove `FONTS_URL` and its `<link>` tags from `src/ui/templates/layout/layout.mjs`.
4. Update the Typography section of the design system page
   (`src/pages/design-system/index.html`).
