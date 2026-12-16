# Components

Everything the site draws lives here, sorted by
[Atomic Design](https://atomicdesign.bradfrost.com/) level. The
[design system page](../pages/design-system/index.html) shows the same
levels.

| Level | What it is | Here |
| --- | --- | --- |
| `tokens/` | Named decisions: color ramps and semantic colors, type, space, radius | `tokens.css` |
| `base/` | Reset, element defaults, layout utilities (in file-name order) | `0-reset.css`, `1-base.css`, `2-layout.css` |
| `atoms/` | One element | button, badge, chip, tag, text-link, status-pill, icon, resume-link, aurora |
| `molecules/` | A few atoms doing one job | theme-switch, fact-list, metric-card, persona-card, reference-card, artifact, artifact-index, case-switch, color-ramp, hiring-filter, post-meta, toast, case-link, font-trial (temporary) |
| `organisms/` | A section of a page | site-header, subnav, site-contact-cta, site-footer, contact-dialog, case-card, case-cards, case-hero, case-summary, case-chapter, case-pager, case-row, post-card, post-cards, post-header, rich-text, image-viewer, career-map |
| `templates/` | Page skeletons and their glue | layout, case-study, post, home, writing-index, design-system |

Pages themselves are `src/pages/*.html` (hand-written) and the items in
`content/` (one page per project, through `templates/case-study`, and one
per post, through `templates/post`).

## A component folder

```
organisms/case-card/
  case-card.json    contract (required)
  case-card.hbs     markup
  case-card.mjs     view model
  case-card.css     styles
  *.js              browser behaviour
```

Every file but the contract is optional: `atoms/button` is a contract and a
stylesheet, `molecules/color-ramp` a contract and a script.

### The contract (`<name>.json`)

```json
{
  "level": "molecule",
  "description": "One persona: portrait, name, role, and their problem.",
  "uses": [],
  "tag": false,
  "props": {
    "persona": { "type": "object", "required": true, "note": "{ name, role, avatar{src}, problemShort, outcomeShort }" },
    "outcome": { "type": "boolean", "default": false }
  },
  "examples": [{ "persona": { "name": "Priya", "role": "Coding specialist" } }],
  "a11y": "Anything a screen reader user needs to know."
}
```

| Key | Meaning |
| --- | --- |
| `level` | `atom`, `molecule`, `organism` or `template`; must match the folder |
| `description` | What it is and where it's used (required) |
| `uses` | Every component its `.hbs` includes. The build checks the list both ways |
| `tag` | `true` makes it a tag pages, templates and Markdown can use: `<case-cards></case-cards>` |
| `props` | Each prop's `type` (`string`, `number`, `boolean`, `html`, `object`, `array`, `any`), `required`, `default`, `enum`, `note` |
| `classes`, `examples`, `a11y` | Documentation: variant classes, sample props or markup, accessibility notes. The design system page's Component contracts section (`<ui-specimens>`, tools/lib/specimens.mjs) renders them at build time, so a props example that breaks the contract fails the build |

### Markup (`<name>.hbs`)

HTML with holes, in a small handlebars-style syntax
(engine: [`tools/lib/hbs.mjs`](../../tools/lib/hbs.mjs)):

```handlebars
{{ title }}                        a value, escaped; dot paths work: {{ site.linkedin }}
{{{ body }}}                       trusted HTML, not escaped (see below)
{{#if badge}}…{{else}}…{{/if}}     {{#unless compact}}…{{/unless}}
{{ wide ? ' is-wide' }}            a ternary: no else prints nothing
<{{ ordered ? "ol" : "ul" }}>      either branch: 'text', "text" or a name
{{#each topics}}{{ name }}{{/each}}     inside: this, @index, @first, @last
{{> atoms/icon name="sun"}}        include a component: key="text" key=path key=3 key=true
{{#> molecules/case-switch id="menu" where="hero"}}
  toggle content                   a block, printed by the component with {{{ @children }}}
{{/molecules/case-switch}}
{{! a comment, not in the output }}
```

That's the whole language. There are no helpers, expressions or parent paths
(`../`): when markup needs a value worked out, the view model works it out.

- A `{{ name }}` that exists nowhere in scope stops the build (a typo). In
  `if`, `unless`, `each` and include arguments a missing value is just false.
- `{{{ }}}` only prints trusted HTML: a prop typed `"html"`, or a value the
  view model wrapped with `raw()`. Anything else stops the build, so a plain
  string can never reach the page unescaped.
- A ternary is for a word or an attribute inside a line:
  `class="card{{ wide ? ' is-wide' }}"`. The test is one name, truthy the same
  way `{{#if}}` is. Each branch is a quoted string or a name. Quoted text
  prints as written, because it's part of the template, so
  `{{ current ? ' aria-current="page"' }}` works. A name is escaped like any
  `{{ value }}`, and in `{{{ }}}` it must be trusted HTML. There is no nesting,
  no operators and no `!` (`{{!` starts a comment), and a string can't contain
  `}}`. Use single quotes inside a double-quoted attribute, so editors still
  highlight it. Text that mixes in a value (` is-{{ variant }}`), and whole
  elements, stay as `{{#if}}` blocks.
- An included component sees its own props, `site`, and `@children`, never
  the caller's variables.

#### Whitespace: indent the source the way it reads

Put block tags on their own lines and indent what's inside them. The built
HTML comes out lined up as if the tags were never there:

```handlebars
<ul class="subnav_list">                  <ul class="subnav_list">
  {{#each items}}                           <li><a href="#a">A</a></li>
    <li><a href="{{ href }}">…</a></li>     <li><a href="#b">B</a></li>
  {{/each}}                               </ul>
</ul>
```

- A line holding only a block tag (`{{#if}}`, `{{else}}`, `{{/each}}`,
  `{{#> …}}`, `{{/…}}`) or a comment is removed, newline and all. An empty
  block leaves no blank line.
- When a block's tags each stand on their own line, its content moves out to
  the block tag's indent, however far it's indented in the source.
- An include (`{{> …}}`), a `{{{ value }}}`, a component tag (`<post-cards>`)
  or an `html` value that starts its own line is indented, every line, to
  that column. So a component's markup can be written flush left in its own
  file and still land at the right depth in the page.
- Tags in the middle of a line are left exactly as written. Keep inline
  elements (chips, tags, links in a sentence) on one line so no whitespace
  appears between them.
- Lines inside `<pre>`, `<textarea>`, `<script>` and `<style>` are never
  re-indented.

This only changes whitespace between block-level lines, which the browser
ignores. The site's rendering is identical either way.

### The view model (`<name>.mjs`)

Shapes data for the markup. It gets the component's props (checked and with
defaults filled in) and the build context, and returns the object the `.hbs`
reads:

