#!/usr/bin/env node
// Writes the Cloudflare preflight or post-deploy snapshot that the release guard chain reads.
//
//   ops/cf-cli/cf_env.sh read node ops/scripts/cloudflare-snapshot.mjs preflight|post-deploy staging|production <out-dir>
//
// Read only: GET calls to the Cloudflare API with the read token from CLOUDFLARE_API_TOKEN (cf_env.sh checks the
// token ID first; the value is never printed). Prints the snapshot path. Output files carry a UTC stamp, so a retry
// never overwrites earlier evidence. The shapes come from the builders in cloudflare-evidence.mjs.
// Refuses: empty DNS list, zone or account mismatch, any API error, a Custom Domain bound to another Worker,
// a record that would block the Custom Domain, a post-deploy Worker that is missing or not at one version at 100%.
import { mkdirSync, writeFileSync } from "node:fs";
import { isAbsolute, relative, resolve } from "node:path";
import {
  buildPostDeploySnapshot,
  buildPreflightSnapshot,
  evidenceSha256,
  inventoryText,
  mailInventoryRecords,
  sortedInventoryRecords,
} from "./cloudflare-evidence.mjs";
import { assertInventory, assertNoUnknownBlockers } from "./dns-guard.mjs";
import { apiBase, makeClient } from "./cloudflare-api.mjs";
import { DOMAIN, ENVIRONMENTS, TARGETS, requirePlatform } from "./release-contract.mjs";

async function readZone(client, platform) {
  const zone = await client.get(`/zones/${platform.zone_id}`);
  // A pending zone (nameservers not moved yet) is fine for a snapshot; only identity matters.
  if (zone?.id !== platform.zone_id || zone?.account?.id !== platform.account_id || zone?.name !== DOMAIN)
    throw new Error(
      "refused: the Cloudflare zone does not match the account, zone and domain in ops/resource-identifiers.env",
    );
  return zone;
}

const stamp = (date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");

function reference(outDir, name, text) {
  const path = resolve(outDir, name);
  writeFileSync(path, text, { flag: "wx" });
  // Relative to the working directory when the output sits inside it (the guards resolve against ".").
  const rel = relative(process.cwd(), path);
  const inside = rel && !rel.startsWith("..") && !isAbsolute(rel);
  return { path: inside ? rel : path, sha256: evidenceSha256(Buffer.from(text)) };
}

export async function writeSnapshot({ kind, environment, outDir, client, now = () => new Date() }) {
  if (!["preflight", "post-deploy"].includes(kind)) throw new Error("kind must be preflight or post-deploy");
  if (!ENVIRONMENTS.includes(environment)) throw new Error("environment must be staging or production");
  if (!outDir) throw new Error("an output directory is required");
  const platform = requirePlatform();
  const { worker, host } = TARGETS[environment];
  await readZone(client, platform);
  const rawRecords = await client.list(`/zones/${platform.zone_id}/dns_records`);
  assertInventory(rawRecords, "Cloudflare DNS record list");
  const records = sortedInventoryRecords(rawRecords);
  const mailRecords = mailInventoryRecords(records);
  const scripts = await client.list(`/accounts/${platform.account_id}/workers/scripts`);
  const workerPresent = scripts.some((script) => script.id === worker);
  const tag = `${environment}-${kind}-${stamp(now())}`;
  const dnsText = inventoryText(platform, records);
  const mailText = inventoryText(platform, mailRecords);
  const summary = { records: records.length, mailRecords: mailRecords.length, workerPresent };

  if (kind === "preflight") {
    const domains = await client.list(`/accounts/${platform.account_id}/workers/domains`, { hostname: host });
    const bound = domains.filter((domain) => String(domain.hostname).toLowerCase() === host);
    if (bound.some((domain) => domain.service !== worker))
      throw new Error(`refused: ${host} is already bound to another Worker (${bound.map((d) => d.service).join(", ")})`);
    const customDomainPresent = bound.length > 0;
    if (!customDomainPresent) {
      if (environment === "staging") {
        const blocking = records.find(({ name }) => name === host);
        if (blocking) throw new Error(`refused: ${blocking.type} ${blocking.name} would block the Stage Custom Domain`);
      } else assertNoUnknownBlockers(records);
    }
    mkdirSync(outDir, { recursive: true });
    const dnsBefore = reference(outDir, `${tag}-dns.json`, dnsText);
    const mailBefore = reference(outDir, `${tag}-mail.json`, mailText);
    const snapshot = buildPreflightSnapshot({
      platform,
      environment,
      observedAt: now().toISOString(),
      customDomainPresent,
      dnsBefore,
      mailBefore,
    });
    const path = resolve(outDir, `${tag}.json`);
    writeFileSync(path, `${JSON.stringify(snapshot, null, 2)}\n`, { flag: "wx" });
    return { ...summary, path, customDomainPresent };
  }

  if (!workerPresent) throw new Error(`refused: Worker ${worker} does not exist in the account`);
  const body = await client.get(`/accounts/${platform.account_id}/workers/scripts/${worker}/deployments`);
  const deployments = [...(body?.deployments ?? [])];
  if (deployments.length === 0) throw new Error(`refused: Worker ${worker} has no deployments`);
  if (deployments.every((d) => d.created_on))
    deployments.sort((a, b) => Date.parse(b.created_on) - Date.parse(a.created_on));
  const newest = deployments[0];
  const full = (newest.versions ?? []).filter((version) => version.percentage === 100);
  if (!newest.id || full.length !== 1 || !full[0].version_id)
    throw new Error(`refused: the newest deployment of ${worker} is not one version at 100%`);
  mkdirSync(outDir, { recursive: true });
  const dnsAfter = reference(outDir, `${tag}-dns.json`, dnsText);
  const mailAfter = reference(outDir, `${tag}-mail.json`, mailText);
  const snapshot = buildPostDeploySnapshot({
    platform,
    environment,
    observedAt: now().toISOString(),
    deploymentId: newest.id,
    versionId: full[0].version_id,
    dnsAfter,
    mailAfter,
  });
  const path = resolve(outDir, `${tag}.json`);
  writeFileSync(path, `${JSON.stringify(snapshot, null, 2)}\n`, { flag: "wx" });
  return { ...summary, path, versionId: full[0].version_id };
}

if (process.argv[1]?.endsWith("cloudflare-snapshot.mjs")) {
  try {
    const [kind, environment, outDir] = process.argv.slice(2);
    if (!kind || !environment || !outDir)
      throw new Error(
        "usage: cf_env.sh read node cloudflare-snapshot.mjs preflight|post-deploy staging|production <out-dir>",
      );
    if (process.env.PAL_CF_TOKEN_SCOPE !== "read")
      throw new Error("refused: the snapshot writer is read only; run it through ops/cf-cli/cf_env.sh read");
    const client = makeClient({ token: process.env.CLOUDFLARE_API_TOKEN, base: apiBase(process.env.PAL_CF_API_BASE) });
    const result = await writeSnapshot({ kind, environment, outDir, client });
    console.error(
      `${kind} ${environment}: ${result.records} DNS records (${result.mailRecords} mail), worker present: ${result.workerPresent}` +
        (kind === "preflight" ? `, custom domain present: ${result.customDomainPresent}` : `, version ${result.versionId}`),
    );
    console.log(result.path);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
