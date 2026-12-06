#!/usr/bin/env node
// After an upload: compare the Worker version in the attempt record with a fresh Cloudflare post-deploy snapshot,
// check the DNS and mail transition against the preflight, and record the identity.
//   node record_cloudflare_identity.mjs <attempt record> <post-deploy snapshot> <identity ledger> <attempt ledger>
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import {
  evidenceSha256,
  validateDnsAndMailTransition,
  validatePostDeploySnapshot,
  validatePreflightSnapshot,
} from "./cloudflare-evidence.mjs";
import { appendAttempt } from "./release-state.mjs";

export function recordIdentity(recordPath, snapshotPath, ledgerPath, attemptLedgerPath, now = Date.now()) {
  if (!attemptLedgerPath) throw new Error("deployment-attempt ledger path is required");
  const record = JSON.parse(readFileSync(recordPath));
  const snapshot = JSON.parse(readFileSync(snapshotPath));
  const preflightBytes = readFileSync(record.preflight.path);
  if (evidenceSha256(preflightBytes) !== record.preflight.sha256) throw new Error("retained preflight digest is wrong");
  const preflight = JSON.parse(preflightBytes);
  const options = { baseDirectory: ".", now, maxObservationAgeSeconds: 120 };
  validatePreflightSnapshot(preflight, { ...options, skipObservationFreshness: true });
  validatePostDeploySnapshot(snapshot, options);
  const transition = validateDnsAndMailTransition(preflight, snapshot, { ...options, skipObservationFreshness: true });
  if (snapshot.environment !== record.environment) throw new Error("snapshot environment differs from the attempt");
  const entry = record.components.site;
  if (entry.status !== "uploaded_pending_identity" || entry.version_id !== snapshot.site.version_id)
    throw new Error("the uploaded Worker version differs from the Cloudflare identity");
  appendFileSync(
    ledgerPath,
    `${JSON.stringify({
      schema_version: 1,
      recorded_at: snapshot.observed_at,
      environment: record.environment,
      component: "site",
      commit: record.commit,
      deployment_id: snapshot.site.deployment_id,
      version_id: snapshot.site.version_id,
      log_sha256: entry.log_sha256,
    })}\n`,
  );
  entry.deployment_id = snapshot.site.deployment_id;
  entry.status = "identity_recorded";
  record.identity_status = "RECORDED_FROM_CLOUDFLARE_READ";
  record.cloudflare_snapshot = {
    path: snapshotPath,
    sha256: evidenceSha256(readFileSync(snapshotPath)),
    observed_at: snapshot.observed_at,
  };
  record.ledger = { path: ledgerPath, sha256: evidenceSha256(readFileSync(ledgerPath)) };
  const transitionPath = join(dirname(recordPath), "dns-mail-transition.json");
  writeFileSync(
    transitionPath,
    `${JSON.stringify(
      {
        schema_version: 1,
        environment: record.environment,
        preflight: record.preflight,
        post_deploy: record.cloudflare_snapshot,
        expected_hosts: transition.expected_hosts,
        added_record_ids: transition.additions,
        approved_removed_record_ids: transition.approved_removed_record_ids,
        dns_preserved: true,
        protected_mail_preserved: true,
      },
      null,
      2,
    )}\n`,
  );
  record.dns_mail_transition = { path: transitionPath, sha256: evidenceSha256(readFileSync(transitionPath)) };
  writeFileSync(recordPath, `${JSON.stringify(record, null, 2)}\n`);
  appendAttempt(attemptLedgerPath, recordPath, snapshot.observed_at);
  return record;
}

if (process.argv[1]?.endsWith("record_cloudflare_identity.mjs")) {
  try {
    recordIdentity(...process.argv.slice(2));
    console.log("Cloudflare release identity recorded");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
