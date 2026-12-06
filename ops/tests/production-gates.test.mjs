import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { freshEnvironment, nodeScript, runStageFlow, sha256, writeEvidence, writeGate, writePreflight } from "./helpers.mjs";

const refused = (result, pattern) => {
  assert.notEqual(result.status, 0, `expected a refusal\n${result.stdout}`);
  assert.match(result.stdout + result.stderr, pattern);
};
const productionRun = (f, stage, overrides = {}) =>
  f.deploy("production", {
    PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "production"),
    PAL_STAGE_PASS_MANIFEST: stage.manifest,
    PAL_STAGE_PASS_SHA256: stage.digest,
    ...overrides,
  });
const noProductionAttempt = (f) =>
  assert.ok(!existsSync(join(f.worktree, "ops/releases/production-deployment-attempts.jsonl")), "no attempt may exist");

test("production without the written-go gate text is refused", () => {
  const f = freshEnvironment();
  const stage = runStageFlow(f);
  refused(productionRun(f, stage), /written gate text .*written-go\.txt/);
  noProductionAttempt(f);
});

test("production with an empty gate text is refused", () => {
  const f = freshEnvironment();
  const stage = runStageFlow(f);
  writeGate(f, "written-go", "  \n");
  refused(productionRun(f, stage), /missing or empty/);
  noProductionAttempt(f);
});

test("production without a Stage PASS manifest is refused", () => {
  const f = freshEnvironment();
  runStageFlow(f);
  writeGate(f);
  refused(
    f.deploy("production", { PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "production") }),
    /Stage PASS manifest and its SHA-256 are required/,
  );
  noProductionAttempt(f);
});

test("production with a wrong manifest SHA-256 is refused", () => {
  const f = freshEnvironment();
  const stage = runStageFlow(f);
  writeGate(f);
  refused(productionRun(f, stage, { PAL_STAGE_PASS_SHA256: sha256("not the manifest") }), /manifest digest is wrong/);
  refused(productionRun(f, stage, { PAL_STAGE_PASS_SHA256: "abc" }), /required/);
  noProductionAttempt(f);
});

test("a manifest edited after the fact (even with a fresh digest) is refused: another commit", () => {
  const f = freshEnvironment();
  const stage = runStageFlow(f);
  writeGate(f);
  const manifest = JSON.parse(readFileSync(stage.manifest, "utf8"));
  manifest.build_commit = "b".repeat(40);
  const text = `${JSON.stringify(manifest, null, 2)}\n`;
  writeFileSync(stage.manifest, text);
  refused(productionRun(f, stage, { PAL_STAGE_PASS_SHA256: sha256(text) }), /another commit/);
  noProductionAttempt(f);
});

test("a manifest with zero checks is refused, never read as PASS", () => {
  const f = freshEnvironment();
  const stage = runStageFlow(f);
  writeGate(f);
  const manifest = JSON.parse(readFileSync(stage.manifest, "utf8"));
  manifest.checks = [];
  const text = `${JSON.stringify(manifest)}\n`;
  writeFileSync(stage.manifest, text);
  refused(productionRun(f, stage, { PAL_STAGE_PASS_SHA256: sha256(text) }), /lists no checks/);
});

test("changed check evidence breaks the Stage manifest", () => {
  const f = freshEnvironment();
  const stage = runStageFlow(f);
  writeGate(f);
  writeFileSync(join(f.worktree, "ops/releases/evidence/check-0.txt"), "tampered\n");
  refused(productionRun(f, stage), /evidence digest is wrong/);
});

test("a Stage manifest cannot be made from zero checks, a failing check or an unrecorded identity", () => {
  const f = freshEnvironment();
  const stage = runStageFlow(f);
  writeEvidence(f, "empty.json", "[]");
  refused(
    nodeScript(f, "stage-pass-manifest.mjs", ["create", stage.recordPath, "ops/releases/evidence/empty.json", "ops/releases/x1.json"]),
    /empty PASS/,
  );
  writeEvidence(f, "failing.json", JSON.stringify([{ id: "c", status: "FAIL", evidence: "ops/releases/evidence/check-0.txt" }]));
  refused(
    nodeScript(f, "stage-pass-manifest.mjs", ["create", stage.recordPath, "ops/releases/evidence/failing.json", "ops/releases/x2.json"]),
    /not PASS: c/,
  );
  const g = freshEnvironment();
  const preflight = writePreflight(g, "staging");
  assert.equal(g.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: preflight }).status, 0);
  writeEvidence(g, "one.json", JSON.stringify([{ id: "c", status: "PASS", evidence: "ops/releases/evidence/one.json" }]));
  const attempt = `ops/releases/deployment-attempts/staging/${
    (spawnLs(g))
  }/release-attempt.json`;
  refused(nodeScript(g, "stage-pass-manifest.mjs", ["create", attempt, "ops/releases/evidence/one.json", "ops/releases/x3.json"]), /identity is not recorded/);
});

function spawnLs(f) {
  return readdirSync(join(f.worktree, "ops/releases/deployment-attempts/staging"))[0];
}

test("a Stage deploy refuses a Stage manifest argument", () => {
  const f = freshEnvironment();
  const result = f.deploy("staging", {
    PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "staging"),
    PAL_STAGE_PASS_MANIFEST: "ops/releases/none.json",
    PAL_STAGE_PASS_SHA256: "a".repeat(64),
  });
  refused(result, /takes no Stage manifest/);
});
