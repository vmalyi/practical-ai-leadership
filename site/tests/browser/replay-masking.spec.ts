import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { type Page } from "@playwright/test";
import { analyticsOff, expect, liveRemote, test } from "./live-target";
import {
  CONSENT_COPY,
  CONSENT_COPY_DE,
  type ConsentCopy,
} from "../../components/analytics-consent-copy";

// Session replay proof on the legal pages: after Accept, the replay stream that posthog-js sends must not contain the
// three personal values of the imprint (street line, email address, W-IdNr). Replay requests (path /s/ on the PostHog
// host of the build) are answered here with a local 200 and never forwarded, so no replay data reaches PostHog. The
// bodies are decoded (gzip-js, base64 form, plain JSON, and gzip text nested inside the snapshot) and searched.
// The values are read from content/imprint.html at test time and never printed: a hit names only the value and the
// page. Zero replay requests, or a stream without a full snapshot, fails: an empty stream proves nothing.
// Needs a build with analytics on (NEXT_PUBLIC_PAL_* variables) like consent.spec.ts. It skips without them locally;
// against a live host (PAL_SITE_URL) the analytics values come from live-target.ts and absence is a failure.

const PAGES = [
  { path: "/imprint/", name: "imprint", control: "Content responsibility" },
  { path: "/privacy/", name: "privacy", control: "Website hosting" },
  // German legal pages (P1-WP-12): the same imprint values, German consent labels.
  {
    path: "/de/impressum/",
    name: "imprint-de",
    control: "Verbraucherstreitbeilegung",
  },
  {
    path: "/de/datenschutz/",
    name: "privacy-de",
    control: "Hosting der Website",
  },
] as const;
const CONFIGURED_HOST = new URL(
  process.env.NEXT_PUBLIC_PAL_POSTHOG_HOST ?? "https://eu.i.posthog.com",
).hostname;

test.use({
  userAgent:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
});

type ValueName = "street_address" | "email_address" | "w_idnr";

/** The three protected values, parsed from the imprint source. A missing value is an error, never a silent pass. */
function protectedValues(): Record<ValueName, string> {
  const html = readFileSync(
    new URL("../../content/imprint.html", import.meta.url),
    "utf8",
  );
  const text = (fragment: string) =>
    fragment
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim();
  const address = /<h2>[^<]*§ 5[^<]*<\/h2>\s*<p[^>]*>([\s\S]*?)<\/p>/.exec(
    html,
  );
  const street = address?.[1]
    .split(/<br\s*\/?>/)
    .map(text)
    .find((line) => /\d/.test(line) && !/^\d{5}\b/.test(line));
  const email = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/.exec(html)?.[0];
  const taxId = /<h2>[^<]*W-IdNr[^<]*<\/h2>\s*<p[^>]*>([^<]+)<\/p>/.exec(
    html,
  )?.[1];
  const found = {
    street_address: street,
    email_address: email,
    w_idnr: taxId === undefined ? undefined : text(taxId),
  };
  for (const [name, value] of Object.entries(found))
    if (!value) throw new Error(`content/imprint.html: no ${name} found`);
  return found as Record<ValueName, string>;
}

const collapse = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();
const strip = (s: string) => s.replace(/\s+/g, "").toLowerCase();

type Decoded = { texts: string[]; fullSnapshots: number; failures: number };

function looksGzipped(s: string): boolean {
  return s.length > 2 && s.charCodeAt(0) === 0x1f && s.charCodeAt(1) === 0x8b;
}

// Walks parsed JSON. Strings are kept; a string that is gzip bytes (posthog-js compresses snapshot data into a
// latin1 string with cv set) is gunzipped and walked again. Counts rrweb full snapshots (type 2 with data).
function walk(value: unknown, out: Decoded, depth = 0): void {
  if (depth > 40) return;
  if (typeof value === "string") {
    out.texts.push(value);
    if (looksGzipped(value)) {
      try {
        const inner = gunzipSync(Buffer.from(value, "latin1")).toString("utf8");
        out.texts.push(inner);
        try {
          walk(JSON.parse(inner), out, depth + 1);
        } catch {
          // Inner text is not JSON: it was already kept as text.
        }
      } catch {
        out.failures++;
      }
    }
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) walk(item, out, depth + 1);
    return;
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (record.type === 2 && "data" in record) out.fullSnapshots++;
    for (const item of Object.values(record)) walk(item, out, depth + 1);
  }
}

function decodeReplayBody(url: string, body: Buffer, out: Decoded): void {
  if (body.length === 0) return;
  const compression = new URL(url).searchParams.get("compression");
  let bytes = body;
  if (compression === "lz64") {
    out.failures++; // lz-string is not decodable here: the proof cannot be made, so it must fail.
    return;
  }
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) bytes = gunzipSync(bytes);
  else if (compression === "gzip-js" || compression === "gzip") {
    out.failures++; // Declared gzip but not gzip bytes.
    return;
  }
  let text = bytes.toString("utf8").trim();
  out.texts.push(text);
  if (text.startsWith("data=")) {
    const raw = decodeURIComponent(text.slice(5).split("&")[0]);
    const decoded = Buffer.from(raw, "base64");
    text =
      decoded[0] === 0x1f && decoded[1] === 0x8b
        ? gunzipSync(decoded).toString("utf8")
        : decoded.toString("utf8");
    out.texts.push(text);
  }
  try {
    walk(JSON.parse(text), out);
  } catch {
    out.failures++;
  }
}

