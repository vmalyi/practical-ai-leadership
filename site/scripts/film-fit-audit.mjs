#!/usr/bin/env node
// Film fit audit (P1-WP-12): German words run longer than English ones, so a translated film can push text out of
// its box or into other text. This script plays every English film (docs/concept/demos) and every German film
// (docs/concept/demos-de) through its whole timeline in 0.25 s steps, in both variants, and records at each step:
//   CLIP    text that runs past an overflow-clipping ancestor or the stage (a cut title);
//   BOX     text that runs past the painted card it sits in (background, border or shadow);
//   OVERLAP two visible, resting texts that overlap, one of them on top;
//   TIGHT   absolutely placed sibling columns whose texts touch;
//   COVER   text hidden under another element at two of three points (reported for a visual check only:
//           fades and window moves also hit it).
// Text in flight (scaled, blurred, below 0.9 opacity) and the end card (#end) are skipped. A finding fails only
// when the German film has it and the English film has not (same element path), so the approved English layout is
// the baseline. Fix a German finding with a rule in the film's DE-FIT CSS block. Run: just films-fit
import { chromium } from "@playwright/test";
import { createServer } from "node:http";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const siteRoot = fileURLToPath(new URL("..", import.meta.url));
const EN = join(siteRoot, "..", "docs", "concept", "demos");
const DE =
  process.env.FILMS_DE_DIR ??
  join(siteRoot, "..", "docs", "concept", "demos-de"); // FILMS_DE_DIR: test another copy
const FAIL = new Set(["CLIP", "BOX", "OVERLAP", "TIGHT"]);
const types = {
  html: "text/html",
  woff2: "font/woff2",
  svg: "image/svg+xml",
  png: "image/png",
  jpg: "image/jpeg",
};

const only = process.argv.slice(2);
const films = (
  only.length
    ? only
    : readdirSync(DE).filter((f) => existsSync(join(DE, f, "index.html")))
).sort();
if (films.length === 0) {
  console.error("film-fit-audit: no German films found");
  process.exit(1);
}

