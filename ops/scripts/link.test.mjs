import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildLink, buildCommentLink, PAGES } from "./link.mjs";
import { checkText } from "./link-check.mjs";

const CHECK = fileURLToPath(new URL("./link-check.mjs", import.meta.url));
const LINK = fileURLToPath(new URL("./link.mjs", import.meta.url));
const run = (script, ...args) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
const dir = mkdtempSync(join(tmpdir(), "pal-link-"));
const file = (name, text) => {
  const path = join(dir, name);
  mkdirSync(join(path, ".."), { recursive: true });
  writeFileSync(path, text);
  return path;
};

test("helper prints a tagged link", () => {
  assert.equal(
    buildLink({ source: "linkedin", medium: "post", campaign: "ai-screening-launch" }),
    "https://practical-ai-leadership.com/?utm_source=linkedin&utm_medium=post&utm_campaign=ai-screening-launch",
  );
  assert.equal(
    buildLink({ source: "email", medium: "sequence", campaign: "post-call", content: "cta", path: "/challenges/candidate-outreach/" }),
    "https://practical-ai-leadership.com/challenges/candidate-outreach/?utm_source=email&utm_medium=sequence&utm_campaign=post-call&utm_content=cta",
  );
});

test("helper command line prints one link and exits 0", () => {
  const result = run(LINK, "directory", "listing", "product-hunt", "-", "/about/");
  assert.equal(result.status, 0);
  assert.equal(result.stdout.trim(), "https://practical-ai-leadership.com/about/?utm_source=directory&utm_medium=listing&utm_campaign=product-hunt");
});

test("helper rejects a bad source, medium or campaign", () => {
  assert.throws(() => buildLink({ source: "registry", medium: "post", campaign: "x" }), /utm_source/);
  assert.throws(() => buildLink({ source: "linkedin", medium: "other", campaign: "x" }), /utm_medium/);
  assert.throws(() => buildLink({ source: "linkedin", medium: "post", campaign: "Bad Name" }), /utm_campaign/);
  assert.equal(run(LINK, "other", "post", "x").status, 1);
});

test("helper rejects a path that is not a page", () => {
  assert.throws(() => buildLink({ source: "linkedin", medium: "post", campaign: "x", path: "/blog/" }), /not a page/);
  assert.throws(() => buildLink({ source: "linkedin", medium: "post", campaign: "x", path: "/about" }), /not a page/);
  assert.equal(PAGES.length, 16);
});

test("comment link carries the post tag", () => {
  const link = buildCommentLink({ post: "https://www.linkedin.com/feed/update/urn:li:activity:7526704212634914816/", campaign: "ai-hiring" });
  assert.ok(link.endsWith("utm_source=linkedin&utm_medium=comment&utm_campaign=ai-hiring&utm_content=a7526704212634914816"));
  assert.throws(() => buildLink({ source: "linkedin", medium: "comment", campaign: "x" }), /names its post/);
  assert.equal(run(LINK, "--comment", "https://example.com/x", "ai-hiring").status, 1);
});

test("checker passes a good text", () => {
  const good = buildLink({ source: "linkedin", medium: "post", campaign: "launch", path: "/challenges/" });
  const path = file("good.md", `See ${good}.\nMail hello@practical-ai-leadership.com\n[practical-ai-leadership.com](${good})\n`);
  const result = run(CHECK, path);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /2 practical-ai-leadership.com links, all tagged/);
});

test("checker fails an untagged link and prints file and line", () => {
  const path = file("bad.md", "first line\nRead https://practical-ai-leadership.com/about/ now\n");
  const result = run(CHECK, path);
  assert.equal(result.status, 1);
  assert.match(result.stderr, new RegExp(`${path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}:2:`));
  assert.match(result.stderr, /untagged/);
  assert.equal(checkText("practical-ai-leadership.com/about/").findings.length, 1);
});

test("checker fails an extra key, a bad value, www and an unknown path", () => {
  const tags = "utm_source=linkedin&utm_medium=post&utm_campaign=x";
  const base = "https://practical-ai-leadership.com";
  for (const key of ["gclid=1", "fbclid=2", "utm_term=ai"]) {
    const { findings } = checkText(`${base}/?${tags}&${key}`);
    assert.equal(findings.length, 1, key);
    assert.match(findings[0].problem, /not allowed/);
  }
  assert.equal(checkText(`${base}/?utm_source=registry&utm_medium=post&utm_campaign=x`).findings.length, 1);
  assert.equal(checkText(`${base}/blog/?${tags}`).findings.length, 1);
  assert.equal(checkText(`${base}/about?${tags}`).findings.length, 1);
  assert.equal(checkText(`https://www.practical-ai-leadership.com/?${tags}`).findings.length, 1);
  assert.equal(checkText(`${base}/?${tags}`).findings.length, 0);
});

test("links between pages stay untagged only in files of the site", () => {
  const text = "<a href=\"https://practical-ai-leadership.com/about/\">About</a>\n";
  const inside = run(CHECK, file("site/src/page.html", text));
  assert.equal(inside.status, 0, inside.stderr);
  assert.match(inside.stdout, /stay untagged by rule/);
  const outside = run(CHECK, file("posts/post.md", text));
  assert.equal(outside.status, 1);
});

test("checker without files is an error", () => {
  assert.equal(run(CHECK).status, 2);
});
