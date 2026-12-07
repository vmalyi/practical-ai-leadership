// Renders the favicon set and one 1200x630 social card per page.
// Run after changing a page title or the brand: node scripts/render-og-image.mjs
// Cards go to public/og/<id>.png (German: public/og/de/<id>.png, P1-WP-12), icons to app/ (Next.js file
// conventions).
// SVG sources stay in memory; only PNG, ICO and the icon SVG are written.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { fillAgencyTerm } from "../lib/locales.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const BLUE = "#2F5BFF"; // --pb in app/styles/pal.css
const TINT = "#E8EDFF"; // light blue used for the accent rule and domain
const BRAND = "Practical AI Leadership";
const DOMAIN = "practical-ai-leadership.com";
const HOME_HEADLINE = "AI consulting for recruitment teams";
const HOME_HEADLINE_DE = "KI-Beratung für Recruiting-Teams";

const pages = JSON.parse(
  readFileSync(join(root, "content/pages.json"), "utf8"),
).pages;

const headlineFor = (page) =>
  page.id === "home"
    ? HOME_HEADLINE
    : page.breadcrumb[page.breadcrumb.length - 1];
const headlineForDe = (page) =>
  page.id === "home"
    ? HOME_HEADLINE_DE
    : fillAgencyTerm(page.breadcrumbDe[page.breadcrumbDe.length - 1]);

const fontFile = (weight) => {
  const dir = join(root, "public/fonts");
  const name = readdirSync(dir).find((f) =>
    f.startsWith(`archivo-latin-${weight}-normal.`),
  );
  if (!name) throw new Error(`Archivo ${weight} font file not found`);
  return readFileSync(join(dir, name)).toString("base64");
};

// The monogram uses plain paths, so the SVG icon needs no font.
const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
  <rect width="100" height="100" rx="22" fill="${BLUE}"/>
  <g fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="miter" stroke-linecap="butt">
    <path d="M17 69V31h11a10 10 0 0 1 0 20H17"/>
    <path d="M38 69l12-38 12 38M42.5 57h15" stroke-linejoin="bevel"/>
    <path d="M71 31v34h14"/>
  </g>
</svg>
`;

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const cardSvg = (lines, size) => {
  const lineHeight = Math.round(size * 1.12);
  const total = lineHeight * (lines.length - 1);
  const first = 330 - total / 2 + size * 0.35;
  const tspans = lines
    .map(
      (line, i) =>
        `<text x="80" y="${first + i * lineHeight}">${esc(line)}</text>`,
    )
    .join("\n    ");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${BLUE}"/>
  <g transform="translate(80 64) scale(0.56)">
    <rect width="100" height="100" rx="22" fill="#fff"/>
    <g fill="none" stroke="${BLUE}" stroke-width="8">
      <path d="M17 69V31h11a10 10 0 0 1 0 20H17"/>
      <path d="M38 69l12-38 12 38M42.5 57h15" stroke-linejoin="bevel"/>
      <path d="M71 31v34h14"/>
    </g>
  </g>
  <text x="152" y="105" fill="#fff" font-family="Archivo,Arial,sans-serif" font-size="32" font-weight="700" letter-spacing="-0.3">${BRAND}</text>
  <g fill="#fff" font-family="Archivo,Arial,sans-serif" font-size="${size}" font-weight="800" letter-spacing="-1.5">
    ${tspans}
  </g>
  <path d="M80 494h120" stroke="${TINT}" stroke-width="8"/>
  <text x="80" y="562" fill="${TINT}" font-family="Archivo,Arial,sans-serif" font-size="30" font-weight="600">${DOMAIN}</text>
</svg>
`;
};

const shell = `<!doctype html><style>
@font-face{font-family:Archivo;font-weight:600;src:url(data:font/woff2;base64,${fontFile(600)}) format("woff2")}
@font-face{font-family:Archivo;font-weight:700;src:url(data:font/woff2;base64,${fontFile(700)}) format("woff2")}
@font-face{font-family:Archivo;font-weight:800;src:url(data:font/woff2;base64,${fontFile(800)}) format("woff2")}
html,body{margin:0}svg{display:block}</style><div id="stage"></div>`;

