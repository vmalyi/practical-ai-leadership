#!/usr/bin/env node
// Finalize and validate the release evidence of one environment (section 5 of the live verification skill).
//
//   node release-evidence.mjs finalize --draft <command draft> --browser <browser.json> --analytics <analytics.json>
//        --first-error <first-error.json> --cloudflare-snapshot <post-deploy snapshot> --out <manifest>
//        [--ledger <attempt ledger>]
//   node release-evidence.mjs validate --manifest <manifest> --environment <staging|production> --commit <full sha>
//
// Run from the worktree root (evidence paths are relative to it). Schemas: ops/releases/EVIDENCE-SCHEMAS.md.
// finalize writes a manifest only when everything is closed; the manifest verdict is then PASS. validate re-reads every
// referenced file and refuses a missing gate text, a stale SHA or Cloudflare version, an unresolved attempt, a missing
// Stage PASS binding on production and any check that is not PASS.
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { evidenceSha256, validateDnsAndMailTransition, validatePostDeploySnapshot, validatePreflightSnapshot } from "./cloudflare-evidence.mjs";
import {
  BROWSER_CHECK_IDS,
  COMMAND_CHECK_IDS,
  ENVIRONMENTS,
  PRODUCTION_GATES,
  analyticsCheckIds,
  isDigest,
  isFullSha,
} from "./release-contract.mjs";
import { readLedger } from "./release-state.mjs";
import { validateManifest as validateStagePass } from "./stage-pass-manifest.mjs";
import { releaseOrigin } from "./verify_environment.mjs";

const MAX_SNAPSHOT_AGE_SECONDS = 300;
const FUTURE_SLACK_MS = 30_000;

const fail = (message) => {
  throw new Error(message);
};
const readJson = (path, label) => {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    return fail(`${label} cannot be read: ${error.message}`);
  }
};
const reference = (path) => ({ path, sha256: evidenceSha256(readFileSync(path)) });
const verifyReference = (ref, label) => {
  if (typeof ref?.path !== "string" || !ref.path || !isDigest(ref.sha256)) fail(`${label} reference is invalid`);
  if (!existsSync(ref.path)) fail(`${label} file is missing: ${ref.path}`);
  if (evidenceSha256(readFileSync(ref.path)) !== ref.sha256) fail(`${label} digest is wrong (the file changed)`);
};
const time = (value, label) => {
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString() !== value) fail(`${label} timestamp is invalid`);
  return parsed;
};
const sameIds = (items, ids, label) => {
  if (!Array.isArray(items) || items.length === 0) fail(`${label} is empty: refusing an empty set`);
  const found = items.map(({ id }) => id);
  const missing = ids.filter((id) => !found.includes(id));
  const extra = found.filter((id, index) => !ids.includes(id) || found.indexOf(id) !== index);
  if (missing.length || extra.length)
    fail(`${label} IDs are wrong (missing: ${missing.join(", ") || "none"}; unknown or repeated: ${extra.join(", ") || "none"})`);
};
const identity = (file, { environment, commit }, label) => {
  if (file?.schema_version !== 1) fail(`${label} has no schema_version 1`);
  if (file.environment !== environment) fail(`${label} is for ${file.environment}, not ${environment}`);
  if (file.commit !== commit) fail(`${label} is for another commit (stale evidence)`);
};

// Manual items: {id, [viewport], status: "PASS", checked_at, evidence, evidence_sha256}.
function checkManualItems(items, ids, label, { viewport, now, notBefore }) {
  sameIds(items, ids, label);
  for (const item of items) {
    if (item.status !== "PASS") fail(`${label} ${item.id} is ${item.status}, not PASS`);
    if (viewport && (typeof item.viewport !== "string" || !item.viewport)) fail(`${label} ${item.id} names no viewport`);
    const checkedAt = time(item.checked_at, `${label} ${item.id}`);
    if (checkedAt > now + FUTURE_SLACK_MS) fail(`${label} ${item.id} is future-dated`);
    if (checkedAt < notBefore) fail(`${label} ${item.id} is older than the command draft (evidence of an earlier run)`);
    verifyReference({ path: item.evidence, sha256: item.evidence_sha256 }, `${label} ${item.id} evidence`);
  }
}

