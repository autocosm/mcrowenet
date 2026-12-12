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
//   const engine = createEngine({ load, call });
//   engine.render(source, data, file)   -> string
//
// `load(name)` returns a component's parsed template; `call(name, props, block)`
// renders a component (the registry in tools/lib/ui.mjs validates its props
// and runs its view model). The engine itself knows nothing about files.

import { escape, raw, Markup } from "../../src/lib/html.mjs";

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
    if (sigil === "!") continue;
    if (sigil === "#" || sigil === "#>") {
      const [name, ...rest] = body.split(/\s+/);
      const node =
        sigil === "#>"
          ? { type: "partial", name, args: rest.join(" "), kids: [] }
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
    } else {
      top.kids.push({ type: triple ? "raw" : "var", path: body });
    }
  }
  if (stack.length > 1) throw new Error(`${file}: {{#${stack.at(-1).type === "partial" ? stack.at(-1).name : stack.at(-1).type}}} is never closed`);
  root.kids.push(src.slice(last));
  return root.kids;
}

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
  function run(nodes, scopes, file) {
    let s = "";
    for (const n of nodes) {
      if (typeof n === "string") {
        s += n;
      } else if (n.type === "var") {
        const v = lookup(n.path, scopes, file, true);
        s += v == null || v === false ? "" : v instanceof Markup ? v.value : escape(v);
      } else if (n.type === "raw") {
        const v = lookup(n.path, scopes, file, true);
        if (v == null || v === false) continue;
        if (!(v instanceof Markup)) throw new Error(`${file}: {{{ ${n.path} }}} isn't trusted HTML. Wrap it with raw() in the view model, or type the prop "html" in the contract.`);
        s += v.value;
      } else if (n.type === "if" || n.type === "unless") {
        const ok = truthy(lookup(n.arg, scopes, file, false)) === (n.type === "if");
        s += run(ok ? n.main || n.kids : n.alt ? n.kids : [], scopes, file);
      } else if (n.type === "each") {
        const list = lookup(n.arg, scopes, file, false) || [];
        if (!list.length && n.alt) s += run(n.kids, scopes, file);
        list.forEach((item, i) => {
          const meta = { "@index": i, "@first": i === 0, "@last": i === list.length - 1 };
          s += run(n.main || n.kids, [item, meta, ...scopes], file);
        });
      } else if (n.type === "partial") {
        const block = n.kids.length ? raw(run(n.kids, scopes, file)) : raw("");
        s += call(n.name, args(n.args, scopes, file), block, file);
      }
    }
    return s;
  }
  return { render: (tree, data, file, extra = []) => run(tree, [data, ...extra], file) };
}
