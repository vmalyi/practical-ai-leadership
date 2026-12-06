import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { freshEnvironment, git, writePreflight } from "./helpers.mjs";

const refused = (result, pattern) => {
  assert.notEqual(result.status, 0, `expected a refusal, got exit 0\n${result.stdout}`);
  if (pattern) assert.match(result.stdout + result.stderr, pattern);
};

test("no environment argument is refused", () => {
  const f = freshEnvironment();
  const result = f.deploy(undefined);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /usage/);
});

test("an unknown environment name is refused, there is no default to production", () => {
  const f = freshEnvironment();
  assert.equal(f.deploy("prod").status, 2);
  assert.equal(f.deploy("").status, 2);
});

test("a dirty tree is refused (untracked and tracked changes)", () => {
  const f = freshEnvironment();
  const preflight = writePreflight(f, "staging");
  writeFileSync(join(f.worktree, "stray.txt"), "x");
  refused(f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: preflight }), /disallowed dirty path: stray\.txt/);
  git(f.worktree, "clean", "-fdq", "stray.txt");
  writeFileSync(join(f.worktree, "site/package.stub"), "changed\n");
  refused(f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: preflight }), /dirty path: site\/package\.stub/);
});

test("a build SHA that is not HEAD is refused", () => {
  const f = freshEnvironment();
  const preflight = writePreflight(f, "staging");
  refused(
    f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: preflight, PAL_BUILD_COMMIT: "a".repeat(40) }),
    /HEAD differs from build_commit/,
  );
});

test("a SHA that is not the pushed origin/main is refused", () => {
  const f = freshEnvironment();
  const preflight = writePreflight(f, "staging");
  writeFileSync(join(f.clone, "newer.txt"), "x");
  git(f.clone, "add", "newer.txt");
  git(f.clone, "commit", "-q", "-m", "newer");
  git(f.clone, "push", "-q", "origin", "HEAD:main");
  refused(f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: preflight }), /origin\/main differs from build_commit/);
});

test("a commit that was never pushed is refused", () => {
  const f = freshEnvironment();
  const preflight = writePreflight(f, "staging");
  writeFileSync(join(f.worktree, "local.txt"), "x");
  git(f.worktree, "add", "local.txt");
  git(f.worktree, "commit", "-q", "-m", "local only");
  const local = git(f.worktree, "rev-parse", "HEAD");
  refused(
    f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: preflight, PAL_BUILD_COMMIT: local }),
    /origin\/main differs from build_commit/,
  );
});

test("the main checkout (not a linked worktree) is refused", () => {
  const f = freshEnvironment();
  const preflight = writePreflight(f, "staging");
  refused(
    f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: preflight }, f.clone),
    /linked worktree/,
  );
});

test("a worktree on a branch (not detached) is refused", () => {
  const f = freshEnvironment();
  const preflight = writePreflight(f, "staging");
  git(f.worktree, "checkout", "-q", "-b", "side");
  refused(f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: preflight }), /detached/);
});

test("a missing build SHA is refused", () => {
  const f = freshEnvironment();
  const preflight = writePreflight(f, "staging");
  refused(f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: preflight, PAL_BUILD_COMMIT: "" }), /PAL_BUILD_COMMIT/);
});
