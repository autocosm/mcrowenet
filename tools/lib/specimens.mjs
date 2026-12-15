// Component specimens, generated from the contracts in src/ui/.
//
// The build registers <ui-specimens></ui-specimens> (used on the design system
// page). It lists every component by level with its description, props, `uses`
// and accessibility note, and renders each contract's `examples`:
//
//   "examples": ["<span class=\"badge is-draft\">Draft</span>"]   markup, shown as written
//   "examples": [{ "rows": [...] }]                               props, rendered by the component
//
// So a contract that changes changes its specimen, and an example that no
// longer fits the contract (a renamed prop, a value outside `enum`) fails the
// build like any other wrong use.

import { html, raw } from "../../src/lib/html.mjs";
import { LEVELS } from "./ui.mjs";

const label = { atoms: "Atoms", molecules: "Molecules", organisms: "Organisms", templates: "Templates" };

function propRows(props = {}) {
  return Object.entries(props).map(
    ([name, s]) => html`<tr><td><code class="ds-code">${name}</code>${s.required ? html` <span class="ds-sub">required</span>` : ""}</td><td>${s.type || "any"}</td><td>${s.default !== undefined ? html`<code class="ds-code">${JSON.stringify(s.default)}</code>` : ""}${s.enum ? html`<span class="ds-sub">${s.enum.join(" · ")}</span>` : ""}</td><td>${s.note || ""}</td></tr>`,
  );
}

function example(ui, c, ex, ctx, i) {
  const where = `src/ui/${c.name}/${c.short}.json examples[${i}]`;
  if (typeof ex === "string") return { out: raw(ex), code: ex };
  if (!c.tree) throw new Error(`${where}: props examples need a .hbs template; write the example as markup instead`);
  try {
    return { out: ui.render(c.name, ex, ctx), code: `ui("${c.name}", ${JSON.stringify(ex, null, 2)})` };
  } catch (err) {
    throw new Error(`${where}: ${err.message}`);
  }
}

/** The <ui-specimens> section body. */
export function specimens(ui, ctx) {
  const all = [...ui.components.values()];
  return html`<p class="ds-lede">Generated from each component's contract (<code class="ds-code">src/ui/&lt;level&gt;/&lt;name&gt;/&lt;name&gt;.json</code>) when the site builds, so it can't drift from the code. Examples render with the real component.</p>
${LEVELS.map((level) => {
  const list = all.filter((c) => c.level === level).sort((a, b) => a.short.localeCompare(b.short));
  return html`<h3 class="ds-h3" id="contracts-${level}">${label[level]} <span class="ds-sub">${list.length}</span></h3>
${list.map((c) => {
  const k = c.contract;
  const examples = (k.examples || []).map((ex, i) => example(ui, c, ex, ctx, i));
  return html`<details class="ds-contract" id="contract-${c.short}">
  <summary><code class="ds-code">${c.name}</code>${k.tag ? html` <span class="tag">&lt;${c.short}&gt;</span>` : ""}<span class="ds-contract_desc">${k.description}</span></summary>
  ${Object.keys(k.props || {}).length ? html`<table class="ds-table"><thead><tr><th>Prop</th><th>Type</th><th>Default / values</th><th>Note</th></tr></thead><tbody>${propRows(k.props)}</tbody></table>` : ""}
  ${k.classes ? html`<table class="ds-table"><thead><tr><th>Class</th><th>Variant</th></tr></thead><tbody>${Object.entries(k.classes).map(([cl, v]) => html`<tr><td><code class="ds-code">.${cl}</code></td><td>${v}</td></tr>`)}</tbody></table>` : ""}
  ${k.uses?.length ? html`<p class="ds-sub">Uses ${k.uses.map((u, i) => html`${i ? ", " : ""}<a href="#contract-${u.split("/")[1]}">${u}</a>`)}</p>` : ""}
  ${k.a11y ? html`<div class="ds-note"><b>Accessibility</b> ${k.a11y}</div>` : ""}
  ${examples.map((e) => html`<div class="ds-spec"><div class="ds-stage is-center">${e.out}</div><pre class="ds-contract_code"><code>${e.code}</code></pre></div>`)}
</details>`;
})}`;
})}`;
}
