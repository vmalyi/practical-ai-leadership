// finalize and validate, through real git worktrees, fake cf binaries and a local site server. No network.
import assert from "node:assert/strict";
import { readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { BROWSER_CHECK_IDS, PRODUCTION_ORIGIN, analyticsCheckIds } from "../scripts/release-contract.mjs";
import {
  OPS,
  freshEnvironment,
  latestAttemptDir,
  nodeScript,
  runStageFlow,
  writeEvidence,
  writeGate,
  writePostDeploy,
  writePreflight,
} from "./helpers.mjs";
import { run, startSite } from "./site-fixture.mjs";

const STAGE_ORIGIN = "https://staging.practical-ai-leadership.com";
const gateDir = (f) => join(f.worktree, "ops/releases/gates-production");
const clearGates = (f) => {
  for (const name of readdirSync(gateDir(f))) if (name.endsWith(".txt")) rmSync(join(gateDir(f), name));
};
const readJson = (f, path) => JSON.parse(readFileSync(join(f.worktree, path), "utf8"));
const writeJson = (f, path, value) => writeFileSync(join(f.worktree, path), `${JSON.stringify(value, null, 2)}\n`);
const cli = (f, args) => nodeScript(f, "release-evidence.mjs", args);
const refused = (result, pattern) => {
  assert.equal(result.status, 1, `expected a refusal\n${result.stdout}${result.stderr}`);
  assert.match(result.stderr, pattern);
};

// Runs the real verifier (from this checkout) against a local server, with the attempt record of the fixture worktree.
async function verifyFor(f, environment, attemptRecord, stagePass) {
  const site = await startSite({ environment });
  const out = join(f.worktree, `ops/releases/${environment}-verification`);
  try {
    const args = [join(OPS, "scripts/verify_environment.mjs"), environment, join(f.worktree, attemptRecord), "--base-url", site.url, "--out-dir", out];
    if (stagePass) args.push("--stage-pass", stagePass.manifest, stagePass.digest);
    const result = await run("node", args);
    assert.equal(JSON.parse(result.stdout).status, "AWAITING_MANUAL_EVIDENCE");
    const draftPath = `ops/releases/${environment}-verification/${readdirSync(out).sort().at(-1)}`;
    // The local base URL stands in for the release host; a real run records the real host.
    const draft = readJson(f, draftPath);
    draft.base_url = environment === "production" ? PRODUCTION_ORIGIN : STAGE_ORIGIN;
    writeJson(f, draftPath, draft);
    return draftPath;
  } finally {
    await site.close();
  }
}

// Manual evidence files for one run. `later` keeps their timestamps after the draft.
function manualFiles(f, environment, { firstErrors = [] } = {}) {
  const evidence = writeEvidence(f, `manual-${environment}-${f.counter++}.txt`, "observed by hand\n");
  const item = (id) => ({ id, viewport: "1280x800", status: "PASS", checked_at: new Date().toISOString(), evidence: evidence.path, evidence_sha256: evidence.sha256 });
  const identity = { schema_version: 1, environment, commit: f.sha };
  const dir = "ops/releases/evidence";
  writeJson(f, `${dir}/browser-${environment}.json`, { ...identity, browser_checks: BROWSER_CHECK_IDS.map(item) });
  writeJson(f, `${dir}/analytics-${environment}.json`, { ...identity, analytics_checks: analyticsCheckIds(environment).map(item) });
  writeJson(f, `${dir}/first-error-${environment}.json`, {
    ...identity,
    attempts: firstErrors.map((entry) => ({ summary: "upload failed", resolution: "new preflight, upload repeated", evidence: evidence.path, evidence_sha256: evidence.sha256, status: "resolved", ...entry })),
  });
  return { dir, evidence };
}

function finalizeArgs(f, environment, draft, snapshot, out) {
  const dir = "ops/releases/evidence";
  return [
    "finalize", "--draft", draft, "--browser", `${dir}/browser-${environment}.json`, "--analytics", `${dir}/analytics-${environment}.json`,
    "--first-error", `${dir}/first-error-${environment}.json`, "--cloudflare-snapshot", snapshot, "--out", out,
  ];
}
const freshSnapshot = (f, environment, attemptRecord) =>
  writePostDeploy(f, environment, readJson(f, attemptRecord).components.site.version_id).slice(f.worktree.length + 1);
const validateArgs = (f, environment, manifest, commit = f.sha) => ["validate", "--manifest", manifest, "--environment", environment, "--commit", commit];

async function stageScenario(f) {
  const stage = runStageFlow(f);
  const draft = await verifyFor(f, "staging", stage.recordPath);
  manualFiles(f, "staging");
  const snapshot = freshSnapshot(f, "staging", stage.recordPath);
  return { stage, draft, snapshot, out: "ops/releases/staging-evidence.json" };
}

test("Stage: finalize writes a PASS manifest that validate accepts", async () => {
  const f = freshEnvironment();
  const s = await stageScenario(f);
  const done = cli(f, finalizeArgs(f, "staging", s.draft, s.snapshot, s.out));
  assert.equal(done.status, 0, done.stderr);
  assert.equal(JSON.parse(done.stdout).status, "PASS");
  const manifest = readJson(f, s.out);
  assert.equal(manifest.verdict, "PASS");
  assert.equal(manifest.stage_pass, null);
  assert.equal(manifest.command_checks.length, 10);
  assert.equal(cli(f, validateArgs(f, "staging", s.out)).status, 0);
  // never overwrites
  assert.equal(cli(f, finalizeArgs(f, "staging", s.draft, s.snapshot, s.out)).status, 1);
});

test("validate refuses a manifest edited after finalization, another commit, a non-PASS check and an empty set", async () => {
  const f = freshEnvironment();
  const s = await stageScenario(f);
  assert.equal(cli(f, finalizeArgs(f, "staging", s.draft, s.snapshot, s.out)).status, 0);
  const edit = (name, change) => {
    const manifest = readJson(f, s.out);
    change(manifest);
    writeJson(f, `ops/releases/${name}.json`, manifest);
    return `ops/releases/${name}.json`;
  };
  refused(cli(f, validateArgs(f, "staging", s.out, "b".repeat(40))), /another commit/);
  refused(cli(f, validateArgs(f, "production", s.out)), /not production/);
  refused(cli(f, validateArgs(f, "staging", edit("m-verdict", (m) => (m.verdict = "AWAITING_MANUAL_EVIDENCE")))), /not PASS/);
  refused(cli(f, validateArgs(f, "staging", edit("m-cmd", (m) => (m.command_checks[0].status = "FAIL")))), /differ from the draft/);
  refused(cli(f, validateArgs(f, "staging", edit("m-browser", (m) => (m.browser_checks[0].status = "FAIL")))), /not PASS/);
  refused(cli(f, validateArgs(f, "staging", edit("m-empty", (m) => (m.browser_checks = [])))), /empty/);
  refused(cli(f, validateArgs(f, "staging", edit("m-short", (m) => m.analytics_checks.pop()))), /IDs are wrong/);
  refused(cli(f, validateArgs(f, "staging", edit("m-ledger", (m) => (m.first_errors = [{ attempt_id: "ghost" }])))), /not a failed or interrupted/);
  refused(cli(f, validateArgs(f, "staging", edit("m-stage", (m) => (m.stage_pass = { path: "x", sha256: "0".repeat(64) })))), /no Stage PASS binding/);
  // changed evidence breaks the digest
  const evidence = join(f.worktree, readJson(f, s.out).browser_checks[0].evidence);
  writeFileSync(evidence, "changed\n");
  refused(cli(f, validateArgs(f, "staging", s.out)), /digest is wrong/);
});

test("finalize refuses a draft that is not AWAITING_MANUAL_EVIDENCE, a local base URL and stale evidence", async () => {
  const f = freshEnvironment();
  const s = await stageScenario(f);
  const args = (draft) => finalizeArgs(f, "staging", draft, s.snapshot, `ops/releases/out-${Math.random()}.json`);
  const failing = readJson(f, s.draft);
  failing.verdict = "FAIL";
  failing.checks[0].status = "FAIL";
  writeJson(f, "ops/releases/draft-fail.json", failing);
  refused(cli(f, args("ops/releases/draft-fail.json")), /not AWAITING_MANUAL_EVIDENCE/);
  const local = readJson(f, s.draft);
  local.base_url = "http://127.0.0.1:9";
  writeJson(f, "ops/releases/draft-local.json", local);
  refused(cli(f, args("ops/releases/draft-local.json")), /ran against http:\/\/127\.0\.0\.1:9/);
  const stale = readJson(f, s.draft);
  stale.commit = "c".repeat(40);
  writeJson(f, "ops/releases/draft-stale.json", stale);
  refused(cli(f, args("ops/releases/draft-stale.json")), /another commit/);
  const wrongCommitManual = readJson(f, "ops/releases/evidence/browser-staging.json");
  writeJson(f, "ops/releases/evidence/browser-staging.json", { ...wrongCommitManual, commit: "d".repeat(40) });
  refused(cli(f, args(s.draft)), /another commit \(stale evidence\)/);
  writeJson(f, "ops/releases/evidence/browser-staging.json", { ...wrongCommitManual, browser_checks: [] });
  refused(cli(f, args(s.draft)), /empty/);
});

test("finalize refuses a stale Cloudflare snapshot: another Worker version, or older than the draft", async () => {
  const f = freshEnvironment();
  const s = await stageScenario(f);
  const other = writePostDeploy(f, "staging", "another-version").slice(f.worktree.length + 1);
  refused(cli(f, finalizeArgs(f, "staging", s.draft, other, s.out)), /another Worker version/);
  const old = readJson(f, s.snapshot);
  old.observed_at = new Date(Date.parse(readJson(f, s.draft).generated_at) - 5000).toISOString();
  writeJson(f, "ops/releases/old-snapshot.json", old);
  refused(cli(f, finalizeArgs(f, "staging", s.draft, "ops/releases/old-snapshot.json", s.out)), /older than the command draft/);
  assert.equal(cli(f, finalizeArgs(f, "staging", s.draft, s.snapshot, s.out)).status, 0);
});

test("first errors: a failed attempt must be listed once as resolved; unresolved, missing, unknown and an empty ledger are refused", async () => {
  const f = freshEnvironment();
  const fail = join(f.worktree, "site/cloudflare-deploy/node_modules/.bin/fail-deploy");
  writeFileSync(fail, "1");
  assert.equal(f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "staging") }).status, 1);
  rmSync(fail);
  const ledgerRows = readFileSync(join(f.worktree, "ops/releases/staging-deployment-attempts.jsonl"), "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line));
  const failedId = ledgerRows.find(({ status }) => status === "FAILED").attempt_id;
  const stage = runStageFlow(f);
  const draft = await verifyFor(f, "staging", stage.recordPath);
  const snapshot = freshSnapshot(f, "staging", stage.recordPath);
  const out = (n) => `ops/releases/fe-${n}.json`;
  const attempt = (over) => [{ attempt_id: failedId, ...over }];

  manualFiles(f, "staging", { firstErrors: [] });
  refused(cli(f, finalizeArgs(f, "staging", draft, snapshot, out(1))), new RegExp(`${failedId} is not in the first-error evidence`));
  manualFiles(f, "staging", { firstErrors: attempt({ status: "unresolved" }) });
  refused(cli(f, finalizeArgs(f, "staging", draft, snapshot, out(2))), /is unresolved/);
  manualFiles(f, "staging", { firstErrors: [...attempt({}), ...attempt({})] });
  refused(cli(f, finalizeArgs(f, "staging", draft, snapshot, out(3))), /twice/);
  manualFiles(f, "staging", { firstErrors: [...attempt({}), { attempt_id: stage.recordPath.split("/").at(-2) }] });
  refused(cli(f, finalizeArgs(f, "staging", draft, snapshot, out(4))), /not a failed or interrupted/);
  manualFiles(f, "staging", { firstErrors: attempt({ resolution: "" }) });
  refused(cli(f, finalizeArgs(f, "staging", draft, snapshot, out(5))), /needs a summary and a resolution/);
  manualFiles(f, "staging", { firstErrors: attempt({}) });
  assert.equal(cli(f, finalizeArgs(f, "staging", draft, snapshot, out(6))).status, 0);
  assert.equal(cli(f, validateArgs(f, "staging", out(6))).status, 0);

  writeFileSync(join(f.worktree, "ops/releases/empty-ledger.jsonl"), "");
  refused(cli(f, [...finalizeArgs(f, "staging", draft, snapshot, out(7)), "--ledger", "ops/releases/empty-ledger.jsonl"]), /empty/);
});

