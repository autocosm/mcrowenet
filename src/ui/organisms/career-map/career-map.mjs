// View model for organisms/career-map: joins content/career.json with the
// positions in content/workplaces, the case studies in content/projects and
// the quotes in content/references. Everything a visitor can open is built
// here as HTML (so links get the base path and the link check); the browser
// script only shows, hides, filters and counts.

import { allPositions, accentFor, bySlug, caseStudies, projectUrl, postUrl } from "../../../lib/cms.mjs";
import { raw, escape } from "../../../lib/html.mjs";

// Position highlights are short Markdown strings: keep **bold**, and print
// [links](…) as their text (some point at pages that no longer exist).
const inlineMd = (s) =>
  raw(
    escape(s)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1"),
  );

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "2010-03" or an ISO date -> "2010-03"
const ym = (v) => (v ? String(v).slice(0, 7) : "");
const toYear = (s) => {
  const [y, m] = s.split("-").map(Number);
  return y + (m - 1) / 12;
};
const fmtDate = (s, approx) => (approx ? s.slice(0, 4) : `${MONTHS[Number(s.slice(5, 7)) - 1]} ${s.slice(0, 4)}`);

export function fmtYears(y) {
  if (y < 0.95) {
    const m = Math.max(1, Math.round(y * 12));
    return { n: String(m), unit: m === 1 ? "month" : "months" };
  }
  const h = Math.round(y * 2) / 2;
  return { n: h % 1 ? h.toFixed(1) : String(h), unit: h === 1 ? "year" : "years" };
}
const yearsText = (y) => {
  const f = fmtYears(y);
  return `${f.n} ${f.unit}`;
};

/** Total time covered by a set of { s, e } spans, overlaps counted once. */
export function unionYears(spans) {
  const iv = spans.map((r) => [r.s, r.e]).sort((a, b) => a[0] - b[0]);
  let total = 0;
  let cur = null;
  for (const x of iv) {
    if (!cur) cur = [...x];
    else if (x[0] <= cur[1]) cur[1] = Math.max(cur[1], x[1]);
    else {
      total += cur[1] - cur[0];
      cur = [...x];
    }
  }
  if (cur) total += cur[1] - cur[0];
  return total;
}

const LANE_VAR = (id) => `var(--career-${id})`;

