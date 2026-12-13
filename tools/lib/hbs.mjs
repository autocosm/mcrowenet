// A handlebars-style template engine with no dependencies. Runs at build time.
//
//   {{ title }}            value, escaped; dot paths work ({{ site.phone }})
//   {{{ body }}}           trusted HTML, not escaped. The value must be Markup
//                          (raw() or html`` from src/lib/html.mjs), or the
//                          build fails: plain strings can't slip through.
//   {{#if x}}…{{else}}…{{/if}}       {{#unless x}}…{{/unless}}
//   {{#each items}}…{{/each}}        inside: {{ this }}, {{ @index }}, {{ @first }},
//                                    {{ @last }}, and the item's own fields
//   {{> atoms/icon name="sun"}}      include another component, with arguments:
//                                    key="text"  key=path  key=12  key=true
//   {{#> molecules/case-switch id="menu"}}…{{/molecules/case-switch}}
//                                    the same, passing a block that the component
//                                    prints with {{{ @children }}}
//   {{ wide ? " is-wide" }}         a ternary: "text" or 'text' or a name, picked by
//   {{ ordered ? "ol" : "ul" }}     the test (truthy the way {{#if}} is); a missing
//                                    else prints nothing. Quoted text prints as
//                                    written (it's template source); a name is
//                                    escaped as usual. One level, no operators.
//   {{! a comment }}
//
// Logic-less on purpose: no helpers, no expressions, no parent paths (../).
// When a template needs more, the component's view model (a .mjs file next to
// the .hbs) shapes the data first. Empty arrays are false in if/unless.
//
// A {{ name }} with no value anywhere in scope stops the build (it's almost
// always a typo). In if, unless, each and partial arguments a missing value is
// just false, so optional props work.
//
// Whitespace: indent templates the way they read, and the output lines up.
//
//   - A line that holds only a block tag ({{#if}}, {{else}}, {{/each}},
//     {{#> …}}, {{/…}}) or a comment disappears from the output, newline and
//     all. A block whose tags all stand on their own lines puts its content
//     at the block tag's indent, whatever extra indent it has in the source:
//
//       <ul>                          <ul>
//         {{#each items}}               <li>One</li>
//           <li>{{ name }}</li>   →     <li>Two</li>
//         {{/each}}                   </ul>
//       </ul>
//
//     An empty block leaves no blank line behind.
//   - An include ({{> …}}) or {{{ value }}} that starts its own line indents
//     every line of what it prints to that column; a block include does the
//     same, and its block arrives at {{{ @children }}} dedented, ready to be
//     placed there.
//   - Tags in the middle of a line are left exactly as written.
//
// Lines inside <pre>, <textarea>, <script> and <style> are never re-indented.
//
//   const engine = createEngine({ load, call });
//   engine.render(source, data, file)   -> string
//
// `load(name)` returns a component's parsed template; `call(name, props, block)`
// renders a component (the registry in tools/lib/ui.mjs validates its props
// and runs its view model). The engine itself knows nothing about files.

import { escape, raw, Markup, dedent, indent } from "../../src/lib/html.mjs";

