// Search, link-preview and structured-data helpers for the page <head>.
//
// layout.mjs calls headMeta(page, site) and jsonLd(page, site). Templates and
// page front matter can set, besides title and description:
//
//   ogTitle      social title when it should differ from <title> (case studies
//                use the headline: <title> carries the keywords, the card the hook)
//   image        og:image path or URL, 1200x630 (default: site.ogImage)
//   imageAlt     alt text for that image
//   ogType       "website" (default), "profile" or "article"
//   schema       "ProfilePage" on the home page; anything else gives a WebPage
//   article      { section, tags[], author } for ogType "article"
//   jsonld       extra schema.org nodes for this page, added to the @graph
//
// Every page gets the WebSite and Person nodes, so other nodes can point at
// them by @id instead of repeating the person.

/** Absolute URL on the canonical host (site.json `url`): canonical, sitemap, @ids. */
export const abs = (site, u) => (!u ? "" : /^https?:\/\//.test(u) ? u : `${site.url}${u.startsWith("/") ? "" : "/"}${u}`);

/**
 * Absolute URL on the host that serves this build: og:image, og:url,
 * twitter:image and JSON-LD images. Link-preview crawlers fetch these, so
 * they must point at files that exist where the page is served. The build
 * sets `site.deployUrl` from --site-url (GitHub Actions passes the Pages URL,
 * https://autocosm.github.io/mcrowenet, and https://mcrowe.net once the
 * domain moves); without it, this is the canonical host.
 */
export const live = (site, u) => {
  if (!u) return "";
  if (/^https?:\/\//.test(u)) return u;
  const origin = (site.deployUrl || site.url).replace(/\/+$/, "");
  return `${origin}${u.startsWith("/") ? "" : "/"}${u}`;
};

export const ids = (site) => ({
  website: `${site.url}/#website`,
  person: `${site.url}/#person`,
});

/** The Person node: who the site is about, used on every page. */
export function personNode(site) {
  const p = site.person || {};
  return {
    "@type": "Person",
    "@id": ids(site).person,
    name: p.name || site.title,
    givenName: p.givenName,
    familyName: p.familyName,
    jobTitle: p.jobTitle,
    description: p.description || site.description,
    url: `${site.url}/`,
    image: p.image ? live(site, p.image) : undefined,
    address: p.locality && {
      "@type": "PostalAddress",
      addressLocality: p.locality,
      addressRegion: p.region,
      addressCountry: p.country,
    },
    sameAs: p.sameAs,
    knowsAbout: p.knowsAbout,
    hasCredential: (p.credentials || []).map((c) => ({
      "@type": "EducationalOccupationalCredential",
      name: c.name,
      credentialCategory: "certificate",
      recognizedBy: c.issuer && { "@type": "Organization", name: c.issuer },
      dateCreated: c.year && String(c.year),
    })),
  };
}

/** The schema.org @graph for one page, as a JSON string safe inside <script>. */
export function jsonLd(page, site) {
  const url = abs(site, page.path);
  const id = ids(site);
  const image = live(site, page.image || site.ogImage);
  const pageNode = {
    "@type": page.schema === "ProfilePage" ? "ProfilePage" : "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: page.title,
    description: page.description || site.description,
    isPartOf: { "@id": id.website },
    inLanguage: "en-US",
    primaryImageOfPage: { "@type": "ImageObject", url: image, width: 1200, height: 630 },
    ...(page.schema === "ProfilePage" ? { mainEntity: { "@id": id.person } } : { author: { "@id": id.person } }),
  };
  const graph = [
    {
      "@type": "WebSite",
      "@id": id.website,
      url: `${site.url}/`,
      name: site.title,
      description: site.description,
      inLanguage: "en-US",
      publisher: { "@id": id.person },
    },
    personNode(site),
    pageNode,
    ...(page.jsonld || []),
  ];
  return JSON.stringify({ "@context": "https://schema.org", "@graph": prune(graph) }, null, 2)
    .replace(/</g, "\\u003c"); // a "</script>" inside a string can't end the block
}

/** Drop empty values so the output carries only what we know. */
function prune(v) {
  if (Array.isArray(v)) {
    const a = v.map(prune).filter((x) => x !== undefined);
    return a.length ? a : undefined;
  }
  if (v && typeof v === "object") {
    const o = {};
    for (const [k, x] of Object.entries(v)) {
      const p = prune(x);
      if (p !== undefined) o[k] = p;
    }
    return Object.keys(o).length ? o : undefined;
  }
  return v === "" || v === null || v === false ? undefined : v;
}
