// Markdown -> HTML, with no dependencies. Covers what the site's rich text
// needs, following CommonMark where it matters so files preview the same on
// GitHub and in editors:
//
//   # Headings                 paragraphs, with **strong**, *em*, `code`,
//   - bullet and 1. numbered   [links](url "title"), ![images](src "title"),
//     lists (nested by indent)  <br> or a trailing backslash for line breaks
//   > blockquotes              ``` fenced code ```
//   --- horizontal rules       \* backslash escapes
//   | tables | (GFM, Obsidian)   \| for a pipe inside a cell
//
// Tables follow the GitHub syntax that Obsidian uses: a header row, a
// delimiter row (| --- | :---: | ---: | sets left, center, right), then body
// rows up to the next blank line. Outer pipes are optional; a row with fewer
// cells than the header is padded, extra cells are dropped. They render as
// the site's data table component (<figure class="rt-table" data-rt-table>).
//
// HTML is allowed anywhere, as in CommonMark. A line that starts with a block
// tag (<figure>, <div>, <table>, <iframe>, <!-- ... -->) starts an HTML block
// that runs to the next blank line and is copied through untouched. Inline
// tags (<span>, <a>, <sup>…) inside a paragraph are kept as written.
//
//   import { markdown } from "./markdown.mjs";
//   markdown("Hello **world**")   // "<p>Hello <strong>world</strong></p>\n"

// Tags that sit inside a paragraph. Any other tag at the start of a line
// opens an HTML block.
const INLINE_TAGS = new Set(
  "a abbr b bdi bdo br cite code data del dfn em i img input ins kbd label mark q s samp small span strong sub sup time u var wbr".split(" "),
);
// HTML blocks that may contain blank lines: they run to their closing tag.
const RAW_UNTIL_CLOSE = /^<(script|pre|style|textarea)(?=[\s>]|$)/i;

