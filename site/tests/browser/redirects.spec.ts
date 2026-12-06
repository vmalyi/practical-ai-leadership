import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

// The 4 old addresses of the previous site answer 301 to their new page, with and without the closing "/"
// (8 forms); "/" itself answers 200. Locally the static server honours public/_redirects. For a live run set
// PAL_SITE_URL (for example https://staging.practical-ai-leadership.com). The Cloudflare Access service-token headers
// (CF_ACCESS_CLIENT_ID, CF_ACCESS_CLIENT_SECRET) are sent only when the target is the Stage host.

const STAGE_HOST = "staging.practical-ai-leadership.com";

const { redirects } = JSON.parse(
  readFileSync(new URL("../../content/pages.json", import.meta.url), "utf8"),
) as { redirects: { from: string; to: string; status: number }[] };

const liveBase = process.env.PAL_SITE_URL;

function accessHeaders(base: string): Record<string, string> {
  const id = process.env.CF_ACCESS_CLIENT_ID;
  const secret = process.env.CF_ACCESS_CLIENT_SECRET;
  if (new URL(base).host !== STAGE_HOST || !id || !secret) return {};
  return { "CF-Access-Client-Id": id, "CF-Access-Client-Secret": secret };
}

test("the content file lists the 4 old addresses", () => {
  expect(redirects).toHaveLength(4);
});

const forms = redirects.flatMap((item) => [
  { from: item.from, to: item.to, status: item.status },
  { from: item.from.replace(/\/$/, ""), to: item.to, status: item.status },
]);

test("8 redirect forms are checked", () => {
  expect(forms).toHaveLength(8);
  expect(new Set(forms.map((form) => form.from)).size).toBe(8);
});

for (const form of forms) {
  test(`${form.from} answers ${form.status} to ${form.to}`, async ({
    request,
    baseURL,
  }) => {
    const base = liveBase ?? baseURL ?? "";
    const response = await request.get(new URL(form.from, base).toString(), {
      maxRedirects: 0,
      headers: accessHeaders(base),
    });
    expect(response.status()).toBe(form.status);
    const location = response.headers()["location"] ?? "";
    expect(new URL(location, base).pathname).toBe(form.to);
  });
}

test("/ answers 200 with the new home page", async ({ request, baseURL }) => {
  const base = liveBase ?? baseURL ?? "";
  const response = await request.get(new URL("/", base).toString(), {
    maxRedirects: 0,
    headers: accessHeaders(base),
  });
  expect(response.status()).toBe(200);
});
