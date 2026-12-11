// Video embeds, normalised at build time.
//
// Rich text imported from Webflow carries Vimeo players as Webflow wrote them:
//
//   <iframe src="https://player.vimeo.com/video/123" scrolling="no"
//           frameborder="0" allowfullscreen="true"></iframe>
//
// That markup has no `allow` list (so no fullscreen, picture-in-picture or
// autoplay delegation in current browsers), no referrer policy and often no
// title. Vimeo checks the embedding page's address against each video's
// "Where can this be embedded?" list, and it reads that address from the
// Referer header. Without an explicit policy, a strict page, browser or
// extension setting can strip it and the player answers with
// "Sorry, we're having a little trouble."
//
// So every Vimeo iframe is rewritten to Vimeo's current embed code:
//
//   <iframe src="https://player.vimeo.com/video/123?…" title="…"
//           allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
//           referrerpolicy="strict-origin-when-cross-origin" loading="lazy"></iframe>
//
// The content files stay as Webflow exported them; only the built HTML
// changes. Existing query parameters (such as the `h` hash an unlisted video
// needs) are kept.
//
//   import { normalizeEmbeds } from "./embeds.mjs";
//   normalizeEmbeds(html)

const VIMEO_ALLOW = "autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share";

const IFRAME = /<iframe\b([^>]*)>/gi;
const ATTR = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;

function parseAttrs(s) {
  const attrs = new Map();
  for (const m of s.matchAll(ATTR)) {
    const name = m[1].toLowerCase();
    if (!attrs.has(name)) attrs.set(name, m[2] ?? m[3] ?? m[4] ?? "");
  }
  return attrs;
}

const escAttr = (v) => String(v).replace(/&(?![a-z\d#]+;)/gi, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** The video id and its query string, for a player.vimeo.com or vimeo.com URL. */
export function vimeoSource(src) {
  let url;
  try {
    url = new URL(src.replace(/&amp;/g, "&"), "https://player.vimeo.com/");
  } catch {
    return null;
  }
  if (!/(^|\.)vimeo\.com$/i.test(url.hostname)) return null;
  const m = url.pathname.match(/^\/(?:video\/)?(\d+)(?:\/([\da-f]+))?\/?$/i);
  if (!m) return null;
  const params = url.searchParams;
  // vimeo.com/ID/HASH is the share link of an unlisted video.
  if (m[2] && !params.has("h")) params.set("h", m[2]);
  return { id: m[1], params };
}

function rewriteVimeo(attrs) {
  const v = vimeoSource(attrs.get("src") || "");
  if (!v) return null;
  const query = v.params.toString();
  const out = new Map();
  out.set("src", `https://player.vimeo.com/video/${v.id}${query ? `?${query}` : ""}`);
  out.set("title", attrs.get("title")?.trim() || "Embedded video");
  out.set("allow", VIMEO_ALLOW);
  out.set("referrerpolicy", "strict-origin-when-cross-origin");
  out.set("loading", attrs.get("loading") || "lazy");
  // Keep anything else an author added (style, class…), but drop the
  // obsolete attributes the allow list and CSS replace.
  for (const [k, val] of attrs) {
    if (out.has(k) || ["scrolling", "frameborder", "allowfullscreen", "allowtransparency"].includes(k)) continue;
    out.set(k, val);
  }
  return out;
}

/** Rewrite every Vimeo iframe in an HTML string to the current embed code. */
export function normalizeEmbeds(html) {
  if (typeof html !== "string" || !/<iframe/i.test(html)) return html;
  return html.replace(IFRAME, (tag, attrText) => {
    const next = rewriteVimeo(parseAttrs(attrText));
    if (!next) return tag;
    return `<iframe ${[...next].map(([k, val]) => `${k}="${escAttr(val)}"`).join(" ")}>`;
  });
}