async function audit(browser, dir, film) {
  const server = createServer((q, r) => {
    const f = join(
      dir,
      decodeURIComponent(new URL(q.url, "http://x").pathname),
    );
    try {
      const body = readFileSync(f);
      r.writeHead(200, {
        "content-type": types[f.split(".").pop()] ?? "application/octet-stream",
      });
      r.end(body);
    } catch {
      r.writeHead(404);
      r.end();
    }
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const p = await browser.newPage({ viewport: { width: 1920, height: 1144 } });
  // The film script runs in a block, so its show(t), D and applyVariant are not global: expose them for the audit.
  await p.route("**/index.html*", async (route) => {
    const res = await route.fetch();
    const html = (await res.text()).replace(
      "window.READY = true;",
      'window.READY = true; window.__film = { show, D, applyVariant: typeof applyVariant === "function" ? applyVariant : null, TXT: typeof TXT !== "undefined" ? TXT : null };',
    );
    await route.fulfill({ response: res, body: html });
  });
  await p.goto(
    `http://127.0.0.1:${server.address().port}/${film}/index.html?rec=1`,
  );
  await p.waitForFunction(() => window.READY === true && window.__film);
  const issues = await p.evaluate(() => {
    const { show, D, applyVariant, TXT } = window.__film;
    const found = new Map();
    const variants =
      typeof applyVariant === "function" &&
      typeof TXT === "object" &&
      TXT.agency &&
      TXT.inhouse
        ? ["agency", "inhouse"]
        : [null];
    const stage = document.getElementById("stage");
    const visible = (el) => {
      for (let e = el; e && e !== stage; e = e.parentElement) {
        const s = getComputedStyle(e);
        if (
          s.display === "none" ||
          s.visibility === "hidden" ||
          parseFloat(s.opacity) < 0.9
        )
          return false;
        const bl = /blur\(([\d.]+)px\)/.exec(s.filter);
        if (bl && parseFloat(bl[1]) > 1) return false;
      }
      return true;
    };
    const textRects = (el) => {
      const out = [];
      for (const n of el.childNodes)
        if (n.nodeType === 3 && n.textContent.trim()) {
          const r = document.createRange();
          r.selectNodeContents(n);
          for (const x of r.getClientRects()) if (x.width > 0.5) out.push(x);
        }
      return out;
    };
    const clipOf = (el) => {
      for (let e = el.parentElement; e; e = e.parentElement) {
        const s = getComputedStyle(e);
        if (
          s.overflow !== "visible" ||
          s.overflowX !== "visible" ||
          e === stage
        )
          return e;
      }
      return stage;
    };
    const path = (el) => {
      const parts = [];
      for (let e = el; e && e !== stage; e = e.parentElement)
        parts.unshift(
          e.id ? "#" + e.id : [...e.parentElement.children].indexOf(e),
        );
      return parts.join(">");
    };
    const name = (el) =>
      (el.id ? "#" + el.id : "") +
      (el.className && typeof el.className === "string"
        ? "." + el.className.trim().split(/\s+/).join(".")
        : "");
    for (const v of variants) {
      if (v) applyVariant(v);
      for (let t = 0; t <= D; t += 0.25) {
        show(t);
        const items = [];
        for (const el of stage.querySelectorAll("*")) {
          const rs = textRects(el);
          if (!rs.length || !visible(el)) continue;
          const sc = stage.getBoundingClientRect().width / stage.offsetWidth;
          // Skip text that is scaled in flight (a zoom or a merge animation): only resting text counts.
          let k = 1;
          for (let e = el; e && e !== stage; e = e.parentElement) {
            const m = /scale\(([-\d.e]+)\)/.exec(e.style.transform);
            if (m) k *= parseFloat(m[1]);
          }
          const resting = Math.abs(k - 1) <= 0.05;
          // Overlap counts only the part of the text that is not clipped away by an ancestor (a scrolled chat, a window).
          let vis = { left: -1e9, top: -1e9, right: 1e9, bottom: 1e9 };
          for (let e = el.parentElement; e; e = e.parentElement) {
            const s = getComputedStyle(e);
            if (s.overflow !== "visible" || e === stage) {
              const c = e.getBoundingClientRect();
              vis = {
                left: Math.max(vis.left, c.left),
                top: Math.max(vis.top, c.top),
                right: Math.min(vis.right, c.right),
                bottom: Math.min(vis.bottom, c.bottom),
              };
            }
            if (e === stage) break;
          }
          for (const r of rs) {
            const q = {
              left: Math.max(r.left, vis.left),
              top: Math.max(r.top, vis.top),
              right: Math.min(r.right, vis.right),
              bottom: Math.min(r.bottom, vis.bottom),
            };
            if (resting && q.right - q.left > 1 && q.bottom - q.top > 1)
              items.push({ el, r: q });
          }
          const c = clipOf(el).getBoundingClientRect();
          for (const r of rs) {
            const over =
              Math.max(
                c.left - r.left,
                r.right - c.right,
                c.top - r.top,
                r.bottom - c.bottom,
              ) / sc;
            if (over > 2) {
              const k = "CLIP " + path(el);
              const prev = found.get(k);
              if (!prev || prev.px < over)
                found.set(k, {
                  t: +t.toFixed(2),
                  v,
                  px: Math.round(over),
                  text:
                    name(el) + ' "' + el.textContent.trim().slice(0, 60) + '"',
                });
            }
          }
        }
        // BOX: resting text runs past the painted card it sits in (nearest ancestor with a background, border or shadow).
        // COVER: resting text is hidden under another element (a prompt box, a window) at two of three points.
        for (const it of items) {
          const el = it.el;
          let box = null;
          for (
            let e = el.parentElement;
            e && e !== stage;
            e = e.parentElement
          ) {
            const s = getComputedStyle(e);
            const bg = s.backgroundColor;
            if (
              (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") ||
              parseFloat(s.borderLeftWidth) > 0 ||
              s.boxShadow !== "none" ||
              s.backgroundImage !== "none"
            ) {
              box = e;
              break;
            }
          }
          const sc = stage.getBoundingClientRect().width / stage.offsetWidth;
          if (box) {
            const c = box.getBoundingClientRect();
            const over =
              Math.max(c.left - it.r.left, it.r.right - c.right) / sc;
            if (over > 2) {
              const k = "BOX " + path(el);
              const prev = found.get(k);
              if (!prev || prev.px < over)
                found.set(k, {
                  t: +t.toFixed(2),
                  v,
                  px: Math.round(over),
                  text:
                    name(el) + ' "' + el.textContent.trim().slice(0, 60) + '"',
                });
            }
          }
          const y = (it.r.top + it.r.bottom) / 2;
          let hid = 0;
          for (const x of [
            it.r.left + 3,
            (it.r.left + it.r.right) / 2,
            it.r.right - 3,
          ]) {
            const e = document.elementFromPoint(x, y);
            if (
              e &&
              !el.contains(e) &&
              !e.contains(el) &&
              e !== document.documentElement
            )
              hid++;
          }
          if (hid >= 2) {
            const k = "COVER " + path(el);
            if (!found.has(k))
              found.set(k, {
                t: +t.toFixed(2),
                v,
                px: 0,
                text:
                  name(el) + ' "' + el.textContent.trim().slice(0, 60) + '"',
              });
          }
        }
        for (let i = 0; i < items.length; i++)
          for (let j = i + 1; j < items.length; j++) {
            const a = items[i],
              c = items[j];
            if (a.el === c.el || a.el.contains(c.el) || c.el.contains(a.el))
              continue;
            const ox =
                Math.min(a.r.right, c.r.right) - Math.max(a.r.left, c.r.left),
              oy =
                Math.min(a.r.bottom, c.r.bottom) - Math.max(a.r.top, c.r.top);
            // Absolutely placed columns (table cells, labels) that touch: text runs into the next column.
            const absA = getComputedStyle(a.el).position === "absolute",
              absC = getComputedStyle(c.el).position === "absolute";
            if (
              absA &&
              absC &&
              oy > 6 &&
              ox > -6 &&
              ox <= 3 &&
              a.el.parentElement === c.el.parentElement
            ) {
              const k = "TIGHT " + path(a.el) + " x " + path(c.el);
              const prev = found.get(k);
              if (!prev || prev.px < ox)
                found.set(k, {
                  t: +t.toFixed(2),
                  v,
                  px: Math.round(ox),
                  text:
                    '"' +
                    a.el.textContent.trim().slice(0, 40) +
                    '" x "' +
                    c.el.textContent.trim().slice(0, 40) +
                    '"',
                });
            }
            // Overlap matters only where one of the two texts is on top (not where a panel covers both).
            const ocx =
                (Math.max(a.r.left, c.r.left) +
                  Math.min(a.r.right, c.r.right)) /
                2,
              ocy =
                (Math.max(a.r.top, c.r.top) +
                  Math.min(a.r.bottom, c.r.bottom)) /
                2;
            const topEl =
              ox > 3 && oy > 3 ? document.elementFromPoint(ocx, ocy) : null;
            const seen = (x) => {
              const e = document.elementFromPoint(
                (x.r.left + x.r.right) / 2,
                (x.r.top + x.r.bottom) / 2,
              );
              return e && (x.el.contains(e) || e.contains(x.el));
            };
            const onTop =
              topEl &&
              (a.el.contains(topEl) ||
                c.el.contains(topEl) ||
                topEl.contains(a.el) ||
                topEl.contains(c.el)) &&
              seen(a) &&
              seen(c);
            if (ox > 3 && oy > 3 && onTop) {
              const k = "OVERLAP " + path(a.el) + " x " + path(c.el);
              const prev = found.get(k);
              if (!prev || prev.px < ox)
                found.set(k, {
                  t: +t.toFixed(2),
                  v,
                  px: Math.round(ox),
                  text:
                    '"' +
                    a.el.textContent.trim().slice(0, 40) +
                    '" x "' +
                    c.el.textContent.trim().slice(0, 40) +
                    '"',
                });
            }
          }
      }
    }
    return [...found].map(([k, x]) => ({ k, ...x }));
  });
  await p.close();
  server.close();
  return issues.filter((i) => !i.k.includes("#end"));
}

const browser = await chromium.launch({ channel: "chrome" });
let failures = 0;
for (const film of films) {
  const en = existsSync(join(EN, film, "index.html"))
    ? await audit(browser, EN, film)
    : [];
  const de = await audit(browser, DE, film);
  const enKeys = new Set(en.map((i) => i.k));
  const added = de.filter((i) => !enKeys.has(i.k));
  const fail = added.filter((i) => FAIL.has(i.k.split(" ")[0]));
  const look = added.filter((i) => !FAIL.has(i.k.split(" ")[0]));
  failures += fail.length;
  console.log(
    `${fail.length ? "FAIL" : "ok  "} ${film}: ${fail.length} German-only findings, ${look.length} to look at`,
  );
  for (const i of fail)
    console.log(`  ${i.k} | ${i.text} | t=${i.t} ${i.v ?? ""} ${i.px}px`);
  for (const i of look)
    console.log(`  look: ${i.k} | ${i.text} | t=${i.t} ${i.v ?? ""}`);
}
await browser.close();
console.log(
  failures
    ? `film-fit-audit: ${failures} German-only findings`
    : "film-fit-audit: no German-only findings",
);
process.exit(failures ? 1 : 0);
