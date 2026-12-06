import { expect, test } from "@playwright/test";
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

test.describe("video play", () => {
  for (const item of videoPages) {
    test(`every video tile on ${item.address} plays in place`, async ({
      page,
    }) => {
      test.setTimeout(180_000);
      await page.goto(item.address);
      const total = await page.locator("a[data-video]").count();
      test.skip(total === 0, "MP4 files from P1-WP-05 not delivered yet");
      if (item.address === "/") {
        expect(total, "home: hero film + 8 demo tiles").toBe(9);
      } else {
        expect(total, "one film per challenge page").toBe(1);
      }
      for (let index = 0; index < total; index++) {
        await test.step(`tile ${index + 1} of ${total}`, async () => {
          await page.goto(item.address);
          await page.evaluate(() => {
            const w = window as unknown as { palPlays: number };
            w.palPlays = 0;
            window.addEventListener(
              "pal:video-play",
              () => {
                w.palPlays += 1;
              },
              true,
            );
          });
          const tile = page.locator("a[data-video]").nth(index);
          if (!(await tile.isVisible())) {
            // Home demo tiles sit in tab panels; open the tile's panel first.
            const panelId = await tile.evaluate(
              (node) => node.closest("[role=tabpanel]")?.id ?? "",
            );
            expect(panelId, "hidden tile needs a tab panel").not.toBe("");
            await page
              .locator(`[role=tab][aria-controls="${panelId}"]`)
              .click();
          }
          await tile.scrollIntoViewIfNeeded();
          await tile.click();
          const video = page.locator("video").first();
          await expect(video).toBeVisible({ timeout: 10_000 });
          await expect
            .poll(
              () =>
                video.evaluate(
                  (node) => (node as HTMLVideoElement).currentTime,
                ),
              {
                timeout: 10_000,
              },
            )
            .toBeGreaterThan(0.5);
          expect(
            await page.evaluate(
              () => (window as unknown as { palPlays: number }).palPlays,
            ),
            "one pal:video-play event",
          ).toBe(1);
        });
      }
    });
  }
});