const TOKEN = /\{\{(\{)?\s*(#>|[#/>!]|else\b)?\s*([\s\S]*?)\s*\}?\}\}/g;

/** Parse a template into a tree of strings and nodes. */
export function parse(src, file) {
  const root = { kids: [] };
  const stack = [root];
  let last = 0;
  for (const m of src.matchAll(TOKEN)) {
    const top = stack.at(-1);
    if (m.index > last) top.kids.push(src.slice(last, m.index));
    last = m.index + m[0].length;
    const [, triple, sigil, body] = m;
    if (sigil === "!") {
      top.kids.push({ type: "comment" });
      continue;
    }
    if (sigil === "#" || sigil === "#>") {
      const [name, ...rest] = body.split(/\s+/);
      const node =
        sigil === "#>"
          ? { type: "partial", name, args: rest.join(" "), kids: [], block: true }
          : { type: name, arg: rest.join(" "), kids: [], alt: null };
      if (sigil === "#" && !["if", "unless", "each"].includes(name)) throw new Error(`${file}: unknown block {{#${name}}}`);
      top.kids.push(node);
      stack.push(node);
    } else if (sigil === "/") {
      const node = stack.pop();
      const open = node?.type === "partial" ? node.name : node?.type;
      if (!node || node === root || open !== body) throw new Error(`${file}: {{/${body}}} doesn't close ${open ? `{{#${open}}}` : "anything"}`);
    } else if (sigil === "else") {
      if (top === root) throw new Error(`${file}: {{else}} outside a block`);
      top.main = top.kids;
      top.alt = top.kids = [];
    } else if (sigil === ">") {
      const [name, ...rest] = body.split(/\s+/);
      top.kids.push({ type: "partial", name, args: rest.join(" "), kids: [] });
    } else if (/[?:]/.test(body.replace(QUOTED, ""))) {
      top.kids.push({ type: "pick", raw: !!triple, ...ternary(body, file) });
    } else {
      top.kids.push({ type: triple ? "raw" : "var", path: body });
    }
  }
  if (stack.length > 1) throw new Error(`${file}: {{#${stack.at(-1).type === "partial" ? stack.at(-1).name : stack.at(-1).type}}} is never closed`);
  root.kids.push(src.slice(last));
  standalone(root.kids, true);
  return root.kids;
}

// ---------------------------------------------------------------- ternary values

const QUOTED = /"[^"]*"|'[^']*'/g;
const OPERAND = String.raw`"[^"]*"|'[^']*'|[\w@.-]+`;
const TERNARY = new RegExp(String.raw`^([\w@.-]+)\s*\?\s*(${OPERAND})(?:\s*:\s*(${OPERAND}))?$`);

/**
 * {{ test ? yes : no }} and {{ test ? yes }}. The test is a name (truthy the
 * way {{#if}} is); each branch is a "string", a 'string' or a name. One level
 * only: no nesting, no operators.
 */
function ternary(body, file) {
  const m = body.match(TERNARY);
  if (!m) {
    throw new Error(
      `${file}: {{ ${body} }} isn't a ternary this engine reads. Write {{ name ? "a" : "b" }} or {{ name ? "a" }}: ` +
        `the test is one name, each branch a quoted string or a name, with no nesting. For more, shape the value in the view model.`
    );
  }
  const operand = (o) => (o == null ? null : /^["']/.test(o) ? { text: o.slice(1, -1) } : { path: o });
  return { test: m[1], yes: operand(m[2]), no: operand(m[3]) };
}

// ---------------------------------------------------------------- standalone lines

const BLOCKS = new Set(["if", "unless", "each"]);
const isBlock = (n) => BLOCKS.has(n.type) || (n.type === "partial" && n.block);
const bodyOf = (n) => (n.alt ? [n.main, n.kids] : [n.kids]);
const startsLine = (t) => typeof t === "string" && /^[ \t]*\r?\n/.test(t);
const endsLine = (t) => typeof t === "string" && /\n[ \t]*$/.test(t);

/**
 * Mark nodes that stand alone on their line, and take that line's indent and
 * newline out of the surrounding text, so the renderer can put the output at
 * the right column, or drop the line when it renders nothing (see the
 * header). Two modes:
 *
 *   "block"  a block whose opening, {{else}} and closing tags each sit on a
 *            line of their own: its content is dedented to the block's indent
 *   "line"   anything else that fills a line by itself: {{#if x}}<b>…</b>{{/if}},
 *            {{> include}}, {{{ value }}}, {{! comment }}
 *
 * Decisions are made on the original text first, then applied, so
 * neighbouring tags don't affect each other.
 */
function standalone(kids, isRoot) {
  const lastIndex = kids.length - 1;
  const before = (i) => {
    const prev = kids[i - 1];
    if (i === 0) return isRoot ? "" : null;
    if (typeof prev !== "string") return null;
    const m = prev.match(/(?:^|\n)([ \t]*)$/);
    if (!m) return null;
    if (!prev.includes("\n") && !(isRoot && i === 1)) return null;
    return m[1];
  };
  const after = (i) => {
    const next = kids[i + 1];
    if (i === lastIndex) return isRoot;
    if (typeof next !== "string") return false;
    if (/^[ \t]*\r?\n/.test(next)) return true;
    return isRoot && i + 1 === lastIndex && /^[ \t]*$/.test(next);
  };

  const plan = [];
  kids.forEach((n, i) => {
    if (typeof n === "string") return;
    const pad = before(i);
    if (pad === null) return;
    if (!after(i)) {
      // Starts a line but shares it: keep the text, re-indent what it prints.
      if (n.type === "partial" || n.type === "raw") n.indent = pad;
      return;
    }
    const multiline = isBlock(n) && bodyOf(n).every((b) => startsLine(b[0]) && endsLine(b.at(-1)));
    // How far the block's own source lines are indented: that's what comes
    // off its output, so text a value inserts (rendered Markdown) keeps its shape.
    if (multiline) [n.shiftMain, n.shiftAlt] = bodyOf(n).map(sourceIndent);
    plan.push({ i, pad, mode: multiline ? "block" : "line" });
  });

  // Inner lines next, now that this level has read its blocks' edges.
  for (const n of kids) if (typeof n !== "string" && isBlock(n)) for (const body of bodyOf(n)) standalone(body, false);

  for (const { i, pad, mode } of plan) {
    const n = kids[i];
    n.indent = pad;
    n.mode = mode;
    if (typeof kids[i - 1] === "string") kids[i - 1] = kids[i - 1].replace(/[ \t]*$/, "");
    if (typeof kids[i + 1] === "string") kids[i + 1] = kids[i + 1].replace(/^[ \t]*\r?\n/, "");
  }
}

/** The smallest indent among a block body's own source lines (after the opening tag's line). */
function sourceIndent(body) {
  const text = body.map((k) => (typeof k === "string" ? k : "\u0000")).join("");
  const sizes = text
    .split("\n")
    .slice(1)
    .filter((line) => line.trim())
    .map((line) => line.match(/^[ \t]*/)[0].length);
  return sizes.length ? Math.min(...sizes) : 0;
}

/** A standalone node's output on its own line(s) at `pad`, or nothing when it renders nothing. */
const place = (text, pad) => (text.trim() ? `${pad}${indent(text, pad)}\n` : "");

/** Every component a template includes, for the registry's level checks. */
export function partialsIn(tree) {
  const names = new Set();
  const visit = (nodes) => {
    for (const n of nodes || []) {
      if (typeof n === "string") continue;
      if (n.type === "partial") names.add(n.name);
      visit(n.main);
      visit(n.kids);
    }
  };
  visit(tree);
  return [...names];
}

function lookup(path, scopes, file, strict) {
  if (path === "this" || path === ".") return scopes[0];
  const [head, ...rest] = path.split(".");
  const scope = scopes.find((s) => s && typeof s === "object" && head in s);
  if (!scope) {
    if (strict) throw new Error(`${file}: {{ ${path} }} has no value`);
    return undefined;
  }
  return rest.reduce((o, k) => (o == null ? undefined : o[k]), scope[head]);
}

function args(src, scopes, file) {
  const out = {};
  for (const m of src.matchAll(/([\w-]+)=(?:"([^"]*)"|(\S+))/g)) {
    const v = m[3];
    out[m[1]] =
      m[2] ??
      (v === "true" ? true : v === "false" ? false : /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : lookup(v, scopes, file, false));
  }
  return out;
}

const truthy = (v) => (Array.isArray(v) ? v.length > 0 : v instanceof Markup ? v.value !== "" : Boolean(v));

export function createEngine({ call }) {
  function node(n, scopes, file) {
    const block = n.mode === "block";
    if (n.type === "comment") return "";
    if (n.type === "var") {
      const v = lookup(n.path, scopes, file, true);
      return v == null || v === false ? "" : v instanceof Markup ? v.value : escape(v);
    }
    if (n.type === "raw") {
      const v = lookup(n.path, scopes, file, true);
      if (v == null || v === false) return "";
      if (!(v instanceof Markup)) throw new Error(`${file}: {{{ ${n.path} }}} isn't trusted HTML. Wrap it with raw() in the view model, or type the prop "html" in the contract.`);
      return v.value;
    }
    if (n.type === "pick") {
      const pick = truthy(lookup(n.test, scopes, file, false)) ? n.yes : n.no;
      if (!pick) return "";
      // A quoted string is part of the template's source, like the markup
      // around it, so it prints as written. A name follows the usual rules:
      // escaped in {{ }}, Markup only in {{{ }}}.
      if ("text" in pick) return pick.text;
      return node({ type: n.raw ? "raw" : "var", path: pick.path }, scopes, file);
    }
    if (n.type === "if" || n.type === "unless") {
      const ok = truthy(lookup(n.arg, scopes, file, false)) === (n.type === "if");
      const out = run(ok ? n.main || n.kids : n.alt ? n.kids : [], scopes, file);
      return block ? dedent(out, ok ? n.shiftMain : n.shiftAlt) : out;
    }
    if (n.type === "each") {
      const list = lookup(n.arg, scopes, file, false) || [];
      const parts = [];
      if (!list.length && n.alt) parts.push(dedent(run(n.kids, scopes, file), n.shiftAlt));
      list.forEach((item, i) => {
        const meta = { "@index": i, "@first": i === 0, "@last": i === list.length - 1 };
        const out = run(n.main || n.kids, [item, meta, ...scopes], file);
        parts.push(block ? dedent(out, n.shiftMain) : out);
      });
      return block ? parts.filter((p) => p.trim()).join("\n") : parts.join("");
    }
    // partial
    const inner = n.kids.length ? run(n.kids, scopes, file) : "";
    return call(n.name, args(n.args, scopes, file), raw(block ? dedent(inner, n.shiftMain) : inner), file);
  }

  function run(nodes, scopes, file) {
    let s = "";
    for (const n of nodes) {
      if (typeof n === "string") s += n;
      else if (n.mode) s += place(node(n, scopes, file), n.indent);
      else s += n.indent ? indent(node(n, scopes, file), n.indent) : node(n, scopes, file);
    }
    return s;
  }
  return { render: (tree, data, file, extra = []) => run(tree, [data, ...extra], file) };
}
