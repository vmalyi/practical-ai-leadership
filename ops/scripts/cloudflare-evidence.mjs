// Cloudflare preflight and post-deploy snapshots, and the DNS and mail transition between them.
// This file judges the snapshots (validate*) and holds the one set of builders for their shapes (build*), which
// cloudflare-snapshot.mjs uses to write them from the Cloudflare API. Writer and judge cannot drift apart.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { isAbsolute, resolve } from "node:path";
import { PRODUCTION_BLOCKER_HOSTS, TARGETS, requirePlatform } from "./release-contract.mjs";
import {
  assertInventory,
  assertNoUnknownBlockers,
  isProtectedMailRecord,
  isReplaceableRecord,
} from "./dns-guard.mjs";

const SHA = /^[0-9a-f]{64}$/;
export const evidenceSha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

const exact = (value, keys, label) => {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    JSON.stringify(Object.keys(value).sort()) !== JSON.stringify([...keys].sort())
  )
    throw new Error(`${label} has missing or unknown fields`);
};
const canonicalTime = (value, label) => {
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString() !== value)
    throw new Error(`${label} timestamp is invalid`);
  return parsed;
};
const file = (base, path) => (isAbsolute(path) ? path : resolve(base, path));
const readReference = (reference, base, label) => {
  exact(reference, ["path", "sha256"], label);
  if (!SHA.test(reference.sha256)) throw new Error(`${label} digest is invalid`);
  const bytes = readFileSync(file(base, reference.path));
  if (evidenceSha256(bytes) !== reference.sha256) throw new Error(`${label} digest is wrong`);
  return bytes;
};
const freshness = (observedAt, options) => {
  const age = options.now - canonicalTime(observedAt, "Cloudflare observation");
  if (!options.skipObservationFreshness && (age > options.maxObservationAgeSeconds * 1000 || age < -30000))
    throw new Error(
      age < 0 ? "Cloudflare observation is meaningfully future-dated" : "Cloudflare observation is stale",
    );
};
const common = (snapshot, kind, options) => {
  const platform = requirePlatform();
  if (
    snapshot.schema_version !== 1 ||
    snapshot.kind !== kind ||
    snapshot.account_id !== platform.account_id ||
    snapshot.zone_id !== platform.zone_id
  )
    throw new Error(`Cloudflare ${kind} identity is invalid`);
  if (!TARGETS[snapshot.environment]) throw new Error("Cloudflare environment is invalid");
  freshness(snapshot.observed_at, options);
};
const validateTarget = (item, environment, identity, label) => {
  const { worker, host } = TARGETS[environment];
  exact(
    item,
    identity
      ? ["worker", "host", "deployment_id", "version_id"]
      : ["worker", "host", "custom_domain_present"],
    label,
  );
  if (item.worker !== worker || item.host !== host) throw new Error(`${label} target is wrong`);
  if (identity && (!item.deployment_id || !item.version_id)) throw new Error(`${label} identity is missing`);
  if (!identity && typeof item.custom_domain_present !== "boolean")
    throw new Error(`${label} custom-domain observation is invalid`);
};

function parseInventory(reference, base, label) {
  const bytes = readReference(reference, base, label);
  const inventory = JSON.parse(bytes);
  exact(inventory, ["schema_version", "account_id", "zone_id", "records"], label);
  const platform = requirePlatform();
  if (
    inventory.schema_version !== 1 ||
    inventory.account_id !== platform.account_id ||
    inventory.zone_id !== platform.zone_id
  )
    throw new Error(`${label} inventory identity is invalid`);
  assertInventory(inventory.records, label);
  for (const record of inventory.records) {
    exact(record, ["id", "type", "name", "content", "proxied", "ttl"], `${label} record`);
    if (
      ![record.id, record.type, record.name, record.content].every((value) => typeof value === "string" && value) ||
      typeof record.proxied !== "boolean" ||
      !Number.isInteger(record.ttl)
    )
      throw new Error(`${label} record is invalid`);
  }
  if (new Set(inventory.records.map(({ id }) => id)).size !== inventory.records.length)
    throw new Error(`${label} record IDs are duplicated`);
  return { bytes, records: inventory.records };
}

export function validatePreflightSnapshot(snapshot, options) {
  exact(
    snapshot,
    [
      "schema_version",
      "kind",
      "environment",
      "account_id",
      "zone_id",
      "observed_at",
      "site",
      "dns_before",
      "mail_before",
      "host_collisions_clear",
    ],
    "Cloudflare preflight",
  );
  common(snapshot, "preflight", options);
  validateTarget(snapshot.site, snapshot.environment, false, "preflight site");
  const dns = parseInventory(snapshot.dns_before, options.baseDirectory, "DNS before");
  const mail = parseInventory(snapshot.mail_before, options.baseDirectory, "mail before");
  const protectedBefore = dns.records.filter(isProtectedMailRecord);
  if (
    !protectedBefore.some(({ name, type }) => type === "MX" && TARGETS.production.host === name.toLowerCase()) ||
    JSON.stringify(mail.records) !== JSON.stringify(protectedBefore)
  )
    throw new Error("protected mail inventory is incomplete or does not match the DNS inventory");
  if (snapshot.host_collisions_clear !== true) throw new Error("Cloudflare host collisions are not clear");
  if (snapshot.environment === "production" && !snapshot.site.custom_domain_present)
    assertNoUnknownBlockers(dns.records);
  if (snapshot.environment === "staging" && !snapshot.site.custom_domain_present) {
    const blocking = dns.records.find(({ name }) => name.toLowerCase() === TARGETS.staging.host);
    if (blocking) throw new Error(`refused: ${blocking.type} ${blocking.name} would block the Stage Custom Domain`);
  }
  return snapshot;
}

