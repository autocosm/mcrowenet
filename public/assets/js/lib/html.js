// A tiny HTML templating helper: tagged template literals with escaping.
//
//   html`<h1>${title}</h1>`        values are escaped
//   html`<div>${raw(item.body)}</div>`  trusted HTML (CMS rich text) is not
//   html`<ul>${items.map((i) => html`<li>${i}</li>`)}</ul>`  arrays are joined
//
// null, undefined and false render as nothing, so `${cond && html`...`}` works.
// The result is a Markup object; use String(result) or render(el, result).

class Markup {
  constructor(value) {
    this.value = value;
  }
  toString() {
    return this.value;
  }
}

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export const escape = (value) => String(value).replace(/[&<>"']/g, (c) => ESCAPES[c]);

/** Mark a string as trusted HTML (our own CMS rich text, SVG icons). */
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

// Markup, or an array of it. String(array) would join with commas, and a
// stray "," text node becomes a grid item in grid containers.
const toHTML = (markup) => (Array.isArray(markup) ? markup.join("") : String(markup));

/** Replace an element's contents. Takes markup or an array of markup. */
export function render(el, markup) {
  el.innerHTML = toHTML(markup);
  return el;
}

/** Replace an element (a placeholder) with markup; returns the new elements. */
export function swap(el, markup) {
  const t = document.createElement("template");
  t.innerHTML = toHTML(markup);
  const nodes = [...t.content.children];
  el.replaceWith(t.content);
  return nodes;
}
