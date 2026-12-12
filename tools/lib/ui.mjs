// The component registry: everything in src/ui/, organised by Atomic Design.
//
//   src/ui/
//     tokens/*.css                 design tokens (first in the stylesheet)
//     base/*.css                   reset, element defaults, layout utilities, in file-name order
//     atoms/<name>/                one element: button, badge, icon…
//     molecules/<name>/            a few atoms doing one job: persona card, theme switch…
//     organisms/<name>/            a section of a page: site header, case card, case hero…
//     templates/<name>/            page skeletons and their glue: layout, case study…
//
// A component folder holds any of:
//
//   <name>.json   the contract (required): level, description, props, uses, tag, examples
//   <name>.hbs    markup, in the handlebars-style syntax of tools/lib/hbs.mjs
//   <name>.mjs    a view model, `export default (props, ctx) => data`, that shapes data
//                 for the .hbs. (In templates/, .mjs files are build glue instead:
//                 the layout and collection templates, written with html``.)
//   <name>.css    styles, bundled into /assets/css/main.css in level order
//   *.js          browser behaviour, copied to /assets/ui/<level>/<name>/
//
// The rules the registry enforces, so a mistake stops the build with a reason:
//
//   - the contract's level matches the folder, and every component name is unique
//   - a component includes only components of its own level or lower
//     (an atom never includes a molecule), and lists them in `uses`
//   - props are checked against the contract: unknown names, missing required
//     props and values outside `enum` fail; `default` fills the rest;
//     tag attributes (always strings) are converted to the declared type
//   - a prop typed "html" arrives as trusted Markup; every other value is escaped
//
// A contract with `"tag": true` makes the component a tag that pages,
// templates and Markdown can use (<site-header></site-header>); the text
// between the tags is its {{{ @children }}}.

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { parse, partialsIn, createEngine } from "./hbs.mjs";
import { raw, Markup } from "../../src/lib/html.mjs";

export const LEVELS = ["atoms", "molecules", "organisms", "templates"];
const TYPES = new Set(["string", "number", "boolean", "html", "object", "array", "any"]);

const listDir = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }).filter((e) => !e.name.startsWith(".")) : []);
const importFresh = (file) => import(`${pathToFileURL(file).href}?t=${fs.statSync(file).mtimeMs}`);

function coerce(value, spec, where) {
  if (value === undefined || value === null) return value;
  const t = spec.type || "any";
  if (typeof value === "string" && t === "boolean") return value === "" || value === "true" ? true : value === "false" ? false : value;
  if (typeof value === "string" && t === "number" && value.trim() !== "" && !Number.isNaN(Number(value))) return Number(value);
  if (t === "html") return value instanceof Markup ? value : raw(String(value));
  const ok =
    t === "any" ||
    (t === "string" && (typeof value === "string" || typeof value === "number")) ||
    (t === "number" && typeof value === "number") ||
    (t === "boolean" && typeof value === "boolean") ||
    (t === "array" && Array.isArray(value)) ||
    (t === "object" && typeof value === "object" && !Array.isArray(value));
  if (!ok) throw new Error(`${where} should be ${t}, got ${Array.isArray(value) ? "array" : typeof value}`);
  return value;
}

