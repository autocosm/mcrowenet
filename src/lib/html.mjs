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
//
// Indentation: a multi-line value that starts its own line takes that line's
// indent, so nested markup lines up in the built HTML:
//
//   html`<main>
//     ${ui("organisms/case-hero", props)}       every line of the hero is
//   </main>`                                     indented by 2 under <main>
//
// The value is dedented first (its own common indent and blank first/last
// lines removed), then indented to the column. A list in that position puts
// each multi-line item on its own line. Lines inside <pre>, <textarea>,
// <script> and <style> are never touched, so whitespace that renders stays as
// written. Values in the middle of a line are inserted as they are.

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

// ---------------------------------------------------------------- whitespace

const VERBATIM = /<(\/?)(pre|textarea|script|style)\b[^>]*>/gi;

/** The lines of `text`, each flagged when it begins inside <pre>, <textarea>, <script> or <style>. */
function linesOf(text) {
  const out = [];
  let depth = 0;
  for (const line of text.split("\n")) {
    out.push({ line, verbatim: depth > 0 });
    for (const m of line.matchAll(VERBATIM)) depth = Math.max(0, depth + (m[1] ? -1 : 1));
  }
  return out;
}

const indentOf = (line) => line.match(/^[ \t]*/)[0].length;

/**
 * Drop blank first and last lines, and the common indent of the rest (or
 * `by` columns, where a template knows its own indent: lines with less keep
 * what they have).
 */
export function dedent(text, by) {
  const lines = linesOf(String(text));
  while (lines.length && !lines[0].verbatim && !lines[0].line.trim()) lines.shift();
  while (lines.length && !lines.at(-1).verbatim && !lines.at(-1).line.trim()) lines.pop();
  const sized = lines.filter((l) => !l.verbatim && l.line.trim());
  const min = by ?? (sized.length ? Math.min(...sized.map((l) => indentOf(l.line))) : 0);
  return lines.map((l) => (l.verbatim || !min ? l.line : l.line.slice(Math.min(min, indentOf(l.line))))).join("\n");
}

/** Indent every line after the first by `pad`; the first line sits after text already indented. */
export function indent(text, pad) {
  text = String(text);
  if (!pad || !text.includes("\n")) return text;
  return linesOf(text)
    .map((l, i) => (i === 0 || l.verbatim || !l.line ? l.line : pad + l.line))
    .join("\n");
}

/** Place a multi-line value at a column: dedent it, then indent it to `pad`. */
export const atColumn = (text, pad) => indent(dedent(text), pad);

function out(value) {
  if (value == null || value === false) return "";
  if (value instanceof Markup) return value.value;
  if (Array.isArray(value)) return value.map(out).join("");
  return escape(value);
}

export function html(strings, ...values) {
  let s = strings[0];
  for (let i = 0; i < values.length; i++) {
    const column = s.match(/(?:^|\n)([ \t]*)$/);
    const v = values[i];
    let text;
    if (column && Array.isArray(v) && v.length > 1 && v.map(out).every((t) => t.trim().includes("\n"))) {
      text = v.map((item) => dedent(out(item))).join("\n");
    } else {
      text = out(v);
    }
    s += (column && text.includes("\n") ? atColumn(text, column[1]) : text) + strings[i + 1];
  }
  return new Markup(s);
}
