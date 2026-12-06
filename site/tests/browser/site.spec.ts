import { type Frame, type Locator, type Page } from "@playwright/test";
import { expect, test } from "./live-target";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const { pages } = JSON.parse(
  readFileSync(new URL("../../content/pages.json", import.meta.url), "utf8"),
) as {
  pages: {
    id: string;
    name: string;
    address: string;
    designFile: string;
  }[];
};

test("the content file lists 16 pages", () => {
  expect(pages).toHaveLength(16);
});

for (const item of pages) {
  test(`${item.address} answers 200 and has one h1`, async ({ page }) => {
    const response = await page.goto(item.address);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    // Titles come from the page content (P1-WP-09 sets the final titles); here only a non-empty title.
    await expect(page).toHaveTitle(/\S/);
  });
}

for (const width of [320, 390, 768, 1280, 1440]) {
  test(`no horizontal overflow at ${width}px on all 16 pages`, async ({
    page,
  }) => {
    // 16 page loads with film iframes in one test: 30 s was too short on a busy machine.
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 800 });
    for (const item of pages) {
      await page.goto(item.address);
      const overflow = await page.evaluate(() => ({
        width: document.documentElement.clientWidth,
        scroll: document.documentElement.scrollWidth,
      }));
      expect(
        overflow.scroll,
        `${item.address} at ${width}`,
      ).toBeLessThanOrEqual(overflow.width);
    }
  });
}

// Words of the designed page's headings, read from the golden master.
const designDir = fileURLToPath(
  new URL("../../../docs/concept/design/", import.meta.url),
);
function designTexts(file: string, tag: "h2" | "summary"): string[] {
  const html = readFileSync(designDir + file, "utf8");
  const found: string[] = [];
  for (const match of html.matchAll(
    new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "g"),
  )) {
    const text = match[1]
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .replace(/&#39;|&apos;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (text) found.push(text);
  }
  return found;
}
const norm = (text: string) => text.replace(/\s+/g, " ").trim();

test.describe("keyboard use", () => {
  for (const item of pages) {
    test(`first Tab focuses the skip link on ${item.address}`, async ({
      page,
      isMobile,
      browserName,
    }) => {
      test.skip(isMobile, "no keyboard on the phone profile");
      await page.goto(item.address);
      // WebKit (Safari default) moves focus to links only with Option+Tab.
      await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
      const skip = page.locator("a.skip-link");
      await expect(skip).toBeFocused();
      await expect(skip).toHaveAttribute("href", "#main");
      await expect(page.locator("#main")).toHaveCount(1);
    });
  }

  for (const key of ["Enter", "Space"]) {
    test(`mobile menu opens with ${key}, shows links, Escape closes and returns focus`, async ({
      page,
      isMobile,
    }) => {
      test.skip(isMobile, "no keyboard on the phone profile");
      await page.setViewportSize({ width: 390, height: 800 });
      await page.goto("/");
      const button = page.locator("button.menu-btn");
      await expect(button).toBeVisible();
      await expect(button).toHaveAttribute("aria-expanded", "false");
      const controls = await button.getAttribute("aria-controls");
      expect(controls, "the Menu button needs aria-controls").toBeTruthy();
      const panel = page.locator(`[id="${controls}"]`);
      await expect(panel).toBeHidden();
      await button.focus();
      await page.keyboard.press(key);
      await expect(button).toHaveAttribute("aria-expanded", "true");
      await expect(panel).toBeVisible();
      const links = panel.locator("a");
      expect(await links.count()).toBeGreaterThanOrEqual(3);
      await expect(panel.getByRole("link", { name: "About" })).toBeVisible();
      await expect(
        panel.getByRole("link", { name: "Recruitment challenges" }),
      ).toBeVisible();
      await expect(panel.locator("a[data-booking]")).toHaveCount(1);
      await expect(panel.getByText("Resources")).toHaveCount(0);
      await page.keyboard.press("Escape");
      await expect(button).toHaveAttribute("aria-expanded", "false");
      await expect(panel).toBeHidden();
      await expect(button).toBeFocused();
    });
  }
});

test.describe("booking links", () => {
  for (const item of pages) {
    test(`booking links on ${item.address} point to calendar.app.google`, async ({
      page,
    }) => {
      await page.goto(item.address);
      const hrefs = await page
        .locator("a[data-booking]")
        .evaluateAll((links) =>
          links.map((link) => (link as HTMLAnchorElement).getAttribute("href")),
        );
      expect(hrefs.length).toBeGreaterThanOrEqual(2);
      for (const href of hrefs) {
        expect(href).toMatch(/^https:\/\/calendar\.app\.google\/[A-Za-z0-9]+$/);
      }
      expect(new Set(hrefs).size, "one booking link per page").toBe(1);
    });
  }
});