```js
// organisms/case-summary/case-summary.mjs
import { caseMeta } from "../../../lib/cms.mjs";

export default ({ project: p }, { site, db, page }) => {
  const m = caseMeta(p, db);
  return {
    roles: m.positions.map((pos) => [{ label: "Role", value: pos.jobTitle }]),
    topics: m.topics.map((t) => ({ name: t.name, icon: t.icons?.default?.src })),
  };
};
```

Without one, the `.hbs` reads the props directly.

### Templates are glue, in template literals

In `templates/`, a `.mjs` file is not a view model. It is JavaScript that
decides what a page contains, written with the `html` tagged template from
[`src/lib/html.mjs`](../lib/html.mjs):

- `templates/layout/layout.mjs` writes the `<html>` and `<head>` for every
  page (SEO, JSON-LD, theme boot, fonts, scripts).
- `templates/case-study/case-study.mjs` is a collection template. It exports
  `collection`, `include` and `path`, works out the chapters and the SEO
  head, and places organisms with `ui(name, props)`:

```js
export default function render(p, { site, db, ui }) {
  return {
    title: `${p.title} case study | ${site.title}`,
    body: html`
      <site-header></site-header>
      <main id="main">
        ${ui("organisms/case-hero", { project: p })}
        ${chapters.map((c) => ui("organisms/case-chapter", { chapter: c, personas }))}
      </main>`,
  };
}
```

The split is deliberate: **markup in `.hbs`, data shaping in view models,
page logic in template literals.** `ui()` returns the same trusted `Markup`
that `html` makes, so the two styles nest without double escaping.

### Styles and scripts

- The build bundles every `.css` here into `/assets/css/main.css`: `tokens/`,
  then `base/`, then atoms, molecules, organisms and templates, each level's
  components in name order. A component's styles use tokens, not hex values.
- `.js` files are browser ES modules, copied to `/assets/ui/<level>/<name>/`.
  Each exports an `init…(scope)` function, hooks onto `data-*` attributes and
  imports what it needs with relative paths. `templates/layout/site.js` runs
  on every page; a page adds its own module in its front matter
  (`scripts: /assets/ui/templates/home/home.js`) or collection template.

## The rules the build enforces

- A component includes only its own level or lower (an organism can include a
  case card, an atom can't include a molecule), and names each one in `uses`.
- Props match the contract: unknown names, missing required props and values
  outside `enum` fail. Tag attributes arrive as strings and are converted to
  the declared type.
- Component names are unique across levels, and tag names have a hyphen.

Each failure names the file and the reason, for example:

```
Build failed: src/ui/atoms/badge (atoms) includes molecules/fact-list (molecules): a component can only include its own level or lower
```

## Adding a component

1. Pick the lowest level that fits, and make `src/ui/<level>/<name>/`.
2. Write `<name>.json` with at least `level` and `description`.
3. Add the markup, styles and behaviour it needs, with a view model if the
   markup would otherwise compute anything.
4. Use it: `{{> level/name}}` from another component, `ui("level/name", props)`
   from a template, or a tag if the contract says `"tag": true`.
5. `npm run build`, then check the page and the design system page.
