#!/usr/bin/env node
// DNS guard for the first production cutover from GitHub Pages. A Worker Custom Domain on the apex or on www fails
// (error 100117) while an old record sits at that name. Exactly four records may be replaced, and nothing else.
//
//   node dns-guard.mjs removal <inventory.json> <record id>...   refuse unless every id is one of the four
//   node dns-guard.mjs blockers <inventory.json>                 refuse when an unknown record blocks apex or www
//
// Mail records (any MX or TXT, _dmarc, DKIM) are never replaceable and never touched.
import { readFileSync } from "node:fs";
import { DOMAIN, PRODUCTION_BLOCKER_HOSTS } from "./release-contract.mjs";

export const REPLACEABLE_GITHUB_PAGES_RECORDS = [
  { type: "A", name: DOMAIN, content: "185.199.108.153" },
  { type: "A", name: DOMAIN, content: "185.199.109.153" },
  { type: "A", name: DOMAIN, content: "185.199.110.153" },
  { type: "CNAME", name: `www.${DOMAIN}`, content: "vmalyi.github.io" },
];

const normalize = (value) => String(value ?? "").trim().toLowerCase().replace(/\.$/, "");

export const isReplaceableRecord = (record) =>
  REPLACEABLE_GITHUB_PAGES_RECORDS.some(
    (allowed) =>
      allowed.type === record.type &&
      allowed.name === normalize(record.name) &&
      allowed.content === normalize(record.content),
  );

// Mail and verification records: every MX and TXT, _dmarc, DKIM selectors.
export const isProtectedMailRecord = (record) => {
  const name = normalize(record.name);
  return (
    ["MX", "TXT"].includes(record.type) ||
    name === `_dmarc.${DOMAIN}` ||
    name.endsWith(`._domainkey.${DOMAIN}`)
  );
};

const describe = (record) => `${record.type} ${record.name} ${record.content}`;

export function assertInventory(records, label = "DNS inventory") {
  if (!Array.isArray(records) || records.length === 0)
    throw new Error(`${label} has no records; an empty inventory cannot be judged`);
}

// Ids (or records) somebody wants to delete or replace: every one must be an exact GitHub Pages record.
export function assertOnlyReplaceableRemoved(removed) {
  assertInventory(removed, "removal list");
  for (const record of removed) {
    if (isProtectedMailRecord(record))
      throw new Error(`refused: mail record ${describe(record)} is never touched`);
    if (!isReplaceableRecord(record))
      throw new Error(`refused: ${describe(record)} is not one of the four replaceable GitHub Pages records`);
  }
  return removed;
}

// Before a Custom Domain goes on the apex or www: any other A, AAAA or CNAME at those names would block it, and the
// guard does not allow deleting it. The release stops and Viktor decides.
export function assertNoUnknownBlockers(records) {
  assertInventory(records);
  for (const record of records) {
    if (!PRODUCTION_BLOCKER_HOSTS.includes(normalize(record.name))) continue;
    if (!["A", "AAAA", "CNAME"].includes(record.type)) continue;
    if (!isReplaceableRecord(record))
      throw new Error(
        `refused: ${describe(record)} would block the Custom Domain and is not a replaceable GitHub Pages record`,
      );
  }
}

if (process.argv[1]?.endsWith("dns-guard.mjs")) {
  try {
    const [command, path, ...ids] = process.argv.slice(2);
    const records = JSON.parse(readFileSync(path, "utf8")).records;
    if (command === "removal") {
      if (!ids.length) throw new Error("removal needs at least one record id");
      const chosen = ids.map((id) => {
        const record = records?.find((candidate) => candidate.id === id);
        if (!record) throw new Error(`refused: record id ${id} is not in the inventory`);
        return record;
      });
      assertOnlyReplaceableRemoved(chosen);
      console.log(`dns guard: ${ids.length} record(s) are replaceable GitHub Pages records`);
    } else if (command === "blockers") {
      assertNoUnknownBlockers(records);
      console.log("dns guard: no unknown record blocks the apex or www");
    } else throw new Error("dns-guard command must be removal or blockers");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
