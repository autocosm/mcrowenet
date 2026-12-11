// Renders the 1200x630 link-preview images (Open Graph / X / LinkedIn cards)
// into src/assets/img/og/, one per case study plus home.jpg for every other page.
//
//   npm run og                      render all
//   npm run og -- saas-design-system   render one (slug), or "home"
//
// Design source: Figma file "mcrowe.net link previews (Open Graph)", components
// "OG / Case study" and "OG / Case tile". This script is the production copy of
// that design, so a new case study gets a card without opening Figma.
//
// Needs a local Chrome or Chromium (set CHROME_PATH if it isn't found). It is
// not part of the build: run it when a headline, metric or illustration changes
// and commit the images. No npm dependencies.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { loadContent } from "./lib/content.mjs";
import { accentFor, bySlug, caseStudies } from "../src/templates/lib/cms.mjs";
import { escape } from "../src/templates/lib/html.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const OUT = path.join(ROOT, "src/assets/img/og");
const ASSETS = path.join(ROOT, "src/assets");

const LOGO = (fill) =>
  `<svg viewBox="0 0 150 120" width="45" height="36" aria-hidden="true"><g fill="${fill}"><path d="M145.187 0L89.4272 0C86.2006 0 78.4636 0 74.3224 2.69336C68.2145 6.6658 68.716 12 69.8784 15.4883L105.332 120H150C108.842 97.5 101.204 59.5 103.738 39.9925C106.14 21.5 118.874 7.06149 145.187 0Z"/><path d="M2.93156 0.0085659C2.94401 0.0029211 2.95753 0 2.97121 0H42.9137C47.6441 0 51.8798 2.8126 53.5481 7.06149L91.9936 120H57.6313L37.5807 55.8525C31.1505 35.2807 19.6109 17.0117 2.54079 3.31192C1.4093 2.40384 1.60926 0.608016 2.93156 0.0085659Z"/><path d="M14.0648 86.4615C10.4614 100.196 0 120 0 120H44.1687L17.2435 36.9231C17.2435 36.9231 18.9854 67.7069 14.0648 86.4615Z"/></g></svg>`;

const FONT = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=block";

// Same duotone as the case cards (components/case-card.css, light theme).
const duotone = (a) => `
  --tone-hi: color-mix(in oklab, ${a.accentHi} 82%, white);
  --tone-mid: color-mix(in oklab, ${a.accent} 88%, white);
  --tone-deep: color-mix(in oklab, ${a.accent} 30%, black);`;

const BASE_CSS = `
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  body { font-family: "Plus Jakarta Sans", system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
  .art { position: absolute; inset: 0; overflow: hidden; background: #080c12; }
  .art img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: grayscale(1) contrast(1.04); }
  .art .tone { position: absolute; inset: 0; mix-blend-mode: multiply; background: linear-gradient(135deg, var(--tone-hi), var(--tone-mid)); }
  .art .shade { position: absolute; inset: 0; mix-blend-mode: screen; background: var(--tone-deep); }
  .brand { display: flex; align-items: center; gap: 16px; font-weight: 700; font-size: 28px; letter-spacing: -0.01em; }
  .url { position: absolute; right: 72px; font-weight: 600; font-size: 24px; }`;