function productionGates() {
  const gates = [];
  for (const id of PRODUCTION_GATES) {
    const path = join("ops/releases/gates-production", `${id}.txt`);
    if (!existsSync(path) || !statSync(path).isFile() || readFileSync(path, "utf8").trim().length === 0)
      fail(`production needs Viktor's written gate text in ${path} (missing or empty)`);
    gates.push({ id, ...reference(path) });
  }
  return gates;
}

// Every attempt of this environment and commit that did not end in IDENTITY_RECORDED needs a first-error entry.
function checkFirstErrors(firstError, ledgerPath, { environment, commit, attemptId }) {
  identity(firstError, { environment, commit }, "first-error evidence");
  const rows = readLedger(ledgerPath);
  if (rows.length === 0) fail("the attempt ledger is empty: refusing an empty set");
  const latest = new Map();
  for (const row of rows) if (row.environment === environment && row.commit === commit) latest.set(row.attempt_id, row);
  if (latest.get(attemptId)?.status !== "IDENTITY_RECORDED") fail(`attempt ${attemptId} is not IDENTITY_RECORDED in the ledger`);
  const required = [...latest.values()].filter(({ status }) => status !== "IDENTITY_RECORDED").map(({ attempt_id: id }) => id);
  const entries = firstError.attempts;
  if (!Array.isArray(entries)) fail("first-error evidence has no attempts array");
  const listed = entries.map((entry) => entry.attempt_id);
  if (new Set(listed).size !== listed.length) fail("first-error evidence lists an attempt twice");
  for (const id of required) if (!listed.includes(id)) fail(`failed or interrupted attempt ${id} is not in the first-error evidence`);
  for (const entry of entries) {
    if (!required.includes(entry.attempt_id)) fail(`first-error entry ${entry.attempt_id} is not a failed or interrupted attempt of this build`);
    if (entry.status === "unresolved") fail(`attempt ${entry.attempt_id} is unresolved`);
    if (entry.status !== "resolved") fail(`attempt ${entry.attempt_id} has status ${entry.status}, expected resolved or unresolved`);
    if (typeof entry.summary !== "string" || !entry.summary || typeof entry.resolution !== "string" || !entry.resolution)
      fail(`resolved attempt ${entry.attempt_id} needs a summary and a resolution`);
    verifyReference({ path: entry.evidence, sha256: entry.evidence_sha256 }, `first-error ${entry.attempt_id} evidence`);
  }
  return { ledger: reference(ledgerPath), attempts: entries };
}

function checkSnapshot(snapshotPath, record, { environment, draft, now, finalizedAt }) {
  const snapshot = readJson(snapshotPath, "Cloudflare snapshot");
  const options = { baseDirectory: ".", now, maxObservationAgeSeconds: MAX_SNAPSHOT_AGE_SECONDS, skipObservationFreshness: true };
  validatePostDeploySnapshot(snapshot, options);
  if (snapshot.environment !== environment) fail("the Cloudflare snapshot is for another environment");
  if (snapshot.site.version_id !== record.components?.site?.version_id)
    fail("the Cloudflare snapshot serves another Worker version than the attempt uploaded (stale)");
  const observed = time(snapshot.observed_at, "Cloudflare snapshot");
  if (observed < Date.parse(draft.generated_at)) fail("the Cloudflare snapshot is older than the command draft: take a fresh one");
  if (finalizedAt - observed > MAX_SNAPSHOT_AGE_SECONDS * 1000) fail("the Cloudflare snapshot is stale at finalization");
  verifyReference(record.preflight, "attempt preflight");
  const preflight = readJson(record.preflight.path, "preflight");
  validateDnsAndMailTransition(preflight, snapshot, options);
  return { ...reference(snapshotPath), observed_at: snapshot.observed_at, version_id: snapshot.site.version_id, deployment_id: snapshot.site.deployment_id };
}

