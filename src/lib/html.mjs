// A tiny HTML templating helper: tagged template literals with escaping.
// Runs at build time (tools/build.mjs), never in the browser. The .hbs
// templates in src/ui/ use the same escaping and the same Markup type
// (tools/lib/hbs.mjs), so the two template styles mix safely.
//
//   html`<h1>${title}</h1>`                values are escaped
//   html`<div>${raw(item.body)}</div>`     trusted HTML (rendered Markdown) is not
//   html`<ul>${items.map((i) => html`<li>${i}</li>`)}</ul>`   arrays are joined
//
// null, undefined and false render as nothing, so `${cond && html`...`}` works.
// The result is a Markup object; String(result) gives the HTML.

export class Markup {
  constructor(value) {
    this.value = value;
  }
  toString() {
    return this.value;
  }
}

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export const escape = (value) => String(value).replace(/[&<>"']/g, (c) => ESCAPES[c]);

/** Mark a string as trusted HTML (rendered Markdown, SVG icons). */
export const raw = (value) => new Markup(value == null ? "" : String(value));

function out(value) {
  if (value == null || value === false) return "";
  if (value instanceof Markup) return value.value;
  if (Array.isArray(value)) return value.map(out).join("");
  return escape(value);
}

export function html(strings, ...values) {
  let s = strings[0];
  for (let i = 0; i < values.length; i++) s += out(values[i]) + strings[i + 1];
  return new Markup(s);
}