test.describe("content without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  for (const item of pages) {
    test(`${item.address} shows its text and real links`, async ({ page }) => {
      await page.goto(item.address);
      await expect(page.locator("h1")).toHaveCount(1);
      expect(norm(await page.locator("h1").innerText())).not.toBe("");
      const built = (await page.locator("h2").allTextContents()).map(norm);
      for (const heading of designTexts(item.designFile, "h2")) {
        expect(built, `h2 "${heading}"`).toContain(heading);
      }
      const summaries = (await page.locator("summary").allTextContents()).map(
        norm,
      );
      for (const summary of designTexts(item.designFile, "summary")) {
        expect(summaries, `FAQ summary "${summary}"`).toContain(summary);
      }
      const hrefs = await page
        .locator("a[data-booking]")
        .evaluateAll((links) =>
          links.map((link) => (link as HTMLAnchorElement).getAttribute("href")),
        );
      expect(hrefs.length).toBeGreaterThanOrEqual(2);
      for (const href of hrefs) {
        expect(href).toMatch(/^https:\/\/calendar\.app\.google\//);
      }
    });
  }
});

// Video tiles: home plus the 11 challenge pages (the list page has none).
const videoPages = pages.filter(
  (item) =>
    item.address === "/" ||
    (item.address.startsWith("/challenges/") &&
      item.address !== "/challenges/"),
);
test("the video test covers home and 11 challenge pages", () => {
  expect(videoPages).toHaveLength(12);
});

// The films are HTML animations in an iframe (?embed=1). Same origin, so the test reads the film's own
// elements: its pause button `#emb` shows "Pause" while it plays, and its time label `#tm` ("12.3 s")
// counts up. A click on a home demo tile announces a play; a film that autoplays after a tab switch announces none (window event "pal:video-play", once per tile); the hero films send none.
type Plays = { film: string; page: string }[];
const filmTime = (frame: Frame) =>
  frame.evaluate(() => ({
    button: document.getElementById("emb")?.textContent ?? "",
    seconds: parseFloat(document.getElementById("tm")?.textContent ?? "0"),
  }));

async function collectPlays(page: Page) {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    const w = window as unknown as { palPlays: Plays };
    w.palPlays = [];
    window.addEventListener("pal:video-play", (event) => {
      w.palPlays.push((event as CustomEvent).detail);
    });
  });
}
const plays = (page: Page) =>
  page.evaluate(() => (window as unknown as { palPlays: Plays }).palPlays);

async function expectFilmPlays(
  page: Page,
  slot: Locator,
  film: string,
  announced: boolean,
) {
  const iframe = slot.locator("iframe");
  await expect(iframe).toHaveCount(1);
  await iframe.scrollIntoViewIfNeeded();
  const frame = await (await iframe.elementHandle())!.contentFrame();
  expect(frame, "the iframe holds a document").not.toBeNull();
  await expect
    .poll(async () => (await filmTime(frame!)).button, { timeout: 15_000 })
    .toBe("Pause");
  const first = (await filmTime(frame!)).seconds;
  await expect
    .poll(async () => (await filmTime(frame!)).seconds, { timeout: 10_000 })
    .toBeGreaterThan(first + 0.5);
  await page.waitForTimeout(500);
  const own = (await plays(page)).filter((p) => p.film === film);
  if (announced) {
    expect(own, "one pal:video-play event for the tile click").toHaveLength(1);
    expect(own[0].page).toBe(new URL(page.url()).pathname);
  } else {
    expect(own, "the hero film sends no pal:video-play event").toHaveLength(0);
  }
  expect(await plays(page), "no other film announced").toHaveLength(
    announced ? 1 : 0,
  );
}

const videoMap = JSON.parse(
  readFileSync(
    new URL("../../content/video-map.json", import.meta.url),
    "utf8",
  ),
) as Record<
  string,
  { film: string; src: string } | { film: string; src: string }[]
>;

test.describe("hero film plays", () => {
  for (const item of videoPages) {
    test(`the hero film on ${item.address} plays on screen`, async ({
      page,
    }) => {
      test.setTimeout(120_000);
      const key =
        item.address === "/"
          ? "home"
          : item.address.replace(/^\/challenges\/|\/$/g, "");
      const entry = videoMap[key] as { film: string; src: string };
      await collectPlays(page);
      await page.goto(item.address);
      const slot = page.locator(".hero-demo.pal-video");
      await expect(slot).toHaveCount(1);
      await expect(slot).toHaveAttribute("data-video", entry.film);
      await expect(slot.locator("iframe")).toHaveAttribute("src", entry.src);
      await expectFilmPlays(page, slot, entry.film, false);
    });
  }
});

