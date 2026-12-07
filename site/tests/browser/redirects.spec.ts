import { expect, test } from "./live-target";
import { readFileSync } from "node:fs";

// The 3 old addresses of the previous site answer 301 to their new page, with and without the closing "/"
// (6 forms); "/" and "/de/" (the German home page since P1-WP-12) answer 200. Locally the static server honours public/_redirects. For a live run set
// PAL_SITE_URL (for example https://staging.practical-ai-leadership.com). The config then sets baseURL, and the `request`
// fixture from live-target.ts sends the optional Cloudflare Access service-token headers (only if set) only when the target is the Stage host.

const { redirects } = JSON.parse(
  readFileSync(new URL("../../content/pages.json", import.meta.url), "utf8"),
) as { redirects: { from: string; to: string; status: number }[] };

test("the content file lists the 3 old addresses", () => {
  expect(redirects).toHaveLength(3);
});

const forms = redirects.flatMap((item) => [
  { from: item.from, to: item.to, status: item.status },
  { from: item.from.replace(/\/$/, ""), to: item.to, status: item.status },
]);

test("6 redirect forms are checked", () => {
  expect(forms).toHaveLength(6);
  expect(new Set(forms.map((form) => form.from)).size).toBe(6);
});

for (const form of forms) {
  test(`${form.from} answers ${form.status} to ${form.to}`, async ({
    request,
    baseURL,
  }) => {
    const base = baseURL ?? "";
    const response = await request.get(new URL(form.from, base).toString(), {
      maxRedirects: 0,
    });
    expect(response.status()).toBe(form.status);
    const location = response.headers()["location"] ?? "";
    expect(new URL(location, base).pathname).toBe(form.to);
  });
}

for (const home of ["/", "/de/"])
  test(`${home} answers 200 with a home page`, async ({ request, baseURL }) => {
    const base = baseURL ?? "";
    const response = await request.get(new URL(home, base).toString(), {
      maxRedirects: 0,
    });
    expect(response.status()).toBe(200);
  });