export function validateRelease(manifest, { environment, commit, now = Date.now() }) {
  if (!ENVIRONMENTS.includes(environment)) fail("environment must be staging or production");
  if (!isFullSha(commit)) fail("a full commit SHA is required");
  if (manifest?.kind !== "release_evidence" || manifest.schema_version !== 1) fail("this is not a release evidence manifest");
  if (manifest.environment !== environment) fail(`the manifest is for ${manifest.environment}, not ${environment}`);
  if (manifest.commit !== commit) fail("the manifest is for another commit (stale SHA)");
  if (manifest.verdict !== "PASS") fail(`the manifest verdict is ${manifest.verdict}, not PASS`);

  verifyReference(manifest.attempt, "attempt record");
  const record = readJson(manifest.attempt.path, "attempt record");
  if (record.environment !== environment || record.commit !== commit || record.attempt_id !== manifest.attempt_id)
    fail("the attempt record differs from the manifest (stale SHA or another attempt)");
  if (record.identity_status !== "RECORDED_FROM_CLOUDFLARE_READ") fail("the attempt has no recorded Cloudflare identity");

  verifyReference(manifest.draft, "command draft");
  const draft = readJson(manifest.draft.path, "command draft");
  if (draft.kind !== "command_draft" || draft.schema_version !== 1) fail("the draft is not a command draft");
  identity(draft, { environment, commit }, "command draft");
  if (draft.attempt_id !== manifest.attempt_id || draft.attempt_record?.sha256 !== manifest.attempt.sha256)
    fail("the command draft belongs to another attempt");
  if (draft.base_url !== releaseOrigin(environment)) fail(`the command draft ran against ${draft.base_url}, not ${releaseOrigin(environment)}`);
  sameIds(draft.checks, COMMAND_CHECK_IDS, "command checks");
  for (const check of draft.checks) {
    if (check.status !== "PASS") fail(`command check ${check.id} is ${check.status}, not PASS`);
    if (!Array.isArray(check.observations) || check.observations.length === 0) fail(`command check ${check.id} has no observation`);
  }
  if (JSON.stringify(manifest.command_checks) !== JSON.stringify(draft.checks)) fail("the manifest command checks differ from the draft");
  const generatedAt = time(draft.generated_at, "command draft");

  const finalizedAt = time(manifest.finalized_at, "manifest");
  if (finalizedAt > now + FUTURE_SLACK_MS) fail("the manifest is future-dated");
  const manual = { now, notBefore: generatedAt };
  checkManualItems(manifest.browser_checks, BROWSER_CHECK_IDS, "browser checks", { ...manual, viewport: true });
  checkManualItems(manifest.analytics_checks, analyticsCheckIds(environment), "analytics checks", manual);

  verifyReference(manifest.cloudflare, "Cloudflare snapshot");
  const cloudflare = checkSnapshot(manifest.cloudflare.path, record, { environment, draft, now, finalizedAt });
  if (cloudflare.sha256 !== manifest.cloudflare.sha256 || cloudflare.version_id !== manifest.cloudflare.version_id)
    fail("the manifest Cloudflare identity differs from its snapshot");

  verifyReference(manifest.ledger, "attempt ledger");
  const errors = checkFirstErrors(
    { schema_version: 1, environment, commit, attempts: manifest.first_errors },
    manifest.ledger.path,
    { environment, commit, attemptId: manifest.attempt_id },
  );
  if (errors.ledger.sha256 !== manifest.ledger.sha256) fail("the attempt ledger changed after finalization");

  if (environment === "production") {
    const gates = productionGates();
    if (JSON.stringify(gates) !== JSON.stringify(manifest.gates)) fail("the production gate texts changed or differ from the manifest");
    if (!manifest.stage_pass) fail("the production manifest is not bound to a Stage PASS manifest");
    verifyReference(manifest.stage_pass, "Stage PASS manifest");
    validateStagePass(readJson(manifest.stage_pass.path, "Stage PASS manifest"), { expectedCommit: commit });
    if (JSON.stringify(draft.stage_pass) !== JSON.stringify(manifest.stage_pass))
      fail("the command draft was run against another Stage PASS manifest");
  } else if (manifest.stage_pass !== null || (manifest.gates ?? []).length !== 0) fail("a Stage manifest takes no Stage PASS binding and no gate texts");
  return manifest;
}

