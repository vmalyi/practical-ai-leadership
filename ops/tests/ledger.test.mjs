import assert from "node:assert/strict";
import { readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { freshEnvironment, writePreflight } from "./helpers.mjs";

const ledgerPath = (f) => join(f.worktree, "ops/releases/staging-deployment-attempts.jsonl");
const rows = (f) => readFileSync(ledgerPath(f), "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line));
const failSwitch = (f) => join(f.worktree, "site/cloudflare-deploy/node_modules/.bin/fail-deploy");
const attemptDirs = (f) => readdirSync(join(f.worktree, "ops/releases/deployment-attempts/staging"));

test("the attempt ledger is append-only: a failed attempt stays when the next one runs", () => {
  const f = freshEnvironment();
  writeFileSync(failSwitch(f), "1");
  const first = f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "staging") });
  assert.equal(first.status, 1);
  const afterFirst = readFileSync(ledgerPath(f), "utf8");
  assert.deepEqual(rows(f).map(({ status }) => status), ["STARTED", "FAILED"]);
  assert.equal(rows(f)[1].first_error_id, rows(f)[1].attempt_id);
  const firstDir = attemptDirs(f)[0];

  rmSync(failSwitch(f));
  const second = f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "staging") });
  assert.equal(second.status, 0, second.stdout + second.stderr);
  const afterSecond = readFileSync(ledgerPath(f), "utf8");
  assert.ok(afterSecond.startsWith(afterFirst), "the first rows are byte-identical");
  assert.deepEqual(rows(f).map(({ status }) => status), ["STARTED", "FAILED", "STARTED", "UPLOADED_PENDING_IDENTITY"]);
  assert.equal(attemptDirs(f).length, 2);
  const failedRecord = JSON.parse(readFileSync(join(f.worktree, "ops/releases/deployment-attempts/staging", firstDir, "release-attempt.json"), "utf8"));
  assert.equal(failedRecord.components.site.status, "failed");
});

test("after a partial attempt, the same preflight is refused: a new preflight is required", () => {
  const f = freshEnvironment();
  writeFileSync(failSwitch(f), "1");
  const preflight = writePreflight(f, "staging");
  assert.equal(f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: preflight }).status, 1);
  rmSync(failSwitch(f));
  const before = readFileSync(ledgerPath(f), "utf8");
  const again = f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: preflight });
  assert.notEqual(again.status, 0);
  assert.match(again.stderr, /take a new Cloudflare preflight/);
  assert.equal(readFileSync(ledgerPath(f), "utf8"), before);
  assert.equal(attemptDirs(f).length, 1);
});

test("a preflight older than the partial attempt is refused even when it is fresh enough", () => {
  const f = freshEnvironment();
  const old = writePreflight(f, "staging", { name: "old" });
  writeFileSync(failSwitch(f), "1");
  assert.equal(f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: old }).status, 1);
  const older = writePreflight(f, "staging", { name: "older", observedAt: new Date(Date.now() - 20_000).toISOString() });
  rmSync(failSwitch(f));
  const result = f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: older });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /take a new Cloudflare preflight/);
});

test("an edited event copy is found and stops the next attempt", () => {
  const f = freshEnvironment();
  assert.equal(f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "staging") }).status, 0);
  const row = rows(f)[0];
  writeFileSync(join(f.worktree, row.record_path), "{}\n");
  const result = f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "staging") });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /event copy was changed/);
});

test("an upload that prints no version ID is recorded as failed", () => {
  const f = freshEnvironment();
  writeFileSync(
    join(f.worktree, "site/cloudflare-deploy/node_modules/.bin/cf"),
    "#!/bin/sh\necho uploaded without an id\n",
    { mode: 0o755 },
  );
  const result = f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "staging") });
  // The token check also uses a fake in ops/cf-cli, so the guard chain reaches the upload.
  assert.equal(result.status, 1);
  assert.equal(rows(f).at(-1).status, "FAILED");
});