async function productionScenario(f, { gate = true } = {}) {
  const stage = runStageFlow(f);
  writeGate(f);
  const deploy = f.deploy("production", {
    PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "production"),
    PAL_STAGE_PASS_MANIFEST: stage.manifest,
    PAL_STAGE_PASS_SHA256: stage.digest,
  });
  assert.equal(deploy.status, 0, deploy.stdout + deploy.stderr);
  const attemptDir = latestAttemptDir(f, "production");
  const recordPath = `${attemptDir.slice(f.worktree.length + 1)}/release-attempt.json`;
  const version = readJson(f, recordPath).components.site.version_id;
  const identity = nodeScript(f, "record_cloudflare_identity.mjs", [
    recordPath, writePostDeploy(f, "production", version), "ops/releases/production-cloudflare-identities.jsonl", "ops/releases/production-deployment-attempts.jsonl",
  ]);
  assert.equal(identity.status, 0, identity.stderr);
  const stagePass = { manifest: stage.manifest, digest: stage.digest };
  const draft = await verifyFor(f, "production", recordPath, stagePass);
  manualFiles(f, "production");
  return { stage, stagePass, recordPath, draft, snapshot: freshSnapshot(f, "production", recordPath), out: "ops/releases/production-evidence.json" };
}

test("production: PASS needs the gate texts and the Stage PASS binding; validate refuses without them", async () => {
  const f = freshEnvironment();
  const s = await productionScenario(f);
  const args = finalizeArgs(f, "production", s.draft, s.snapshot, s.out);
  const draft = readJson(f, s.draft);
  assert.equal(draft.stage_pass.sha256, s.stage.digest);

  rmSync(join(gateDir(f), "written-go.txt"));
  refused(cli(f, args), /written gate text .*written-go\.txt \(missing or empty\)/);
  writeFileSync(join(gateDir(f), "written-go.txt"), "   \n");
  refused(cli(f, args), /missing or empty/);
  writeGate(f);
  const done = cli(f, args);
  assert.equal(done.status, 0, done.stderr);
  const manifest = readJson(f, s.out);
  assert.equal(manifest.environment, "production");
  assert.equal(manifest.stage_pass.sha256, s.stage.digest);
  assert.deepEqual(manifest.gates.map(({ id }) => id), ["written-go"]);
  assert.equal(manifest.analytics_checks.length, 7);
  assert.equal(cli(f, validateArgs(f, "production", s.out)).status, 0);

  // a gate text changed or removed after finalization
  writeFileSync(join(gateDir(f), "written-go.txt"), "another text\n");
  refused(cli(f, validateArgs(f, "production", s.out)), /gate texts changed/);
  rmSync(join(gateDir(f), "written-go.txt"));
  refused(cli(f, validateArgs(f, "production", s.out)), /missing or empty/);
  writeGate(f);
  assert.equal(cli(f, validateArgs(f, "production", s.out)).status, 0);

  // no Stage PASS binding
  const unbound = readJson(f, s.out);
  unbound.stage_pass = null;
  writeJson(f, "ops/releases/unbound.json", unbound);
  refused(cli(f, validateArgs(f, "production", "ops/releases/unbound.json")), /not bound to a Stage PASS manifest/);
  // the Stage manifest changed on disk
  writeFileSync(s.stage.manifest, `${readFileSync(s.stage.manifest, "utf8")} `);
  refused(cli(f, validateArgs(f, "production", s.out)), /Stage PASS manifest digest is wrong/);
});

test("production: a draft made without the Stage PASS manifest cannot be finalized", async () => {
  const f = freshEnvironment();
  const s = await productionScenario(f);
  const draft = readJson(f, s.draft);
  draft.stage_pass = null;
  writeJson(f, "ops/releases/draft-unbound.json", draft);
  refused(cli(f, finalizeArgs(f, "production", "ops/releases/draft-unbound.json", s.snapshot, s.out)), /not bound to a Stage PASS manifest/);
});
