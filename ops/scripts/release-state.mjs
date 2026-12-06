#!/usr/bin/env node
// Attempt record and the append-only attempt ledger.
//
//   start <record> <environment> <commit> <started_at> <attempt_id> <preflight copy> <preflight sha256>
//   component <record> site <log> <exit code>
//   append-attempt <ledger> <record> <recorded_at>
//   check-new-attempt <ledger> <preflight>     refuse a new attempt after a partial one on the same preflight
//
// The ledger is only ever appended to. Each row points at a numbered copy of the record (never overwritten), and
// carries its SHA-256, so an edited row or event is found the next time the ledger is read.
import { createHash } from "node:crypto";
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { TARGETS } from "./release-contract.mjs";

export const parseDeployVersion = (text) => {
  const plain = text.replace(/\u001b\[[0-9;]*m/g, "");
  return (
    plain.match(/Current Worker Version ID:\s*([A-Za-z0-9-]+)/)?.[1] ??
    plain.match(/Current Version ID:\s*([A-Za-z0-9-]+)/)?.[1]
  );
};
const digest = (path) => createHash("sha256").update(readFileSync(path)).digest("hex");

export function startRecord(environment, commit, startedAt, attemptId, preflightPath, preflightSha256) {
  if (!TARGETS[environment]) throw new Error("environment must be staging or production");
  return {
    schema_version: 1,
    attempt_id: attemptId,
    environment,
    commit,
    started_at: startedAt,
    verification_complete: false,
    identity_status: "PENDING_CLOUDFLARE_READ",
    preflight: { path: preflightPath, sha256: preflightSha256 },
    components: {
      site: {
        status: "pending",
        worker: TARGETS[environment].worker,
        version_id: "pending",
        deployment_id: "pending",
        log_path: "pending",
        log_sha256: "pending",
        error: "pending",
      },
    },
  };
}

export function recordComponent(record, component, logPath, exitCode) {
  const log = readFileSync(logPath, "utf8");
  const version = parseDeployVersion(log);
  const target = record.components[component];
  target.log_path = logPath;
  target.log_sha256 = digest(logPath);
  if (exitCode !== 0) {
    target.status = "failed";
    target.error = `deploy command exited ${exitCode}`;
    return false;
  }
  if (!version) {
    target.status = "uploaded_identity_missing";
    target.error = "Deploy output lacked Current Version ID";
    return false;
  }
  target.status = "uploaded_pending_identity";
  target.version_id = version;
  target.error = "none";
  return true;
}

export const writeRecord = (path, record) => writeFileSync(path, `${JSON.stringify(record, null, 2)}\n`);

export const deriveStatus = (record) => {
  const states = Object.values(record.components).map(({ status }) => status);
  if (record.identity_status === "RECORDED_FROM_CLOUDFLARE_READ") return "IDENTITY_RECORDED";
  if (states.some((status) => ["failed", "uploaded_identity_missing"].includes(status))) return "FAILED";
  if (states.length > 0 && states.every((status) => status === "uploaded_pending_identity"))
    return "UPLOADED_PENDING_IDENTITY";
  return "STARTED";
};

export function readLedger(ledgerPath) {
  let text;
  try {
    text = readFileSync(ledgerPath, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
  const rows = text.split("\n").filter(Boolean).map((line) => JSON.parse(line));
  let previous = -Infinity;
  for (const row of rows) {
    if (digest(row.record_path) !== row.record_sha256)
      throw new Error(`attempt ledger row ${row.attempt_id}: its event copy was changed`);
    const recorded = Date.parse(row.recorded_at);
    if (!(recorded >= previous)) throw new Error("attempt ledger is not in time order");
    previous = recorded;
  }
  return rows;
}

export function appendAttempt(ledgerPath, recordPath, recordedAt) {
  const rows = readLedger(ledgerPath);
  const recordBytes = readFileSync(recordPath);
  const record = JSON.parse(recordBytes);
  const sequence = rows.length + 1;
  const status = deriveStatus(record);
  const eventPath = `${recordPath}.event-${sequence}.json`;
  writeFileSync(eventPath, recordBytes, { flag: "wx" });
  const row = {
    schema_version: 1,
    recorded_at: recordedAt,
    attempt_id: record.attempt_id,
    environment: record.environment,
    commit: record.commit,
    record_path: eventPath,
    record_sha256: digest(eventPath),
    status,
    first_error_id: status === "FAILED" ? record.attempt_id : "none",
  };
  appendFileSync(ledgerPath, `${JSON.stringify(row)}\n`);
  return row;
}

// After a partial attempt (last row not IDENTITY_RECORDED) the next attempt needs a preflight observed later.
export function checkNewAttempt(ledgerPath, preflightPath) {
  const rows = readLedger(ledgerPath);
  const last = rows.at(-1);
  if (!last || last.status === "IDENTITY_RECORDED") return;
  const observed = Date.parse(JSON.parse(readFileSync(preflightPath, "utf8")).observed_at);
  if (!(observed > Date.parse(last.recorded_at)))
    throw new Error(
      `the last attempt ${last.attempt_id} is ${last.status}; take a new Cloudflare preflight before the next attempt`,
    );
}

if (process.argv[1]?.endsWith("release-state.mjs")) {
  try {
    const [command, path, ...args] = process.argv.slice(2);
    if (command === "start") writeRecord(path, startRecord(...args));
    else if (command === "component") {
      const record = JSON.parse(readFileSync(path));
      const ok = recordComponent(record, args[0], args[1], Number(args[2]));
      writeRecord(path, record);
      if (!ok) process.exitCode = 1;
    } else if (command === "append-attempt") appendAttempt(path, args[0], args[1]);
    else if (command === "check-new-attempt") checkNewAttempt(path, args[0]);
    else throw new Error("release-state command must be start, component, append-attempt or check-new-attempt");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