// Writes an ICO whose entries hold PNG payloads (valid since Windows Vista).
const buildIco = (entries) => {
  const header = Buffer.alloc(6 + 16 * entries.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(entries.length, 4);
  let offset = header.length;
  entries.forEach(({ size, png }, i) => {
    const at = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, at);
    header.writeUInt8(size >= 256 ? 0 : size, at + 1);
    header.writeUInt16LE(1, at + 4);
    header.writeUInt16LE(32, at + 6);
    header.writeUInt32LE(png.length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...entries.map((e) => e.png)]);
};

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });
  await page.setContent(shell);
  await page.evaluate(() =>
    Promise.all([
      document.fonts.load("600 30px Archivo"),
      document.fonts.load("700 30px Archivo"),
      document.fonts.load("800 60px Archivo"),
    ]),
  );
  const loaded = await page.evaluate(() =>
    [...document.fonts].every((face) => face.status === "loaded"),
  );
  if (!loaded) throw new Error("Archivo did not load; refusing to render");

  // Wrap by measured width: the largest size that fits in 3 lines of 1040 px.
  const layout = (text) =>
    page.evaluate(
      ([t, maxWidth]) => {
        const ctx = document.createElement("canvas").getContext("2d");
        for (let size = 92; size >= 56; size -= 2) {
          ctx.font = `800 ${size}px Archivo`;
          ctx.letterSpacing = "-1.5px";
          const lines = [];
          let current = "";
          let ok = true;
          for (const word of t.split(" ")) {
            const next = current ? `${current} ${word}` : word;
            if (ctx.measureText(next).width <= maxWidth) current = next;
            else if (!current) {
              ok = false;
              break;
            } else {
              lines.push(current);
              current = word;
            }
          }
          lines.push(current);
          if (ok && lines.length <= 3) return { lines, size };
        }
        throw new Error(`Headline does not fit in 3 lines: ${t}`);
      },
      [text, 1040],
    );

  const render = async (svg, width, height, path) => {
    await page.setViewportSize({ width, height });
    await page.evaluate(
      () =>
        new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(done)),
        ),
    );
    await page.evaluate((markup) => {
      document.getElementById("stage").innerHTML = markup;
      window.scrollTo(0, 0);
    }, svg);
    const png = await page.screenshot({
      path,
      clip: { x: 0, y: 0, width, height },
      omitBackground: true,
    });
    return png;
  };

  mkdirSync(join(root, "public/og"), { recursive: true });
  for (const entry of pages) {
    const { lines, size } = await layout(headlineFor(entry));
    await render(
      cardSvg(lines, size),
      1200,
      630,
      join(root, `public/og/${entry.id}.png`),
    );
  }
  mkdirSync(join(root, "public/og/de"), { recursive: true });
  for (const entry of pages) {
    const { lines, size } = await layout(headlineForDe(entry));
    await render(
      cardSvg(lines, size),
      1200,
      630,
      join(root, `public/og/de/${entry.id}.png`),
    );
  }

  // Icons: one SVG source, rendered at each size.
  writeFileSync(join(root, "app/icon.svg"), iconSvg);
  const sized = (px) =>
    iconSvg.replace('width="100" height="100"', `width="${px}" height="${px}"`);
  const ico = [];
  for (const px of [16, 32, 48]) {
    ico.push({ size: px, png: await render(sized(px), px, px, undefined) });
  }
  writeFileSync(join(root, "app/favicon.ico"), buildIco(ico));
  // Apple icons must be square and opaque; iOS applies its own rounding.
  await render(
    sized(180).replace('rx="22"', 'rx="0"'),
    180,
    180,
    join(root, "app/apple-icon.png"),
  );
} finally {
  await browser.close();
}