export async function loadUi(dir) {
  const components = new Map();

  for (const level of LEVELS) {
    for (const entry of listDir(path.join(dir, level)).filter((e) => e.isDirectory())) {
      const name = `${level}/${entry.name}`;
      const folder = path.join(dir, level, entry.name);
      const file = (ext) => path.join(folder, `${entry.name}.${ext}`);
      if (!fs.existsSync(file("json"))) throw new Error(`src/ui/${name}/ needs a contract, ${entry.name}.json`);
      let contract;
      try {
        contract = JSON.parse(fs.readFileSync(file("json"), "utf8"));
      } catch (err) {
        throw new Error(`src/ui/${name}/${entry.name}.json: ${err.message}`);
      }
      if (contract.level !== level.replace(/s$/, "")) throw new Error(`src/ui/${name}: contract level is "${contract.level}", but the folder is in ${level}/`);
      if (!contract.description) throw new Error(`src/ui/${name}: the contract needs a description`);
      for (const [prop, spec] of Object.entries(contract.props || {})) {
        if (!TYPES.has(spec.type || "any")) throw new Error(`src/ui/${name}: prop "${prop}" has unknown type "${spec.type}"`);
      }
      const short = entry.name;
      for (const other of components.values()) {
        if (other.short === short) throw new Error(`src/ui/${name} and src/ui/${other.name} share the name "${short}"`);
      }
      const hbs = fs.existsSync(file("hbs")) ? fs.readFileSync(file("hbs"), "utf8") : null;
      const model = level !== "templates" && fs.existsSync(file("mjs")) ? (await importFresh(file("mjs"))).default : null;
      components.set(name, {
        name,
        short,
        level,
        folder,
        contract,
        tree: hbs == null ? null : parse(hbs, `src/ui/${name}/${short}.hbs`),
        model,
        css: listDir(folder).filter((e) => e.isFile() && e.name.endsWith(".css")).map((e) => path.join(folder, e.name)).sort(),
        js: listDir(folder).filter((e) => e.isFile() && e.name.endsWith(".js")).map((e) => path.join(folder, e.name)).sort(),
      });
    }
  }

  // Composition: same level or lower, and declared in `uses`.
  for (const c of components.values()) {
    const used = c.tree ? partialsIn(c.tree) : [];
    const declared = c.contract.uses || [];
    for (const u of used) {
      const target = components.get(u);
      if (!target) throw new Error(`src/ui/${c.name}/${c.short}.hbs includes {{> ${u}}}, which doesn't exist`);
      if (LEVELS.indexOf(target.level) > LEVELS.indexOf(c.level)) {
        throw new Error(`src/ui/${c.name} (${c.level}) includes ${u} (${target.level}): a component can only include its own level or lower`);
      }
      if (!declared.includes(u)) throw new Error(`src/ui/${c.name}/${c.short}.hbs includes ${u}; add it to "uses" in the contract`);
    }
    for (const d of declared) {
      if (!components.has(d)) throw new Error(`src/ui/${c.name}: "uses" names ${d}, which doesn't exist`);
      if (c.tree && !used.includes(d)) throw new Error(`src/ui/${c.name}: "uses" names ${d}, but the template never includes it`);
    }
  }

  // Props: defaults, required, enum, types.
  function propsFor(c, given, where) {
    const spec = c.contract.props || {};
    const out = {};
    for (const key of Object.keys(given)) {
      if (!(key in spec)) throw new Error(`${where}: <${c.short}> has no prop "${key}" (contract: ${Object.keys(spec).join(", ") || "none"})`);
    }
    for (const [key, s] of Object.entries(spec)) {
      let v = given[key];
      if (v === undefined) v = s.default;
      v = coerce(v, s, `${where}: <${c.short}> prop "${key}"`);
      if ((v === undefined || v === null || v === "") && s.required) throw new Error(`${where}: <${c.short}> needs "${key}"`);
      if (s.enum && v !== undefined && v !== null && !s.enum.includes(v)) throw new Error(`${where}: <${c.short}> "${key}" is "${v}"; expected one of ${s.enum.join(", ")}`);
      out[key] = v;
    }
    return out;
  }

  let ctx = {};
  const engine = createEngine({
    call: (name, given, block, where) => {
      const c = components.get(name);
      if (!c) throw new Error(`${where}: {{> ${name}}} doesn't exist`);
      return render(c, given, block, where).value;
    },
  });

  function render(c, given, block = raw(""), where = c.name) {
    if (!c.tree) throw new Error(`${where}: ${c.name} has no .hbs template to render`);
    const props = propsFor(c, given, where);
    const data = c.model ? c.model(props, ctx) : props;
    if (!data || typeof data !== "object") throw new Error(`src/ui/${c.name}/${c.short}.mjs: the view model must return an object`);
    const file = `src/ui/${c.name}/${c.short}.hbs`;
    return raw(engine.render(c.tree, data, file, [{ site: ctx.site, "@children": block }]).trim());
  }

  return {
    components,

    /** Render a component to Markup, from a template literal: ui("organisms/case-card", props). */
    render(name, given = {}, context = ctx, block) {
      const c = components.get(name);
      if (!c) throw new Error(`ui("${name}"): no such component in src/ui/`);
      const saved = ctx;
      ctx = context;
      try {
        return render(c, given, block, context.page?.source || name);
      } finally {
        ctx = saved;
      }
    },

    /** Components usable as tags: tag name -> render(attrs, ctx). */
    tags() {
      const map = new Map();
      for (const c of components.values()) {
        if (!c.contract.tag) continue;
        if (!c.short.includes("-")) throw new Error(`src/ui/${c.name}: a tag name needs a hyphen, like a custom element`);
        map.set(c.short, ({ children, ...attrs }, context) => this.render(c.name, attrs, context, raw(children || "")));
      }
      return map;
    },

    /** Stylesheets in cascade order: tokens, base, then each level, components by name. */
    cssFiles() {
      const flat = (sub) =>
        listDir(path.join(dir, sub))
          .filter((e) => e.isFile() && e.name.endsWith(".css"))
          .map((e) => path.join(dir, sub, e.name))
          .sort();
      const byLevel = LEVELS.flatMap((level) => [...components.values()].filter((c) => c.level === level).sort((a, b) => a.short.localeCompare(b.short)).flatMap((c) => c.css));
      return [...flat("tokens"), ...flat("base"), ...byLevel];
    },

    /** Browser modules, to copy into dist/assets/ui/. */
    jsFiles() {
      return [...components.values()].flatMap((c) => c.js);
    },
  };
}
