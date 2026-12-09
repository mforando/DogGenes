// Social preview cards (1200x630 JPEGs) for the family tree's share pages (src/lib/share.ts):
// one per breed and per family, in public/og/share/{breed,clade}/<slug>.jpg.
//
// Each card is cut from the live page: the tree with the breed or family pinned, and the side
// panel's details, laid out beside the DOGS mark and the share page's own title and description
// (read from its preview tags, so the card and the preview text always agree).
//
// Needs the dev server (npm run dev) and playwright-core (npm i -D playwright-core); it drives
// the installed Microsoft Edge (or Chrome with CHANNEL=chrome), so no browser download.
//   node scripts/build-share-cards.mjs [--base http://localhost:3000] [--only boxer,terrier] [--out public/og/share]
import { readFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg("base", "http://localhost:3000");
const OUT = resolve(arg("out", join(root, "public/og/share")));
const ONLY = arg("only", "") ? new Set(arg("only", "").split(",")) : null;
const SITE = "mforando.github.io/DogGenes";

// Same slugs as src/lib/site.ts slugify, and the same lists as src/lib/share.ts.
const slugify = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const data = JSON.parse(readFileSync(join(root, "src/data/cladogram.json"), "utf8"));
const items = [
  ...Object.keys(data.breeds).filter((c) => c !== "WOLF" && c !== "GDJK").map((id) => ({ kind: "breed", id, slug: slugify(data.breeds[id].name) })),
  ...Object.keys(data.clades).map((id) => ({ kind: "clade", id, slug: slugify(data.clades[id]) })),
].filter((it) => !ONLY || ONLY.has(it.slug));

const browser = await chromium.launch({ channel: process.env.CHANNEL ?? "msedge", headless: true });
// Share pages with scripts off: they stay put, so their preview tags can be read.
const meta = await browser.newContext({ javaScriptEnabled: false });

async function card(page, metaPage, it) {
  await metaPage.goto(`${BASE}/share/${it.kind}/${it.slug}/`, { waitUntil: "domcontentloaded" });
  const text = await metaPage.evaluate(() => ({
    title: document.querySelector('meta[property="og:title"]')?.content,
    description: document.querySelector('meta[property="og:description"]')?.content,
  }));
  if (!text.title) throw new Error(`no share page for ${it.kind}/${it.slug}`);

  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(`${BASE}/tree/?step=clades&pin=${it.kind}:${it.id}`, { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForSelector(".tip-dock .tip.on, .tip-dock .dock-clade", { timeout: 20000 });
  await page.waitForTimeout(2200); // the tree's highlight transitions
  await page.bringToFront();
  // The ring: the square the chart's viewBox fills.
  const svg = await page.locator(".cladogram svg").first().boundingBox();
  const side = Math.min(svg.width, svg.height), inset = side * 0.025;
  const chart = await page.screenshot({ animations: "disabled", timeout: 60000, clip: px({ x: svg.x + (svg.width - side) / 2 + inset, y: svg.y + (svg.height - side) / 2 + inset, width: side - 2 * inset, height: side - 2 * inset }) });
  // The side panel's card, from its top, as much as fits.
  const tip = await page.evaluate(() => {
    const el = [...document.querySelectorAll(".tip-dock .dock-clade, .tip-dock .tip.on")].find((e) => getComputedStyle(e).visibility !== "hidden");
    const r = (el ?? document.querySelector(".tip-dock")).getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
  const dock = await page.screenshot({ animations: "disabled", timeout: 60000, clip: px({ x: tip.x, y: tip.y - 4, width: tip.width, height: Math.min(tip.height + 8, 1000 - tip.y) }) });

  await page.setViewportSize({ width: 1200, height: 630 });
  await page.evaluate(({ text, chart, dock, site }) => {
    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    // Long names get a smaller heading, and the explainer gives up lines to a taller one.
    const n = text.title.length;
    const titleSize = n <= 22 ? 48 : n <= 32 ? 42 : 36;
    const subLines = n <= 22 ? 7 : 5;
    const el = document.createElement("div");
    el.innerHTML = `
      <style>
        .og-card { position: fixed; inset: 0; width: 1200px; height: 630px; z-index: 2147483647; background: var(--bg); color: var(--ink);
          display: grid; grid-template-columns: 380px 580px 240px; overflow: hidden; }
        .og-text { padding: 38px 8px 34px 46px; display: flex; flex-direction: column; min-height: 0; }
        .og-mark { font-family: var(--font-display); font-style: italic; color: var(--gold); font-size: 38px; line-height: 1; }
        .og-kicker { margin-top: 58px; font-family: var(--font-label); text-transform: uppercase; letter-spacing: .14em; font-size: 15px; color: var(--gold); }
        .og-title { margin: 12px 0 0; font-family: var(--font-display); font-weight: 400; font-size: var(--title-size); line-height: 1.05; color: var(--ink); }
        .og-sub { margin: 18px 0 0; font-family: var(--font-body, Georgia, serif); font-size: 20px; line-height: 1.42; color: var(--ink-2);
          display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: var(--sub-lines); overflow: hidden; }
        .og-url { margin-top: auto; font-family: var(--font-label); letter-spacing: .08em; font-size: 15px; color: var(--ink-3); }
        .og-chart { display: grid; place-items: center; }
        .og-chart img { width: 580px; height: 580px; -webkit-mask-image: radial-gradient(circle closest-side, #000 92%, transparent); mask-image: radial-gradient(circle closest-side, #000 92%, transparent); }
        .og-dock { padding: 30px 22px 0 0; min-height: 0; }
        .og-dock img { width: 100%; display: block; -webkit-mask-image: linear-gradient(#000 calc(100% - 70px), transparent); mask-image: linear-gradient(#000 calc(100% - 70px), transparent); }
      </style>
      <div class="og-card" style="--title-size: ${titleSize}px; --sub-lines: ${subLines}">
        <div class="og-text">
          <div class="og-mark">DOGS</div>
          <div class="og-kicker">Dog breed family tree</div>
          <h1 class="og-title">${esc(text.title)}</h1>
          <p class="og-sub">${esc(text.description)}</p>
          <div class="og-url">${site}</div>
        </div>
        <div class="og-chart"><img src="data:image/png;base64,${chart}"></div>
        <div class="og-dock"><img src="data:image/png;base64,${dock}"></div>
      </div>`;
    document.body.append(el);
    return Promise.all([...el.querySelectorAll("img")].map((i) => i.decode()));
  }, { text, chart: chart.toString("base64"), dock: dock.toString("base64"), site: SITE });
  const file = join(OUT, it.kind, `${it.slug}.jpg`);
  mkdirSync(dirname(file), { recursive: true });
  await page.screenshot({ animations: "disabled", timeout: 60000, path: file, type: "jpeg", quality: 84, clip: { x: 0, y: 0, width: 1200, height: 630 }, scale: "css" });
}

// Whole-pixel crops: some fractional clips never finish capturing.
const px = (c) => { const x = Math.round(c.x), y = Math.round(c.y); return { x, y, width: Math.round(c.x + c.width) - x, height: Math.round(c.y + c.height) - y }; };

// A few pages at a time.
const queue = [...items];
let done = 0;
const failed = [];
await Promise.all(Array.from({ length: Math.min(3, items.length) }, async () => {
  // Its own context per worker: a page left in the background can stall while capturing.
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2, colorScheme: "dark" });
  const page = await ctx.newPage();
  const metaPage = await meta.newPage();
  for (let it; (it = queue.shift()); ) {
    try {
      await card(page, metaPage, it);
    } catch (e) {
      failed.push(`${it.kind}/${it.slug}: ${e.message.split("\n")[0]}`);
    }
    if (++done % 20 === 0 || done === items.length) console.log(`${done}/${items.length}`);
  }
}));
await browser.close();
if (failed.length) { console.error("Failed:\n" + failed.join("\n")); process.exitCode = 1; }