function caseHtml(p, a, imgUrl) {
  const o = p.seo || {};
  const metric = o.metric === false ? null : o.metric || p.outcomes?.[0];
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${FONT}"><style>${BASE_CSS}
  body { position: relative; background: #080c12; color: #f2f5f8; ${duotone(a)}
    --accent-ink: oklch(0.87 0.11 ${a.hue}); --marker: oklch(0.68 0.19 ${a.hue}); }
  .art img { object-position: 72% 22%; }
  .scrim { position: absolute; inset: 0;
    background: linear-gradient(90deg, rgba(8,12,18,.94) 0%, rgba(8,12,18,.86) 32%, rgba(8,12,18,.55) 50%, rgba(8,12,18,.14) 68%, rgba(8,12,18,0) 86%),
                linear-gradient(180deg, transparent 70%, rgba(8,12,18,.55)); }
  .content { position: absolute; left: 72px; top: 60px; width: 680px; height: 510px; display: flex; flex-direction: column; justify-content: space-between; }
  .pill { font-weight: 500; font-size: 24px; color: rgba(219,226,232,.8); border: 1.5px solid rgba(219,226,232,.35); border-radius: 999px; padding: 4px 14px; }
  .eyebrow { display: flex; align-items: center; gap: 12px; font-weight: 600; font-size: 28px; color: var(--accent-ink); margin-bottom: 18px; }
  .eyebrow i { width: 16px; height: 16px; border-radius: 4px; background: var(--marker); }
  h1 { font-weight: 800; font-size: ${o.headlineSize || (p.headline.length > 52 ? 56 : 66)}px; line-height: 1.06; letter-spacing: -0.025em; width: 660px; text-wrap: balance; text-shadow: 0 1px 2px rgba(0,0,0,.35); }
  .metric { display: flex; align-items: center; gap: 20px; }
  .metric b { font-weight: 800; font-size: 56px; letter-spacing: -0.02em; color: var(--accent-ink); white-space: nowrap; }
  .metric span { font-weight: 500; font-size: 24px; line-height: 1.25; color: #dbe2e8; max-width: 420px; }
  .url { bottom: 60px; color: rgba(242,245,248,.85); }
  </style></head><body>
  <div class="art"><img src="${imgUrl}" alt=""><div class="tone"></div><div class="shade"></div></div>
  <div class="scrim"></div>
  <div class="content">
    <div class="brand">${LOGO("#fff")}Michael Crowe<span class="pill">Case study</span></div>
    <div><div class="eyebrow"><i></i>${escape(p.eyebrow)}</div><h1>${escape(p.headline)}</h1></div>
    ${metric ? `<div class="metric"><b>${escape(metric.value)}</b><span>${escape(metric.label)}</span></div>` : "<div></div>"}
  </div>
  <div class="url">mcrowe.net</div>
  </body></html>`;
}

function homeHtml(site, tiles) {
  const p = site.person || {};
  const tile = (t, style) => `<div class="tile" style="${style}; ${duotone(t.a)}">
      <div class="art"><img src="${t.img}" alt=""><div class="tone"></div><div class="shade"></div></div>
      <div class="tile-scrim"></div><div class="tile-label">${escape(t.label)}</div></div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${FONT}"><style>${BASE_CSS}
  body { position: relative; background: #f6fafc; color: #152332; }
  .glow { position: absolute; border-radius: 50%; filter: blur(110px); }
  .content { position: absolute; left: 72px; top: 60px; width: 660px; height: 510px; display: flex; flex-direction: column; justify-content: space-between; }
  .role { display: flex; align-items: center; gap: 12px; font-weight: 600; font-size: 26px; color: #4c5969; margin-bottom: 22px; }
  .role i { width: 12px; height: 12px; border-radius: 50%; background: oklch(0.62 0.17 150); }
  h1 { font-weight: 800; font-size: 60px; line-height: 1.06; letter-spacing: -0.025em; width: 590px; }
  .chips { display: flex; gap: 10px; }
  .chips span { font-weight: 600; font-size: 22px; padding: 7px 16px; border-radius: 999px; background: rgba(252,254,255,.85); border: 1.5px solid #d7dfe5; }
  .url { top: 64px; color: rgba(21,35,50,.8); }
  .tile { position: absolute; width: 300px; height: 380px; border-radius: 22px; overflow: hidden;
    box-shadow: 0 2px 6px rgba(21,35,50,.12), 0 24px 48px -12px rgba(21,35,50,.28); outline: 1px solid rgba(255,255,255,.6); outline-offset: -1px; }
  .tile .art img { object-position: 50% 30%; }
  .tile-scrim { position: absolute; inset: 0; background: linear-gradient(180deg, transparent 45%, rgba(8,12,18,.85)); }
  .tile-label { position: absolute; left: 22px; bottom: 22px; font-weight: 700; font-size: 22px; color: #f2f5f8; }
  </style></head><body>
  <div class="glow" style="left:700px;top:-220px;width:620px;height:520px;background:oklch(0.86 0.09 213 / .75)"></div>
  <div class="glow" style="left:380px;top:380px;width:520px;height:420px;background:oklch(0.93 0.08 95 / .6)"></div>
  <div class="glow" style="left:980px;top:330px;width:460px;height:420px;background:oklch(0.86 0.08 327 / .55)"></div>
  ${tile(tiles[0], "left:760px;top:165px;transform:rotate(-8deg)")}
  ${tile(tiles[2], "left:1010px;top:195px;transform:rotate(7deg)")}
  ${tile(tiles[1], "left:900px;top:110px;transform:rotate(-1deg)")}
  <div class="content">
    <div class="brand">${LOGO("#152332")}${escape(p.name || site.title)}</div>
    <div><div class="role"><i></i>${escape(p.jobTitle)} · ${escape(p.locality)}</div>
      <h1>I make complicated software easier to use and easier to build.</h1></div>
    <div class="chips"><span>Design systems</span><span>Enterprise UX</span><span>Design-to-code</span></div>
  </div>
  <div class="url">mcrowe.net</div>
  </body></html>`;
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  const found = candidates.find((c) => fs.existsSync(c));
  if (!found) throw new Error("Chrome not found. Set CHROME_PATH to your Chrome or Chromium binary.");
  return found;
}

function shoot(chrome, htmlDoc, outFile) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "og-"));
  const page = path.join(tmp, "card.html");
  fs.writeFileSync(page, htmlDoc);
  const png = path.join(tmp, "card.png");
  execFileSync(chrome, [
    "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--allow-file-access-from-files", "--virtual-time-budget=8000", "--window-size=1200,630",
    `--screenshot=${png}`, pathToFileURL(page).href,
  ], { stdio: "ignore" });
  // Chrome only writes PNG; re-encode to JPEG (~5x smaller) with Chrome too, via a canvas.
  const jpgPage = path.join(tmp, "encode.html");
  const b64 = fs.readFileSync(png).toString("base64");
  fs.writeFileSync(jpgPage, `<!doctype html><body><script>
    const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=1200;c.height=630;c.getContext('2d').drawImage(i,0,0);
    document.title='done';document.body.textContent=c.toDataURL('image/jpeg',0.86);};i.src='data:image/png;base64,${b64}';
  </script></body>`);
  const dom = execFileSync(chrome, ["--headless=new", "--no-sandbox", "--disable-gpu", "--virtual-time-budget=5000", "--dump-dom", pathToFileURL(jpgPage).href], { maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] }).toString();
  const m = dom.match(/data:image\/jpeg;base64,([A-Za-z0-9+/=]+)/);
  fs.writeFileSync(outFile, m ? Buffer.from(m[1], "base64") : fs.readFileSync(png));
  fs.rmSync(tmp, { recursive: true, force: true });
}

const db = loadContent(path.join(ROOT, "content"));
const only = process.argv[2];
const chrome = findChrome();
fs.mkdirSync(OUT, { recursive: true });
const colors = bySlug(db.colors);
const img = (src) => (src?.startsWith("/assets/") ? pathToFileURL(path.join(ASSETS, src.slice("/assets/".length))).href : src);
const cases = caseStudies(db.projects).map((p) => ({ p, a: accentFor(colors.get(p.color)) }));

for (const { p, a } of cases) {
  if (only && only !== p.slug) continue;
  const out = path.join(OUT, `${p.slug}.jpg`);
  shoot(chrome, caseHtml(p, a, img(p.images?.thumbnail?.src)), out);
  console.log(`  ${path.relative(ROOT, out)}`);
}
if (!only || only === "home") {
  const pick = (slug, label) => {
    const c = cases.find((x) => x.p.slug === slug) || cases[0];
    return { a: c.a, img: img(c.p.images?.thumbnail?.src), label: label || c.p.eyebrow };
  };
  const tiles = [pick("daysheet-app"), pick("saas-design-system"), pick("onboarding-training")];
  const out = path.join(OUT, "home.jpg");
  shoot(chrome, homeHtml(db.site, tiles), out);
  console.log(`  ${path.relative(ROOT, out)}`);
}