const ENTITY = /^&(?:#\d{1,7}|#x[\da-f]{1,6}|[a-z][a-z\d]{1,31});/i;

const escapeText = (s) =>
  s.replace(/&/g, (m, i) => (ENTITY.test(s.slice(i)) ? "&" : "&amp;")).replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const escapeAttr = (s) => escapeText(s);

// Code is shown as written, so every & is escaped there.
const escapeCode = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const isBlank = (line) => /^[ \t]*$/.test(line);
const indentOf = (line) => line.match(/^[ \t]*/)[0].replace(/\t/g, "    ").length;

// ---------------------------------------------------------------- blocks

const RE = {
  heading: /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/,
  hr: /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/,
  fence: /^ {0,3}(`{3,}|~{3,})(.*)$/,
  quote: /^ {0,3}> ?/,
  bullet: /^( {0,3})([-*+])([ \t]+|$)/,
  ordered: /^( {0,3})(\d{1,9})([.)])([ \t]+|$)/,
  html: /^ {0,3}<(\/?)([a-z][a-z0-9-]*)(?=[\s/>]|$)|^ {0,3}<!--/i,
};

function htmlBlockStart(line) {
  const m = line.match(RE.html);
  if (!m) return false;
  if (!m[2]) return true; // comment
  return !INLINE_TAGS.has(m[2].toLowerCase());
}

const listMarker = (line) => {
  const b = line.match(RE.bullet);
  if (b) return { type: "ul", bullet: b[2], width: b[1].length + 1 + (b[3].length || 1), indent: b[1].length };
  const o = line.match(RE.ordered);
  if (o) return { type: "ol", delim: o[3], start: Number(o[2]), width: o[1].length + o[2].length + 1 + (o[4].length || 1), indent: o[1].length };
  return null;
};

// Lines that end a paragraph without a blank line before them. As in
// CommonMark, a numbered list only does if it starts at 1, so a sentence that
// wraps onto a line starting "2021." stays a sentence.
const interrupts = (line, next) => {
  if (tableStart(line, next)) return true;
  if (RE.heading.test(line) || RE.hr.test(line) || RE.fence.test(line) || RE.quote.test(line) || htmlBlockStart(line)) return true;
  const m = listMarker(line);
  return !!m && (m.type === "ul" || m.start === 1);
};

// ---------------------------------------------------------------- tables

/** Split a table row into raw cell strings. A \| is a pipe inside a cell, code spans included. */
function splitRow(line) {
  let s = line.trim();
  if (s.startsWith("|")) s = s.slice(1);
  if (s.endsWith("|") && !s.endsWith("\\|")) s = s.slice(0, -1);
  const cells = [];
  let cell = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === "\\" && s[i + 1] === "|") {
      cell += "|";
      i++;
    } else if (c === "|") {
      cells.push(cell.trim());
      cell = "";
    } else cell += c;
  }
  cells.push(cell.trim());
  return cells;
}

const DELIM_CELL = /^:?-+:?$/;

/** The alignments of a delimiter row, or null if the line isn't one. */
function delimiterRow(line) {
  if (line == null || !/^[\s|:-]+$/.test(line) || !line.includes("-")) return null;
  const cells = splitRow(line);
  if (!cells.every((c) => DELIM_CELL.test(c))) return null;
  return cells.map((c) => (c.startsWith(":") && c.endsWith(":") ? "center" : c.endsWith(":") ? "right" : c.startsWith(":") ? "left" : ""));
}

/** A table starts where a line with a pipe is followed by a matching delimiter row. */
function tableStart(line, next) {
  if (!line || !line.includes("|") || RE.fence.test(line) || indentOf(line) > 3) return false;
  const align = delimiterRow(next);
  if (!align) return false;
  // A lone "---" under a line is a heading underline elsewhere; a table needs a pipe.
  if (!next.includes("|")) return false;
  return splitRow(line).length === align.length;
}

const ALIGN_CLASS = { center: ' class="is-center"', right: ' class="is-right"' };

function parseTable(lines, i) {
  const head = splitRow(lines[i]);
  const align = delimiterRow(lines[i + 1]);
  i += 2;
  const rows = [];
  while (i < lines.length && !isBlank(lines[i]) && !interrupts(lines[i], lines[i + 1])) rows.push(splitRow(lines[i++]));
  const cell = (tag, text, col, scope) => `<${tag}${scope ? ` scope="${scope}"` : ""}${ALIGN_CLASS[align[col]] || ""}>${inline(text ?? "")}</${tag}>`;
  const thead = `<thead>\n<tr>${head.map((t, c) => cell("th", t, c, "col")).join("")}</tr>\n</thead>`;
  const tbody = rows.length ? `\n<tbody>\n${rows.map((r) => `<tr>${head.map((_, c) => cell("td", r[c], c)).join("")}</tr>`).join("\n")}\n</tbody>` : "";
  return {
    html: `<figure class="rt-table" data-rt-table><div class="rt-table_scroll"><table>\n${thead}${tbody}\n</table></div></figure>`,
    next: i,
  };
}

// ---------------------------------------------------------------- block parser

function parseBlocks(lines) {
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (isBlank(line)) {
      i++;
      continue;
    }

    // Fenced code
    let m = line.match(RE.fence);
    if (m) {
      const fence = m[1];
      const lang = m[2].trim().split(/\s+/)[0];
      const body = [];
      i++;
      while (i < lines.length && !new RegExp(`^ {0,3}${fence[0]}{${fence.length},}[ \\t]*$`).test(lines[i])) body.push(lines[i++]);
      i++;
      const cls = lang ? ` class="language-${escapeAttr(lang)}"` : "";
      out.push(`<pre><code${cls}>${escapeCode(body.join("\n"))}${body.length ? "\n" : ""}</code></pre>`);
      continue;
    }

    // HTML block: copied through as written
    if (htmlBlockStart(line)) {
      const body = [];
      const until = line.match(RAW_UNTIL_CLOSE);
      if (line.trimStart().startsWith("<!--")) {
        while (i < lines.length) {
          body.push(lines[i]);
          if (lines[i++].includes("-->")) break;
        }
      } else if (until) {
        const close = new RegExp(`</${until[1]}>`, "i");
        while (i < lines.length) {
          body.push(lines[i]);
          if (close.test(lines[i++])) break;
        }
      } else {
        while (i < lines.length && !isBlank(lines[i])) body.push(lines[i++]);
      }
      out.push(body.join("\n"));
      continue;
    }

    // Table
    if (tableStart(line, lines[i + 1])) {
      const { html, next } = parseTable(lines, i);
      out.push(html);
      i = next;
      continue;
    }

    // Heading
    m = line.match(RE.heading);
    if (m) {
      const level = m[1].length;
      out.push(`<h${level}>${inline(m[2] || "")}</h${level}>`);
      i++;
      continue;
    }

    // Horizontal rule
    if (RE.hr.test(line)) {
      out.push("<hr>");
      i++;
      continue;
    }

    // Blockquote
    if (RE.quote.test(line)) {
      const body = [];
      while (i < lines.length && !isBlank(lines[i])) {
        if (RE.quote.test(lines[i])) body.push(lines[i].replace(RE.quote, ""));
        else if (body.length && !interrupts(lines[i])) body.push(lines[i]); // lazy continuation
        else break;
        i++;
      }
      out.push(`<blockquote>\n${parseBlocks(body)}</blockquote>`);
      continue;
    }

    // List
    const marker = listMarker(line);
    if (marker) {
      const { html, next } = parseList(lines, i, marker);
      out.push(html);
      i = next;
      continue;
    }

    // Paragraph
    const para = [line];
    i++;
    while (i < lines.length && !isBlank(lines[i]) && !interrupts(lines[i], lines[i + 1])) para.push(lines[i++]);
    out.push(`<p>${inline(para.map((l) => l.trimStart()).join("\n").trimEnd())}</p>`);
  }

  return out.length ? `${out.join("\n")}\n` : "";
}

function sameList(a, b) {
  return a.type === b.type && (a.type === "ul" ? a.bullet === b.bullet : a.delim === b.delim);
}

function parseList(lines, i, first) {
  const items = [];
  let loose = false;
  let sawBlank = false;

  while (i < lines.length) {
    const marker = listMarker(lines[i]);
    if (!marker || !sameList(marker, first) || marker.indent > first.indent + 3) break;
    if (sawBlank) loose = true;

    // The item: its first line after the marker, then lines indented past it.
    const body = [lines[i].slice(marker.width)];
    i++;
    sawBlank = false;
    while (i < lines.length) {
      const line = lines[i];
      if (isBlank(line)) {
        body.push("");
        sawBlank = true;
        i++;
        continue;
      }
      if (indentOf(line) >= marker.width) {
        if (sawBlank) loose = true;
        body.push(line.replace(/^\t/, "    ").slice(marker.width));
        sawBlank = false;
        i++;
        continue;
      }
      if (!sawBlank && !interrupts(line) && !listMarker(line)) {
        body.push(line.trim()); // lazy continuation of the item's paragraph
        i++;
        continue;
      }
      break;
    }
    while (body.length && body[body.length - 1] === "") body.pop();
    items.push(body);
  }

  const lis = items.map((body) => {
    let inner = parseBlocks(body).trim();
    // Tight lists: paragraphs are unwrapped, as in CommonMark.
    if (!loose) inner = inner.replace(/^<p>([\s\S]*?)<\/p>$/gm, "$1");
    return `<li>${inner}</li>`;
  });

  const tag = first.type;
  const start = tag === "ol" && first.start !== 1 ? ` start="${first.start}"` : "";
  return { html: `<${tag}${start}>\n${lis.join("\n")}\n</${tag}>`, next: i };
}

// ---------------------------------------------------------------- inline

const PH = "\u0000"; // placeholder marker; never in real text

function inline(src) {
  const saved = [];
  const keep = (html) => `${PH}${saved.push(html) - 1}${PH}`;

  let s = src;

  // Code spans first: nothing inside them is Markdown.
  s = s.replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (_, ticks, code) => {
    let c = code.replace(/\n/g, " ");
    if (/^ .* $/.test(c) && c.trim()) c = c.slice(1, -1);
    return keep(`<code>${escapeCode(c)}</code>`);
  });

  // Backslash escapes.
  s = s.replace(/\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/g, (_, c) => keep(escapeCode(c)));
  // Backslash at the end of a line: hard break.
  s = s.replace(/\\\n/g, () => keep("<br>\n"));

  // Inline HTML (tags and comments) passes through as written.
  s = s.replace(/<!--[\s\S]*?-->|<\/?[a-z][a-z0-9-]*(?:\s+[a-z_:][\w:.-]*(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*\s*\/?>/gi, (tag) => keep(tag));

  // Autolinks: <https://…>
  s = s.replace(/<((?:https?|mailto):[^\s<>]+)>/gi, (_, url) => keep(`<a href="${escapeAttr(url)}">${escapeText(url)}</a>`));

  // Images, then links. Link text may hold emphasis; it's handled below.
  const target = String.raw`\(\s*<?([^\s()<>]*(?:\([^\s()]*\)[^\s()<>]*)*)>?(?:\s+(?:"([^"]*)"|'([^']*)'))?\s*\)`;
  s = s.replace(new RegExp(String.raw`!\[([^\]]*)\]` + target, "g"), (_, alt, url, t1, t2) => {
    const title = t1 ?? t2;
    return keep(`<img src="${escapeAttr(url)}" alt="${escapeAttr(plain(alt))}"${title != null ? ` title="${escapeAttr(title)}"` : ""}>`);
  });
  s = s.replace(new RegExp(String.raw`\[((?:[^\[\]]|\[[^\]]*\])*)\]` + target, "g"), (_, text, url, t1, t2) => {
    const title = t1 ?? t2;
    return `${keep(`<a href="${escapeAttr(url)}"${title != null ? ` title="${escapeAttr(title)}"` : ""}>`)}${text}${keep("</a>")}`;
  });

  // Everything left is text: escape it, then apply emphasis.
  s = escapeText(s);
  s = emphasis(s);

  // Two or more trailing spaces before a newline: hard break.
  s = s.replace(/ {2,}\n/g, "<br>\n");

  // Restore placeholders (they can nest: a link inside a saved span).
  const restore = (t) => t.replace(new RegExp(`${PH}(\\d+)${PH}`, "g"), (_, n) => restore(saved[Number(n)]));
  return restore(s);
}

// **strong**, __strong__, *em*, _em_. Delimiters must hug the text
// (no space inside), and _ doesn't count inside words (snake_case stays).
function emphasis(s) {
  const W = String.raw`[\p{L}\p{N}]`;
  const rules = [
    [new RegExp(String.raw`\*\*(?=\S)([\s\S]*?\S)\*\*`, "gu"), "strong"],
    [new RegExp(String.raw`(?<!${W})__(?=\S)([\s\S]*?\S)__(?!${W})`, "gu"), "strong"],
    [new RegExp(String.raw`\*(?=[^\s*])([\s\S]*?[^\s*])\*(?!\*)`, "gu"), "em"],
    [new RegExp(String.raw`\*(?=[^\s*])([^*])\*`, "gu"), "em"],
    [new RegExp(String.raw`(?<!${W})_(?=\S)([\s\S]*?\S)_(?!${W})`, "gu"), "em"],
  ];
  let prev;
  do {
    prev = s;
    for (const [re, tag] of rules) s = s.replace(re, `<${tag}>$1</${tag}>`);
  } while (s !== prev);
  return s;
}

// Alt text: Markdown inside it renders as plain text.
const plain = (s) => s.replace(/[*_`]/g, "");

// ---------------------------------------------------------------- export

/** Render a Markdown string to HTML. */
export function markdown(src) {
  const lines = String(src ?? "").replace(/\r\n?/g, "\n").split("\n");
  return parseBlocks(lines);
}
