import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const content = JSON.parse(
  readFileSync(new URL("../content/pages.json", import.meta.url), "utf8"),
);

test("pages.json lists 16 unique addresses that start and end with a slash", () => {
  assert.equal(content.pages.length, 16);
  const addresses = content.pages.map((page) => page.address);
  assert.equal(new Set(addresses).size, 16);
  for (const address of addresses) {
    assert.match(address, /^\/(.*\/)?$/, address);
  }
});

test("every page has an id, name, design file and breadcrumb", () => {
  for (const page of content.pages) {
    assert.ok(page.id && page.name && page.designFile, page.address);
    assert.ok(Array.isArray(page.breadcrumb), page.address);
  }
  assert.equal(new Set(content.pages.map((page) => page.id)).size, 16);
  assert.deepEqual(
    content.pages.find((page) => page.address === "/").breadcrumb,
    [],
  );
});

// P1-WP-12: /de/ is the German home page now; the old /de/imprint/ goes to the German imprint.
test("the 3 old addresses redirect with 301 to a listed page", () => {
  assert.equal(content.redirects.length, 3);
  const addresses = new Set(
    content.pages.flatMap((page) => [page.address, page.addressDe]),
  );
  for (const redirect of content.redirects) {
    assert.equal(redirect.status, 301);
    assert.ok(addresses.has(redirect.to), redirect.to);
    assert.ok(!addresses.has(redirect.from), redirect.from);
  }
});
