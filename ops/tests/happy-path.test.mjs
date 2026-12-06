import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import {
  TOKENS,
  freshEnvironment,
  latestAttemptDir,
  runStageFlow,
  writeGate,
  writePostDeploy,
  writePreflight,
  nodeScript,
} from "./helpers.mjs";

const lines = (path) => readFileSync(path, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line));

test("Stage, identity record, PASS manifest, then production: the whole guard chain passes and leaks no token", () => {
  const f = freshEnvironment();
  const stage = runStageFlow(f);
  assert.match(stage.digest, /^[0-9a-f]{64}$/);
  const stageLedger = lines(join(f.worktree, "ops/releases/staging-deployment-attempts.jsonl"));
  assert.deepEqual(
    stageLedger.map(({ status }) => status),
    ["STARTED", "UPLOADED_PENDING_IDENTITY", "IDENTITY_RECORDED"],
  );

  writeGate(f);
  const preflight = writePreflight(f, "production");
  const production = f.deploy("production", {
    PAL_CLOUDFLARE_PREFLIGHT: preflight,
    PAL_STAGE_PASS_MANIFEST: stage.manifest,
    PAL_STAGE_PASS_SHA256: stage.digest,
  });
  assert.equal(production.status, 0, production.stdout + production.stderr);
  const attempt = latestAttemptDir(f, "production");
  const record = JSON.parse(readFileSync(join(attempt, "release-attempt.json"), "utf8"));
  assert.equal(record.components.site.worker, "pal-site-production");
  assert.equal(record.components.site.status, "uploaded_pending_identity");
  assert.match(readFileSync(join(attempt, "site-deploy.log"), "utf8"), /headers production/);

  // The production identity: the four GitHub Pages records go, mail stays byte-identical.
  const post = writePostDeploy(f, "production", record.components.site.version_id);
  const identity = nodeScript(f, "record_cloudflare_identity.mjs", [
    `${attempt.slice(f.worktree.length + 1)}/release-attempt.json`,
    post,
    "ops/releases/production-cloudflare-identities.jsonl",
    "ops/releases/production-deployment-attempts.jsonl",
  ]);
  assert.equal(identity.status, 0, identity.stderr);

  // Never a token value in output, ledgers, attempt folders or evidence.
  const all = [stage.created.stdout, production.stdout, production.stderr].join("\n");
  const grep = spawnSync(
    "grep",
    ["-r", "-l", "-e", TOKENS.staging, "-e", TOKENS.production, "-e", TOKENS.read, join(f.worktree, "ops/releases")],
    { encoding: "utf8" },
  );
  assert.equal(grep.status, 1, `a token value was written to: ${grep.stdout}`);
  for (const token of Object.values(TOKENS)) assert.ok(!all.includes(token));
});

test("the happy-path run leaves the fake Cloudflare tool call log free of token values", () => {
  const f = freshEnvironment();
  runStageFlow(f);
  const calls = f.fakeCalls() + f.fakeCalls("site/cloudflare-deploy");
  assert.ok(calls.includes("accounts tokens verify"), "the token ID check ran");
  assert.ok(calls.includes("deploy --mode staging"), "the upload ran with the Stage mode");
  for (const token of Object.values(TOKENS)) assert.ok(!calls.includes(token));
});

test("a Stage deploy does not touch production resources", () => {
  const f = freshEnvironment();
  runStageFlow(f);
  assert.ok(!existsSync(join(f.worktree, "ops/releases/production-deployment-attempts.jsonl")));
  assert.ok(!f.fakeCalls("site/cloudflare-deploy").includes("production"));
});
