#!/usr/bin/env node
// The Stage PASS manifest: one file that says "these checks all passed for this commit on Stage", with the SHA-256 of
// the attempt record and of every check's evidence file. Production reads it together with its own SHA-256.
//
//   node stage-pass-manifest.mjs create <attempt record> <checks.json> <manifest out>   prints the manifest SHA-256
//   node stage-pass-manifest.mjs validate <manifest> <sha256> <commit>
//
// checks.json: [{"id": "...", "status": "PASS", "evidence": "path/to/evidence/file"}, ...]. Relative paths are made absolute. Which checks exist is decided by the release procedure (P1-WP-11); this file refuses an empty list.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { evidenceSha256 } from "./cloudflare-evidence.mjs";
import { isDigest, isFullSha } from "./release-contract.mjs";

// Absolute paths, so a production worktree finds Stage evidence that lives in the Stage worktree.
const reference = (path) => ({ path: resolve(path), sha256: evidenceSha256(readFileSync(path)) });

export function createManifest(attemptRecordPath, checksPath, now = new Date()) {
  const record = JSON.parse(readFileSync(attemptRecordPath, "utf8"));
  if (record.environment !== "staging") throw new Error("a Stage PASS manifest needs a Stage attempt record");
  if (record.identity_status !== "RECORDED_FROM_CLOUDFLARE_READ")
    throw new Error("the Cloudflare identity is not recorded for this attempt");
  const checks = JSON.parse(readFileSync(checksPath, "utf8"));
  if (!Array.isArray(checks) || checks.length === 0) throw new Error("no checks listed; refusing an empty PASS");
  const failing = checks.filter(({ status }) => status !== "PASS");
  if (failing.length) throw new Error(`checks not PASS: ${failing.map(({ id }) => id).join(", ")}`);
  return {
    schema_version: 1,
    kind: "release_manifest",
    environment: "staging",
    verdict: "PASS",
    build_commit: record.commit,
    created_at: now.toISOString(),
    attempt: reference(attemptRecordPath),
    checks: checks.map(({ id, status, evidence }) => {
      if (!id || typeof id !== "string" || !evidence) throw new Error("every check needs an id and an evidence file");
      return { id, status, evidence: reference(evidence) };
    }),
  };
}

export function validateManifest(manifest, { expectedCommit }) {
  if (
    manifest?.schema_version !== 1 ||
    manifest.kind !== "release_manifest" ||
    manifest.environment !== "staging" ||
    manifest.verdict !== "PASS"
  )
    throw new Error("the Stage manifest is not a PASS manifest for staging");
  if (manifest.build_commit !== expectedCommit) throw new Error("the Stage manifest is for another commit");
  if (!Array.isArray(manifest.checks) || manifest.checks.length === 0)
    throw new Error("the Stage manifest lists no checks");
  const verify = (ref, label) => {
    if (!ref?.path || !isDigest(ref.sha256) || evidenceSha256(readFileSync(ref.path)) !== ref.sha256)
      throw new Error(`${label} digest is wrong`);
  };
  verify(manifest.attempt, "attempt record");
  const record = JSON.parse(readFileSync(manifest.attempt.path, "utf8"));
  if (
    record.commit !== expectedCommit ||
    record.environment !== "staging" ||
    record.identity_status !== "RECORDED_FROM_CLOUDFLARE_READ"
  )
    throw new Error("the attempt record behind the Stage manifest does not match");
  for (const check of manifest.checks) {
    if (check.status !== "PASS") throw new Error(`check ${check.id} is not PASS`);
    verify(check.evidence, `check ${check.id} evidence`);
  }
}

if (process.argv[1]?.endsWith("stage-pass-manifest.mjs")) {
  try {
    const [command, ...args] = process.argv.slice(2);
    if (command === "create") {
      const bytes = `${JSON.stringify(createManifest(args[0], args[1]), null, 2)}\n`;
      writeFileSync(args[2], bytes, { flag: "wx" });
      console.log(evidenceSha256(bytes));
    } else if (command === "validate") {
      const [path, digest, commit] = args;
      if (!isDigest(digest) || !isFullSha(commit)) throw new Error("a SHA-256 and a full commit are required");
      const bytes = readFileSync(path);
      if (evidenceSha256(bytes) !== digest) throw new Error("the Stage manifest digest is wrong");
      validateManifest(JSON.parse(bytes), { expectedCommit: commit });
      console.log("stage pass manifest: valid");
    } else throw new Error("command must be create or validate");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