export function finalizeRelease({ draftPath, browserPath, analyticsPath, firstErrorPath, snapshotPath, ledgerPath, now = Date.now() }) {
  const draft = readJson(draftPath, "command draft");
  const { environment, commit } = draft;
  if (draft.kind !== "command_draft" || !ENVIRONMENTS.includes(environment) || !isFullSha(commit)) fail("the draft is not a command draft");
  if (draft.verdict !== "AWAITING_MANUAL_EVIDENCE") fail(`the draft verdict is ${draft.verdict}, not AWAITING_MANUAL_EVIDENCE`);
  const browser = readJson(browserPath, "browser evidence");
  const analytics = readJson(analyticsPath, "analytics evidence");
  identity(browser, { environment, commit }, "browser evidence");
  identity(analytics, { environment, commit }, "analytics evidence");
  const manifest = {
    schema_version: 1,
    kind: "release_evidence",
    environment,
    commit,
    attempt_id: draft.attempt_id,
    verdict: "PASS",
    finalized_at: new Date(now).toISOString(),
    attempt: reference(draft.attempt_record.path),
    draft: reference(draftPath),
    stage_pass: draft.stage_pass ?? null,
    command_checks: draft.checks,
    browser_checks: browser.browser_checks,
    analytics_checks: analytics.analytics_checks,
    gates: environment === "production" ? productionGates() : [],
    cloudflare: { path: snapshotPath, sha256: "", observed_at: "", version_id: "", deployment_id: "" },
    ledger: { path: "", sha256: "" },
    first_errors: [],
  };
  const ledger = ledgerPath ?? `ops/releases/${environment}-deployment-attempts.jsonl`;
  const firstError = readJson(firstErrorPath, "first-error evidence");
  identity(firstError, { environment, commit }, "first-error evidence");
  manifest.ledger = reference(ledger);
  manifest.first_errors = firstError.attempts;
  manifest.cloudflare = checkSnapshot(snapshotPath, readJson(manifest.attempt.path, "attempt record"), {
    environment,
    draft,
    now,
    finalizedAt: now,
  });
  validateRelease(manifest, { environment, commit, now });
  return manifest;
}

function flags(argv) {
  const values = {};
  for (let i = 0; i < argv.length; i += 2) {
    if (!argv[i].startsWith("--") || argv[i + 1] === undefined) fail(`bad argument ${argv[i]}`);
    values[argv[i].slice(2)] = argv[i + 1];
  }
  return values;
}

if (process.argv[1]?.endsWith("release-evidence.mjs")) {
  try {
    const [command, ...rest] = process.argv.slice(2);
    const f = flags(rest);
    if (command === "finalize") {
      for (const key of ["draft", "browser", "analytics", "first-error", "cloudflare-snapshot", "out"]) if (!f[key]) fail(`--${key} is required`);
      const manifest = finalizeRelease({
        draftPath: f.draft,
        browserPath: f.browser,
        analyticsPath: f.analytics,
        firstErrorPath: f["first-error"],
        snapshotPath: f["cloudflare-snapshot"],
        ledgerPath: f.ledger,
      });
      writeFileSync(f.out, `${JSON.stringify(manifest, null, 2)}\n`, { flag: "wx" });
      console.log(JSON.stringify({ status: manifest.verdict, manifest: f.out, sha256: evidenceSha256(readFileSync(f.out)) }));
    } else if (command === "validate") {
      for (const key of ["manifest", "environment", "commit"]) if (!f[key]) fail(`--${key} is required`);
      validateRelease(readJson(f.manifest, "manifest"), { environment: f.environment, commit: f.commit });
      console.log(JSON.stringify({ status: "PASS", manifest: f.manifest }));
    } else fail("command must be finalize or validate");
  } catch (error) {
    console.error(`release evidence refused: ${error.message}`);
    process.exitCode = 1;
  }
}
