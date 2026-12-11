// HTML (Webflow rich text) -> Markdown, with no dependencies.
// Used by tools/import-webflow-cms.mjs.
//
// Plain blocks become Markdown: paragraphs, headings, lists, blockquotes,
// and inside them strong, em, code and links. Anything Markdown can't say
// without losing detail (figures with Webflow classes, embeds, tables, a
// paragraph with attributes) is kept as an HTML block, which Markdown allows.
// tools/lib/markdown.mjs renders either back to the same HTML.
//
//   htmlToMarkdown("<p>Hi <strong>there</strong></p>")   // "Hi **there**\n"

const VOID = new Set("area base br col embed hr img input link meta source track wbr".split(" "));
const RAW_TEXT = new Set(["script", "style", "textarea", "pre"]);
const INLINE = new Set(
  "a abbr b bdi bdo br cite code data del dfn em i img ins kbd label mark q s samp small span strong sub sup time u var wbr".split(" "),
);

// ---------------------------------------------------------------- parsing

// A forgiving parser: unclosed elements run to the end, stray close tags are
// ignored. Every node keeps its source offsets so blocks can be copied as written.
function parse(src) {
  const root = { type: "root", children: [], start: 0, end: src.length };
  const stack = [root];
  const top = () => stack[stack.length - 1];
  const tagRe = /<!--[\s\S]*?(?:-->|$)|<(\/?)([a-zA-Z][\w:-]*)((?:\s+[^\s"'>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*(\/?)>/g;
  let pos = 0;
  let m;

  const text = (start, end) => {
    if (end > start) top().children.push({ type: "text", value: src.slice(start, end), start, end });
  };

  while ((m = tagRe.exec(src))) {
    text(pos, m.index);
    pos = tagRe.lastIndex;
    if (m[0].startsWith("<!--")) {
      top().children.push({ type: "comment", start: m.index, end: pos });
      continue;
    }
    const name = m[2].toLowerCase();
    if (m[1]) {
      // Close tag: pop to the matching element, if it's open.
      const at = stack.map((n) => n.name).lastIndexOf(name);
      if (at > 0) {
        while (stack.length > at) stack.pop().end = pos;
      }
      continue;
    }
    const node = { type: "el", name, attrs: m[3].trim(), openEnd: pos, start: m.index, end: src.length, children: [] };
    top().children.push(node);
    if (VOID.has(name) || m[4]) {
      node.end = pos;
      continue;
    }
    if (RAW_TEXT.has(name)) {
      const close = src.toLowerCase().indexOf(`</${name}`, pos);
      const stop = close < 0 ? src.length : close;
      node.children.push({ type: "text", value: src.slice(pos, stop), start: pos, end: stop });
      const after = close < 0 ? src.length : src.indexOf(">", close) + 1;
      node.end = after;
      pos = after;
      tagRe.lastIndex = after;
      continue;
    }
    stack.push(node);
  }
  text(pos, src.length);
  return root;
}

const attrsOf = (s) => {
  const out = {};
  for (const m of s.matchAll(/([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) {
    out[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? "";
  }
  return out;
};

const textContent = (n) => (n.type === "text" ? n.value : (n.children || []).map(textContent).join(""));
const isWs = (n) => n.type === "text" && /^\s*$/.test(n.value);

// ---------------------------------------------------------------- inline

const decode = (s) =>
  s
    .replace(/&quot;|&#34;|&#x22;/gi, '"')
    .replace(/&#39;|&#x27;|&apos;/gi, "'")
    // &amp; -> & unless what follows would then read as an entity.
    .replace(/&amp;(?![a-z][a-z\d]*;|#\d+;|#x[\da-f]+;)/gi, "&");

const W = /[\p{L}\p{N}]/u;
const PUNCT = /[\p{P}\p{S}]/u;

function escapeText(s) {
  return decode(s)
    .replace(/[\\`*[\]]/g, "\\$&")
    .replace(/_/g, (u, i, all) => (W.test(all[i - 1] || "") && W.test(all[i + 1] || "") ? "_" : "\\_"))
    .replace(/~~/g, "\\~\\~");
}

// Can **text** open/close here, by CommonMark's flanking rules?
function hugs(core, before, after) {
  if (!core || /^\s|\s$/.test(core)) return false;
  if (PUNCT.test(core[0]) && before && W.test(before)) return false;
  if (PUNCT.test(core.at(-1)) && after && W.test(after)) return false;
  return true;
}

/** Markdown for a list of inline nodes, or null if one isn't inline. */
function inline(nodes, src) {
  const parts = [];
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    const before = i > 0 ? textContent(nodes[i - 1]).slice(-1) : "";
    const after = i < nodes.length - 1 ? textContent(nodes[i + 1]).slice(0, 1) : "";
    const md = inlineNode(n, src, before, after);
    if (md == null) return null;
    parts.push(md);
  }
  return parts.join("");
}

function inlineNode(n, src, before, after) {
  if (n.type === "text") return escapeText(n.value.replace(/\s*\n\s*/g, " "));
  if (n.type === "comment") return src.slice(n.start, n.end);
  if (!INLINE.has(n.name)) return null;

  const open = src.slice(n.start, n.openEnd);
  if (VOID.has(n.name)) return open;
  const close = `</${n.name}>`;
  const inner = inline(n.children, src);
  if (inner == null) return null;
  const tagged = () => `${open}${inner}${close}`;
  const attrs = attrsOf(n.attrs);
  const plainTag = n.attrs === "";

  // **strong** and *em*, unless the delimiters wouldn't hold.
  const wrap = (mark) => {
    const lead = inner.match(/^\s*/)[0];
    const trail = inner.match(/\s*$/)[0];
    const core = inner.slice(lead.length, inner.length - trail.length);
    if (!core) return inner;
    if (core.startsWith("*") || core.endsWith("*")) return tagged();
    if (!hugs(core, lead ? " " : before, trail ? " " : after)) return tagged();
    return `${lead}${mark}${core}${mark}${trail}`;
  };

  if (plainTag && (n.name === "strong" || n.name === "b")) return wrap("**");
  if (plainTag && (n.name === "em" || n.name === "i")) return wrap("*");
  if (plainTag && n.name === "code" && n.children.every((c) => c.type === "text")) {
    const code = decode(textContent(n)).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
    if (/^\s*$/.test(code) || /\n/.test(code)) return tagged();
    const ticks = "`".repeat(Math.max(0, ...(code.match(/`+/g) || []).map((t) => t.length)) + 1);
    const pad = code.startsWith("`") || code.endsWith("`") ? " " : "";
    return `${ticks}${pad}${code}${pad}${ticks}`;
  }
  if (n.name === "a" && Object.keys(attrs).every((k) => k === "href" || k === "title") && attrs.href != null) {
    const href = decode(attrs.href);
    if (!inner.trim() || /[\s<>()]/.test(href)) return tagged();
    const title = attrs.title != null ? ` "${decode(attrs.title).replace(/"/g, '\\"')}"` : "";
    return `[${inner}](${href}${title})`;
  }
  return tagged();
}

// A paragraph's first characters can't look like the start of another block.
const guardLineStart = (s) =>
  s
    .replace(/^(#{1,6})(?=\s|$)/, "\\$1")
    .replace(/^([>+-])(?=\s|$)/, "\\$1")
    .replace(/^(\d{1,9})([.)])(?=\s|$)/, "$1\\$2")
    .replace(/^(=+|-+)$/, "\\$1");

// ---------------------------------------------------------------- blocks

const LIST_ITEM_OK = (li) => li.type === "el" && li.name === "li" && li.attrs === "";

function list(n, src, depth = 0) {
  if (n.attrs !== "" && !(n.name === "ol" && /^start="\d+"$/.test(n.attrs))) return null;
  const items = n.children.filter((c) => !isWs(c));
  if (!items.length || !items.every(LIST_ITEM_OK)) return null;
  let num = n.name === "ol" ? Number(attrsOf(n.attrs).start || 1) : 0;

  const lines = [];
  for (const li of items) {
    const kids = li.children;
    // Inline content, optionally followed by nested lists.
    let cut = kids.length;
    while (cut > 0 && (isWs(kids[cut - 1]) || (kids[cut - 1].type === "el" && /^(ul|ol)$/.test(kids[cut - 1].name)))) cut--;
    const text = inline(kids.slice(0, cut), src);
    if (text == null) return null;
    const marker = n.name === "ol" ? `${num++}. ` : "- ";
    const pad = " ".repeat(marker.length);
    lines.push(`${marker}${guardLineStart(text.trim())}`);
    for (const sub of kids.slice(cut).filter((c) => !isWs(c))) {
      const md = list(sub, src, depth + 1);
      if (md == null) return null;
      lines.push(...md.split("\n").map((l) => pad + l));
    }
  }
  return lines.join("\n");
}

function block(n, src) {
  if (n.type !== "el") return null;
  const kids = n.children;

  if (n.name === "p" && n.attrs === "") {
    const text = inline(kids, src);
    if (text == null || !text.trim()) return null;
    return guardLineStart(text.trim());
  }

  const h = n.name.match(/^h([1-6])$/);
  if (h && n.attrs === "") {
    const text = inline(kids, src);
    if (text == null || !text.trim()) return null;
    return `${"#".repeat(Number(h[1]))} ${text.trim()}`;
  }

  if ((n.name === "ul" || n.name === "ol")) return list(n, src);

  if (n.name === "blockquote" && n.attrs === "") {
    const content = kids.filter((c) => !isWs(c));
    let paras;
    if (content.every((c) => c.type === "el" && c.name === "p" && c.attrs === "")) {
      paras = content.map((p) => inline(p.children, src));
    } else {
      paras = [inline(kids, src)];
    }
    if (paras.some((p) => p == null || !p.trim())) return null;
    return paras.map((p) => `> ${guardLineStart(p.trim())}`).join("\n>\n");
  }

  return null;
}

// An HTML block must not contain blank lines: Markdown ends it at one.
const rawBlock = (src) => src.split("\n").filter((line) => line.trim() !== "").join("\n");

/** Convert an HTML fragment to Markdown. */
export function htmlToMarkdown(html) {
  if (typeof html !== "string" || !html.trim()) return "";
  const src = html.replace(/\r\n?/g, "\n");
  const root = parse(src);
  const out = [];
  let run = [];

  // Loose top-level text or inline elements (rare) are kept with their
  // neighbours as one HTML block, so they don't gain a <p>.
  const flush = () => {
    if (!run.length) return;
    out.push(rawBlock(src.slice(run[0].start, run.at(-1).end)));
    run = [];
  };

  for (const n of root.children) {
    if (isWs(n)) continue;
    const stray = n.type === "text" || (n.type === "el" && INLINE.has(n.name));
    if (stray) {
      run.push(n);
      continue;
    }
    if (run.length) {
      // Glue the stray run onto this block so it stays one HTML block.
      run.push(n);
      flush();
      continue;
    }
    out.push(block(n, src) ?? rawBlock(src.slice(n.start, n.end)));
  }
  flush();
  return `${out.join("\n\n")}\n`;
}