test.describe("home demo tiles", () => {
  const tiles = (videoMap["home-tiles"] as { film: string; src: string }[]).map(
    (tile, index) => ({ ...tile, index }),
  );
  test("the home page has 8 demo tiles", () => {
    expect(tiles).toHaveLength(8);
  });
  for (const tile of tiles) {
    // The first item's tile is a click-to-start tile. Every other item starts its film at once when the visitor switches to it.
    test(`demo tile ${tile.index + 1} (${tile.film}) ${tile.index === 0 ? "opens on a click" : "starts when its item opens"} and plays`, async ({
      page,
    }) => {
      test.setTimeout(120_000);
      await collectPlays(page);
      await page.goto("/");
      await expect(page.locator("a.ch-demo")).toHaveCount(8);
      // An analytics build shows the consent banner over the page bottom; rejecting it keeps the tile click clear.
      if (process.env.NEXT_PUBLIC_PAL_POSTHOG_TOKEN)
        await page
          .getByRole("button", { name: "Reject analytics" })
          .click({ timeout: 15_000 });
      const panel = page.locator(`#chp${tile.index}`);
      const link = panel.locator("a.ch-demo");
      await expect(link).toHaveAttribute("href", tile.src);
      await expect(link).toHaveAttribute("data-video", tile.film);
      const slot = panel.locator(".ch-demo[data-video]");
      if (tile.index === 0) {
        await link.scrollIntoViewIfNeeded();
        await link.click();
      } else {
        await expect(link, "no film before the switch").toBeVisible({
          visible: false,
        });
        await page.locator(`#cht${tile.index}`).click();
      }
      await expect(slot.locator("iframe")).toHaveAttribute("src", tile.src);
      await expect(slot.locator("a")).toHaveCount(0);
      // A click announces exactly one play; a switch that autoplays announces none.
      await expectFilmPlays(page, slot, tile.film, tile.index === 0);
      if (tile.index === 0) await expect(slot.locator("iframe")).toBeFocused();
    });
  }
  test("after the first switch every item starts its film at once, also the first item again", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await collectPlays(page);
    await page.goto("/");
    if (process.env.NEXT_PUBLIC_PAL_POSTHOG_TOKEN)
      await page
        .getByRole("button", { name: "Reject analytics" })
        .click({ timeout: 15_000 });
    await expect(
      page.locator("#chp0 a.ch-demo"),
      "the first tile waits for a click",
    ).toBeVisible();
    await expect(page.locator(".ch-demo.is-film")).toHaveCount(0);
    await page.locator("#cht1").click();
    await expect(page.locator("#chp1 .ch-demo.is-film iframe")).toHaveCount(1);
    await page.locator("#cht0").click();
    await expect(page.locator("#chp0 .ch-demo.is-film iframe")).toHaveCount(1);
    await expect(page.locator("#chp0 a.ch-demo")).toHaveCount(0);
    await page.locator("#cht1").click();
    const frame = await (await page
      .locator("#chp1 .ch-demo iframe")
      .elementHandle())!.contentFrame();
    await expect
      .poll(async () => (await filmTime(frame!)).button, { timeout: 15_000 })
      .toBe("Pause");
    expect(await plays(page), "switch autoplay sends no event").toHaveLength(0);
  });
});

// Feedback round (7 Dec): footer links open the page at its top, hero film size, hero lead paragraphs.
test.describe("navigation and hero feedback", () => {
  test("a footer link opens the next page at its top, without a scroll animation", async ({
    page,
  }) => {
    await page.goto("/");
    if (process.env.NEXT_PUBLIC_PAL_POSTHOG_TOKEN)
      await page
        .getByRole("button", { name: "Reject analytics" })
        .click({ timeout: 15_000 });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(500);
    await page
      .getByRole("navigation", { name: "Footer" })
      .getByRole("link", { name: "About" })
      .click();
    await expect(page).toHaveURL(/\/about\/$/);
    // Smooth scrolling would still be moving here; the new page must already stand at the top.
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await page.waitForTimeout(600);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test("the hero film is at least 20 percent wider than before (642 px) at 1280 and 1440", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile === true, "desktop widths only");
    for (const width of [1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const address of ["/", "/challenges/candidate-outreach/"]) {
        await page.goto(address);
        const box = await page.locator(".hero-demo.pal-video").boundingBox();
        expect(box!.width, `${address} at ${width}`).toBeGreaterThanOrEqual(
          642 * 1.2,
        );
        expect(box!.width, `${address} at ${width}`).toBeLessThanOrEqual(
          642 * 1.3,
        );
      }
    }
  });

  test("the hero subheader is one paragraph per sentence on home and the 11 challenge pages", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    for (const item of videoPages) {
      await page.goto(item.address);
      const texts = await page
        .locator(".hero .lead-group > p.lead")
        .allInnerTexts();
      expect(texts.length, item.address).toBeGreaterThanOrEqual(2);
      for (const text of texts)
        expect(text.match(/[.!?]\s+[A-Z]/g) ?? [], text).toHaveLength(0);
    }
  });

  test("the film is not selectable and shows a plain cursor", async ({
    page,
  }) => {
    await page.goto("/");
    const frame = await (await page
      .locator(".hero-demo iframe")
      .elementHandle())!.contentFrame();
    const style = await frame!.evaluate(() => {
      const stage = getComputedStyle(document.getElementById("stage")!);
      const button = getComputedStyle(document.getElementById("emb")!);
      return {
        select: stage.userSelect,
        cursor: stage.cursor,
        button: button.cursor,
      };
    });
    expect(style).toEqual({
      select: "none",
      cursor: "default",
      button: "pointer",
    });
  });
});
