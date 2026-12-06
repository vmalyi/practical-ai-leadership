// Design rule (Viktor): the hero shows headline, video and button in the first screen.
// Checked on the 12 video pages at 1280 x 800 and 1440 x 900.
import { expect, test } from "./live-target";
import { readFileSync } from "node:fs";

const pages = JSON.parse(
  readFileSync(new URL("../../content/pages.json", import.meta.url), "utf8"),
).pages as { address: string }[];
const videoPages = pages.filter(
  (p) =>
    p.address === "/" ||
    (p.address.startsWith("/challenges/") && p.address !== "/challenges/"),
);

for (const [width, height] of [
  [1280, 800],
  [1440, 900],
]) {
  test(`hero headline, video and button in the first screen at ${width}x${height}`, async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "desktop sizes only");
    test.setTimeout(120_000);
    expect(videoPages).toHaveLength(12);
    await page.setViewportSize({ width, height });
    for (const item of videoPages) {
      await page.goto(item.address);
      const box = await page.evaluate(() => {
        const bottom = (selector: string) =>
          document.querySelector(selector)!.getBoundingClientRect().bottom;
        return {
          h1: bottom(".hero h1"),
          video: bottom(".hero .pal-video"),
          button: bottom(".hero .button"),
        };
      });
      for (const [part, value] of Object.entries(box)) {
        expect(value, `${item.address}: hero ${part}`).toBeLessThanOrEqual(
          height,
        );
      }
    }
  });
}
