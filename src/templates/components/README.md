# Components

Each file here is a tag you can use in any page, template or Markdown file.
The build replaces the tag with the component's HTML, so nothing renders in
the browser.

```html
<site-header></site-header>
<resume-link class="button is-secondary"></resume-link>
```

A component is a module whose default export takes the tag's attributes and
the build context, and returns HTML:

```js
import { html } from "../lib/html.mjs";

// <hello-there name="Ada"></hello-there>
export default ({ name }, { site, db, page }) => html`<p>Hello, ${name}.</p>`;
```

- `site`: `content/site.json`
- `db`: every collection in `content/` (`db.projects`, `db.workSamples`…)
- `page`: the page being built (`page.path`, `page.title`…)
- Attributes arrive as strings; the text between the tags, if any, is `children`.

The file name is the tag name, so it needs a hyphen (like a custom element).