export default (_, { db }) => {
  const c = db.career;
  if (!c) throw new Error("organisms/career-map: content/career.json is missing");
  const where = "content/career.json";

  const positions = bySlug(allPositions(db.workplaces));
  const projects = bySlug(caseStudies(db.projects || []));
  const allProjects = db.projects || [];
  const references = bySlug((db.references || []).map((r) => ({ ...r, slug: r.name })));
  const posts = bySlug(db.posts || []);
  const laneIds = c.lanes.map((l) => l.id);
  const typeName = Object.fromEntries(c.types.map((t) => [t.id, t.name]));

  // "Now": the build date, so the map ends where the site was last built.
  const d = new Date();
  const now = d.getFullYear() + (d.getMonth() + 0.5) / 12;
  const start = c.start;
  const end = Math.floor(now) + 1;

  // ------------------------------------------------------------ roles
  const roles = c.roles.map((r, i) => {
    let base = {};
    if (r.position) {
      const p = positions.get(r.position);
      if (!p) throw new Error(`${where}: role ${i + 1} names position "${r.position}", which isn't in content/workplaces`);
      const workplace = (db.workplaces || []).find((w) => w.slug === p.workplace);
      base = {
        id: p.slug,
        title: p.jobTitle,
        org: workplace?.name || p.workplaceName,
        type: p.type === "employer" ? "employee" : p.type === "school" ? "study" : p.type,
        start: ym(p.start),
        end: ym(p.end),
        dek: p.dek,
        highlights: p.highlights || [],
      };
    }
    const role = { ...base, ...r, id: r.id || base.id };
    if (!role.id || !role.start) throw new Error(`${where}: role ${i + 1} needs an "id" (or "position") and a "start"`);
    if (!typeName[role.type]) throw new Error(`${where}: ${role.id} has type "${role.type}", not one of ${Object.keys(typeName).join(", ")}`);
    for (const k of Object.keys(role.mix || {})) if (!laneIds.includes(k)) throw new Error(`${where}: ${role.id} mixes in unknown lane "${k}"`);
    for (const k of role.skills || []) if (!c.skills[k]) throw new Error(`${where}: ${role.id} has skill "${k}", which isn't in "skills"`);
    role.s = toYear(role.start);
    role.e = role.end ? toYear(role.end) : now;
    // Case studies: listed on the role, or every project whose positions name it
    const slugs = role.projects ?? (r.position ? allProjects.filter((p) => (p.positions || []).includes(r.position)).map((p) => p.slug) : []);
    for (const s of slugs) if (!allProjects.some((p) => p.slug === s)) throw new Error(`${where}: ${role.id} lists project "${s}", which isn't in content/projects`);
    role.projectSlugs = slugs.filter((s) => projects.has(s));
    return role;
  });
  const byId = new Map(roles.map((r) => [r.id, r]));
  const ordered = [...roles].sort((a, b) => a.s - b.s || roles.indexOf(a) - roles.indexOf(b));

  for (const t of c.threads) for (const k of [t.from, t.to]) if (!byId.has(k)) throw new Error(`${where}: thread names unknown role "${k}"`);
  c.chapters.forEach((ch, n) => {
    for (const k of ch.roles) if (!byId.has(k)) throw new Error(`${where}: chapter ${n + 1} names unknown role "${k}"`);
  });

  const laneAt = (x) => laneIds[Math.min(laneIds.length - 1, Math.max(0, Math.floor(x)))];
  const colorsOf = (r) =>
    r.rail ? { a: "var(--career-study)", b: "var(--career-study)" } : { a: LANE_VAR(laneAt(r.x0)), b: LANE_VAR(laneAt(r.x1 - 0.01)) };
  const range = (r) => `${fmtDate(r.start, r.approx)} – ${r.end ? fmtDate(r.end, r.approx) : "now"}`;

  // ------------------------------------------------------------ case study cards
  const caseCard = (slug) => {
    const p = projects.get(slug);
    const acc = accentFor(p.color);
    return {
      href: projectUrl(slug),
      thumb: p.images?.thumbnail?.src || "",
      style: `--accent:${acc.accent};--accent-hi:${acc.accentHi}`,
      eyebrow: p.eyebrow,
      headline: p.headline,
      result: p.card?.result || "",
      readTime: p.card?.readTime || "",
    };
  };

  const quote = (name) => {
    const ref = references.get(name);
    const text = c.quotes[name];
    if (!ref) throw new Error(`${where}: quote from "${name}", who isn't in content/references`);
    if (!text) return null;
    const body = (ref.body || []).join(" ");
    if (!body.includes(text)) throw new Error(`${where}: the quote from ${name} isn't word for word in content/references`);
    return { text, name, href: /^https:\/\//.test(ref.linkedin || "") ? ref.linkedin : "" };
  };

  // ------------------------------------------------------------ map
  const years = [];
  for (let y = start; y < end; y++) {
    const major = y % 10 === 0 || y === start;
    years.push({ label: major ? String(y) : `’${String(y).slice(2)}`, major, style: `top:calc(${y - start} * var(--career-row))` });
  }

  const block = (r) => {
    const { a, b } = colorsOf(r);
    const n = r.projectSlugs.length;
    const aria = `${r.title}, ${r.org}, ${range(r)}${n ? `, ${n} ${n > 1 ? "case studies" : "case study"}` : ""}`;
    const t0 = (r.s - start).toFixed(3);
    const t1 = (r.e - start).toFixed(3);
    return {
      id: r.id,
      aria,
      label: r.short || r.title,
      org: r.org,
      year: r.start.slice(0, 4),
      cases: n,
      hasCases: n > 0,
      cls: `career-role is-${r.type}${r.e - r.s < 0.8 ? " is-short" : ""}`,
      style: r.rail ? `--t0:${t0}` : `--t0:${t0};--t1:${t1};--x0:${r.x0};--x1:${r.x1};--a:${a};--b:${b}`,
      data: JSON.stringify({ s: +r.s.toFixed(3), e: +r.e.toFixed(3), type: r.type, skills: r.skills || [], music: !!r.music, rail: !!r.rail, cases: r.projectSlugs }),
    };
  };

  // ------------------------------------------------------------ panel: overview
  const chapterOf = (id) => c.chapters.findIndex((ch) => ch.roles.includes(id));
  const laneStats = c.lanes.map((l) => {
    const rs = roles.filter((r) => !r.rail && r.mix?.[l.id]);
    const y = unionYears(rs);
    return { name: l.name, style: `--lc:${LANE_VAR(l.id)}`, value: `${rs.length} roles · ${yearsText(y)}`, bar: `width:${Math.min(100, (y / (now - start)) * 100).toFixed(1)}%` };
  });
  const chapterList = c.chapters.map((ch, n) => {
    const lanes = new Set(ch.roles.flatMap((id) => Object.keys(byId.get(id).mix || {})));
    return {
      go: `chapter-${n + 1}`,
      years: ch.years,
      title: ch.title,
      dots: c.lanes.filter((l) => lanes.has(l.id)).map((l) => ({ style: `--lc:${LANE_VAR(l.id)}` })),
    };
  });

  // ------------------------------------------------------------ panel: chapters
  const chapters = c.chapters.map((ch, n) => {
    const cases = [...new Set(ch.roles.flatMap((id) => byId.get(id).projectSlugs))];
    return {
      view: `chapter-${n + 1}`,
      titleId: `career-title-chapter-${n + 1}`,
      eyebrow: `Chapter ${n + 1} of ${c.chapters.length} · ${ch.years}`,
      title: ch.title,
      body: ch.body,
      progress: c.chapters.map((x, i) => ({ go: `chapter-${i + 1}`, label: `Chapter ${i + 1}: ${x.title}`, current: i === n })),
      roles: ch.roles.map((id) => {
        const r = byId.get(id);
        const { a, b } = colorsOf(r);
        return { go: `role-${id}`, title: r.title, org: r.org, when: r.approx ? r.start.slice(0, 4) : range(r), style: `--a:${a};--b:${b}` };
      }),
      cases: cases.map(caseCard),
      hasCases: cases.length > 0,
      prev: n > 0 ? `chapter-${n}` : "",
      next: n < c.chapters.length - 1 ? `chapter-${n + 2}` : "",
    };
  });

  // ------------------------------------------------------------ panel: roles
  const rolePanels = ordered.map((r, i) => {
    const prev = ordered[i - 1];
    const next = ordered[i + 1];
    const ch = chapterOf(r.id);
    const mixParts = c.lanes.filter((l) => r.mix?.[l.id]);
    const refNames = [...new Set(r.projectSlugs.flatMap((s) => (projects.get(s).references || []).map((x) => x.name)))];
    const links = (r.links || []).map((l) => {
      if (l.post && !posts.has(l.post)) throw new Error(`${where}: ${r.id} links post "${l.post}", which isn't in content/posts`);
      return { label: l.label, href: l.post ? postUrl(l.post) : l.href };
    });
    const related = c.threads
      .filter((t) => t.from === r.id || t.to === r.id)
      .map((t) => {
        const o = byId.get(t.from === r.id ? t.to : t.from);
        return { go: `role-${o.id}`, dir: t.from === r.id ? "Led to" : "From", title: o.title, year: o.start.slice(0, 4) };
      });
    const dur = yearsText(r.e - r.s);
    return {
      view: `role-${r.id}`,
      titleId: `career-title-role-${r.id}`,
      back: ch >= 0 ? `chapter-${ch + 1}` : "overview",
      backLabel: ch >= 0 ? `Chapter: ${c.chapters[ch].title}` : "Overview",
      type: r.type,
      typeName: typeName[r.type],
      org: r.org !== typeName[r.type] ? r.org : "",
      title: r.title,
      meta: `${range(r)} · ${r.approx ? "about " : ""}${dur}${r.end ? "" : " so far"}`,
      approx: !!r.approx,
      showMix: !r.rail && mixParts.length > 0,
      mix: mixParts.map((l) => ({ name: l.name, pct: Math.round(r.mix[l.id] * 100), style: `width:${r.mix[l.id] * 100}%;background:${LANE_VAR(l.id)}`, dot: `background:${LANE_VAR(l.id)}` })),
      mixLabel: `Lane mix: ${mixParts.map((l) => `${l.name} ${Math.round(r.mix[l.id] * 100)} percent`).join(", ")}`,
      dek: r.dek || "",
      highlights: (r.highlights || []).map((text) => ({ text: inlineMd(text) })),
      hasHighlights: (r.highlights || []).length > 0,
      cases: r.projectSlugs.map(caseCard),
      hasCases: r.projectSlugs.length > 0,
      casesTitle: r.projectSlugs.length > 1 ? "Case studies" : "Case study",
      links,
      hasLinks: links.length > 0,
      quotes: refNames.map(quote).filter(Boolean),
      hasQuotes: refNames.some((n) => c.quotes[n]),
      skills: (r.skills || []).map((k) => ({ key: k, label: c.skills[k] })),
      hasSkills: (r.skills || []).length > 0,
      related,
      hasRelated: related.length > 0,
      prev: prev ? `role-${prev.id}` : "",
      prevLabel: prev ? `Earlier: ${prev.title}` : "No earlier role",
      next: next ? `role-${next.id}` : "",
      nextLabel: next ? `Later: ${next.title}` : "No later role",
    };
  });

  // ------------------------------------------------------------ first-paint stat (whole career, music left out)
  const pro = roles.filter((r) => !r.music);
  const y0 = fmtYears(unionYears(pro));
  const nRoles = pro.filter((r) => !r.rail).length;
  const nStudy = pro.length - nRoles;
  const nCases = new Set(pro.flatMap((r) => r.projectSlugs)).size;

  // Data for the browser script: no URLs or markup, so nothing needs the base path.
  const data = {
    start,
    threads: c.threads,
    chapters: c.chapters.map((ch) => ({ from: ch.from, to: ch.to, roles: ch.roles })),
    order: ordered.map((r) => r.id),
    skills: c.skills,
    tools: c.tools,
  };

  const skillCounts = {};
  for (const r of roles) for (const k of r.skills || []) skillCounts[k] = (skillCounts[k] || 0) + 1;

  return {
    lanes: c.lanes.map((l) => ({ name: l.name, sub: l.sub, style: `--lc:${LANE_VAR(l.id)}` })),
    years,
    plotStyle: `--career-years:${end - start}`,
    nowStyle: `top:calc(${(now - start).toFixed(3)} * var(--career-row))`,
    blocks: ordered.filter((r) => !r.rail).map(block),
    pins: ordered.filter((r) => r.rail).map(block),
    skillOptions: Object.entries(c.skills)
      .filter(([k]) => skillCounts[k])
      .map(([value, label]) => ({ value, label })),
    types: c.types.map((t) => ({ id: t.id, name: t.name })),
    stat: {
      n: y0.n,
      unit: y0.unit,
      label: `Professional experience since ${start}`,
      meta: `${nRoles} roles, ${nStudy} courses, ${nCases} case studies`,
      tools: (c.tools.all || []).slice(0, 3).map((text) => ({ text })),
    },
    overview: { lanes: laneStats, chapters: chapterList, chapterCount: c.chapters.length, quote: quote(c.overviewQuote) },
    chapters,
    rolePanels,
    data: raw(JSON.stringify(data).replace(/</g, "\\u003c")),
  };
};