export function validatePostDeploySnapshot(snapshot, options) {
  exact(
    snapshot,
    ["schema_version", "kind", "environment", "account_id", "zone_id", "observed_at", "site", "dns_after", "mail_after"],
    "Cloudflare post-deploy snapshot",
  );
  common(snapshot, "post_deploy", options);
  validateTarget(snapshot.site, snapshot.environment, true, "post-deploy site");
  parseInventory(snapshot.dns_after, options.baseDirectory, "DNS after");
  parseInventory(snapshot.mail_after, options.baseDirectory, "mail after");
  return snapshot;
}

export function validateDnsAndMailTransition(preflight, post, options) {
  validatePreflightSnapshot(preflight, options);
  validatePostDeploySnapshot(post, options);
  if (preflight.environment !== post.environment)
    throw new Error("preflight and post-deploy environments differ");
  const before = parseInventory(preflight.dns_before, options.baseDirectory, "DNS before");
  const after = parseInventory(post.dns_after, options.baseDirectory, "DNS after");
  const afterById = new Map(after.records.map((record) => [record.id, record]));
  const approvedRemovals = [];
  for (const record of before.records) {
    if (JSON.stringify(afterById.get(record.id)) === JSON.stringify(record)) continue;
    if (isProtectedMailRecord(record))
      throw new Error(`protected mail record ${record.id} was removed or changed`);
    const replaceable =
      preflight.environment === "production" &&
      preflight.site.custom_domain_present === false &&
      PRODUCTION_BLOCKER_HOSTS.includes(record.name.toLowerCase()) &&
      afterById.get(record.id) === undefined &&
      isReplaceableRecord(record);
    if (replaceable) {
      approvedRemovals.push(record);
      continue;
    }
    throw new Error(`prior DNS record ${record.id} was removed or changed`);
  }
  const beforeIds = new Set(before.records.map(({ id }) => id));
  const additions = after.records.filter(({ id }) => !beforeIds.has(id));
  const expectedHosts = preflight.site.custom_domain_present ? [] : [TARGETS[preflight.environment].host];
  if (
    additions.length !== expectedHosts.length ||
    JSON.stringify(additions.map(({ name }) => name.toLowerCase()).sort()) !== JSON.stringify(expectedHosts)
  )
    throw new Error("DNS additions do not match the absent preflight custom-domain host");
  const mailBefore = parseInventory(preflight.mail_before, options.baseDirectory, "mail before");
  const mailAfter = parseInventory(post.mail_after, options.baseDirectory, "mail after");
  if (
    JSON.stringify(mailAfter.records) !== JSON.stringify(after.records.filter(isProtectedMailRecord)) ||
    !mailBefore.bytes.equals(mailAfter.bytes)
  )
    throw new Error("protected mail inventory changed, was reordered or does not match the DNS evidence");
  return {
    expected_hosts: expectedHosts,
    additions: additions.map(({ id }) => id),
    approved_removed_record_ids: approvedRemovals.map(({ id }) => id),
  };
}

// ---- Builders: the shapes the validators above accept ----

// One DNS record in the inventory shape (Cloudflare API fields reduced to the six that are judged).
export const inventoryRecord = (raw) => ({
  id: raw.id,
  type: raw.type,
  name: String(raw.name).toLowerCase(),
  content: raw.content,
  proxied: Boolean(raw.proxied),
  ttl: raw.ttl,
});

// A stable order (by record ID), so the same zone state gives the same bytes, and mail stays a subsequence of DNS.
export const sortedInventoryRecords = (rawRecords) =>
  rawRecords.map(inventoryRecord).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

export const mailInventoryRecords = (records) => records.filter(isProtectedMailRecord);

export const inventoryText = (platform, records) =>
  `${JSON.stringify({ schema_version: 1, account_id: platform.account_id, zone_id: platform.zone_id, records }, null, 2)}\n`;

export const buildPreflightSnapshot = ({ platform, environment, observedAt, customDomainPresent, dnsBefore, mailBefore }) => ({
  schema_version: 1,
  kind: "preflight",
  environment,
  account_id: platform.account_id,
  zone_id: platform.zone_id,
  observed_at: observedAt,
  site: { worker: TARGETS[environment].worker, host: TARGETS[environment].host, custom_domain_present: customDomainPresent },
  dns_before: dnsBefore,
  mail_before: mailBefore,
  host_collisions_clear: true,
});

export const buildPostDeploySnapshot = ({ platform, environment, observedAt, deploymentId, versionId, dnsAfter, mailAfter }) => ({
  schema_version: 1,
  kind: "post_deploy",
  environment,
  account_id: platform.account_id,
  zone_id: platform.zone_id,
  observed_at: observedAt,
  site: {
    worker: TARGETS[environment].worker,
    host: TARGETS[environment].host,
    deployment_id: deploymentId,
    version_id: versionId,
  },
  dns_after: dnsAfter,
  mail_after: mailAfter,
});