function isPostHog(url: string): boolean {
  const host = new URL(url).hostname;
  return host === CONFIGURED_HOST || host.endsWith(".posthog.com");
}

test.beforeEach(() => {
  test.skip(
    analyticsOff !== null,
    `analytics off on this target: ${analyticsOff}`,
  );
});

async function banner(page: Page, copy: ConsentCopy) {
  test.skip(
    !liveRemote && !process.env.NEXT_PUBLIC_PAL_POSTHOG_TOKEN,
    "analytics build required (NEXT_PUBLIC_PAL_* variables)",
  );
  const panel = page.getByRole("complementary", {
    name: copy.region,
  });
  await panel.waitFor({ state: "visible", timeout: 15000 });
  return panel;
}

for (const { path, name, control } of PAGES) {
  test(`session replay carries no personal value from the imprint: ${path}`, async ({
    page,
  }) => {
    test.setTimeout(90000);
    const values = protectedValues();
    const replayBodies: { url: string; body: Buffer }[] = [];
    let otherPostHogRequests = 0;

    await page.addInitScript(() => {
      Object.defineProperty(Object.getPrototypeOf(navigator), "webdriver", {
        get: () => false,
      });
      localStorage.setItem("pal-internal-traffic", "1");
    });
    // Every PostHog request is answered here and never forwarded. The remote config answer switches replay on, so the
    // proof does not depend on the replay setting of the PostHog project; the recorder itself is the real one.
    await page.route(
      (url) => isPostHog(url.href),
      async (route) => {
        const request = route.request();
        const url = new URL(request.url());
        if (url.pathname.startsWith("/s/") && request.method() === "POST") {
          replayBodies.push({
            url: request.url(),
            body: request.postDataBuffer() ?? Buffer.alloc(0),
          });
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: '{"status":1}',
          });
          return;
        }
        otherPostHogRequests++;
        const isConfig =
          url.pathname.startsWith("/array/") ||
          url.pathname.startsWith("/flags") ||
          url.pathname.startsWith("/decide");
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: isConfig
            ? JSON.stringify({
                sessionRecording: { endpoint: "/s/" },
                supportedCompression: ["gzip", "gzip-js"],
              })
            : "{}",
        });
      },
    );

    await page.goto(path);
    const copy = path.startsWith("/de/") ? CONSENT_COPY_DE : CONSENT_COPY;
    const panel = await banner(page, copy);
    await panel.getByRole("button", { name: copy.accept }).click();
    await expect(panel).toBeHidden();

    // Scroll to the bottom in steps so the recorder sees the whole page.
    for (let step = 0; step < 4; step++) {
      await page.evaluate(() =>
        window.scrollTo(0, document.documentElement.scrollHeight),
      );
      await page.waitForTimeout(500);
    }
    await expect
      .poll(() => replayBodies.length, {
        message: `no session replay request (path /s/ on ${CONFIGURED_HOST}) arrived on ${path}: replay did not start, so masking is not proven`,
        timeout: 30000,
      })
      .toBeGreaterThan(0);
    // Let later flushes arrive too.
    await page.waitForTimeout(4000);

    const decoded: Decoded = { texts: [], fullSnapshots: 0, failures: 0 };
    for (const { url, body } of replayBodies)
      decodeReplayBody(url, body, decoded);
    const haystack = decoded.texts.join("\n");
    const variants = [(s: string) => s.toLowerCase(), collapse, strip] as const;
    const hits: Record<ValueName, number> = {
      street_address: 0,
      email_address: 0,
      w_idnr: 0,
    };
    for (const valueName of Object.keys(values) as ValueName[]) {
      for (const variant of variants) {
        const needle = variant(values[valueName]);
        const text = variant(haystack);
        let from = 0;
        for (;;) {
          const at = text.indexOf(needle, from);
          if (at === -1) break;
          hits[valueName]++;
          from = at + needle.length;
        }
      }
    }

    const decodedBytes = Buffer.byteLength(haystack, "utf8");
    mkdirSync("test-results/replay-masking", { recursive: true });
    writeFileSync(
      `test-results/replay-masking/${name}.json`,
      `${JSON.stringify(
        {
          page: path,
          target: liveRemote ? "live" : "local",
          replay_requests: replayBodies.length,
          other_posthog_requests: otherPostHogRequests,
          decoded_bytes: decodedBytes,
          full_snapshots: decoded.fullSnapshots,
          decode_failures: decoded.failures,
          hits_per_value_name: hits,
        },
        null,
        2,
      )}\n`,
    );

    expect(replayBodies.length, `no replay request on ${path}`).toBeGreaterThan(
      0,
    );
    expect(
      decoded.failures,
      `${decoded.failures} replay bodies on ${path} could not be decoded, so they were not checked`,
    ).toBe(0);
    expect(decodedBytes, `decoded replay is empty on ${path}`).toBeGreaterThan(
      0,
    );
    expect(
      decoded.fullSnapshots,
      `no full DOM snapshot in the replay on ${path}: masking is not proven`,
    ).toBeGreaterThan(0);
    // Positive control: an unmasked heading of the page is readable in the decoded stream, so a zero-hit result means
    // the decoder sees the page text and the values are masked, not that the stream is unreadable.
    expect(
      haystack.includes(control),
      `decoded replay on ${path} does not show the page's own heading: the decoder is not reading page text`,
    ).toBe(true);
    for (const valueName of Object.keys(hits) as ValueName[])
      expect(
        hits[valueName],
        `replay on ${path} contains the protected value "${valueName}"`,
      ).toBe(0);
  });
}
