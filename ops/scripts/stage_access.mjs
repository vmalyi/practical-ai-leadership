#!/usr/bin/env node
// Cloudflare Access for the Stage host only. Run through stage_access.sh (it picks the token).
//   plan    read token: print what apply would create or change (no writes)
//   read    read token: print what exists
//   apply   Stage token: create what is missing, idempotent by name
//   remove-plan  read token: print what remove would delete (no writes)
//   remove  Stage token: delete the Access application of the Stage host and its policies; the service token stays
//           (Viktor, 2026-12-06: Stage needs no login; Stage stays out of search engines by noindex and robots.txt)
// Prints ids and names only. The service token's client ID and secret go only to
// $PAL_CF_CONFIG_DIR/stage-access.env (default ~/.config/pal-website, mode 600), never to the terminal.
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { apiBase, makeClient } from "./cloudflare-api.mjs";
import { TARGETS, requirePlatform } from "./release-contract.mjs";

export const SERVICE_TOKEN_NAME = "pal-site-stage-checks";
export const APP_NAME = "pal-site-staging";
export const VIKTOR = "viktor@practical-ai-leadership.com";
const HOST = TARGETS.staging.host;
const ZERO_TRUST_MISSING = "Zero Trust not set up (founder step: billing page)";

export const accessEnvFile = (dir = process.env.PAL_CF_CONFIG_DIR || join(process.env.HOME ?? "", ".config/pal-website")) =>
  join(dir, "stage-access.env");

const readValue = (file, key) =>
  existsSync(file) ? readFileSync(file, "utf8").split("\n").find((l) => l.startsWith(`${key}=`))?.slice(key.length + 1).trim() : undefined;

const desiredPolicies = (serviceTokenId) => [
  { name: "allow viktor", decision: "allow", include: [{ email: { email: VIKTOR } }], precedence: 1 },
  { name: "service token", decision: "non_identity", include: [{ service_token: { token_id: serviceTokenId } }], precedence: 2 },
];
const sameRules = (a, b) => a.decision === b.decision && JSON.stringify(a.include) === JSON.stringify(b.include);

export async function removeAccess({ mode, client, scope, accountId, out = console.log }) {
  const write = mode === "remove";
  if (scope !== (write ? "staging" : "read"))
    throw new Error(`refused: ${mode} needs the ${write ? "Stage" : "read"} token, not the ${scope || "unknown"} token`);
  const base = `/accounts/${accountId}/access`;
  const apps = (await client.list(`${base}/apps`)).filter((a) => a.name === APP_NAME || a.domain === HOST);
  if (apps.length === 0) {
    out(`access application ${APP_NAME}: none (nothing to remove)`);
    return;
  }
  for (const app of apps) {
    if (app.domain !== HOST) throw new Error(`refused: Access application ${app.name} (${app.id}) covers ${app.domain}, not ${HOST}`);
    const policies = await client.list(`${base}/apps/${app.id}/policies`);
    for (const policy of policies) {
      if (write) await client.send("DELETE", `${base}/apps/${app.id}/policies/${policy.id}`);
      out(`${write ? "deleted" : "would delete"} policy "${policy.name}" (${policy.id})`);
    }
    if (write) await client.send("DELETE", `${base}/apps/${app.id}`);
    out(`${write ? "deleted" : "would delete"} access application ${app.name} (${app.id}) for ${app.domain}`);
  }
  out(`service token ${SERVICE_TOKEN_NAME}: kept`);
}

export async function run({ mode, client, scope, accountId, envFile = accessEnvFile(), out = console.log }) {
  if (mode === "remove" || mode === "remove-plan") return removeAccess({ mode, client, scope, accountId, out });
  if (!["plan", "read", "apply"].includes(mode)) throw new Error("mode must be plan, read, apply, remove-plan or remove");
  if (scope !== (mode === "apply" ? "staging" : "read"))
    throw new Error(`refused: ${mode} needs the ${mode === "apply" ? "Stage" : "read"} token, not the ${scope || "unknown"} token`);
  const base = `/accounts/${accountId}/access`;
  // Precondition: Zero Trust (Access) is enabled. The apps list answers "access.api.error.not_enabled" until the
  // Zero Trust plan is chosen. (The organizations endpoint needs a permission the PAL tokens do not carry.)
  let existingApps;
  try {
    existingApps = await client.list(`${base}/apps`);
  } catch (error) {
    throw new Error(`${ZERO_TRUST_MISSING}; Cloudflare said: ${error.message}`);
  }
  out(`zero trust access: enabled (${existingApps.length} application(s))`);

  const apply = mode === "apply";
  const say = (verb, what) => out(`${apply ? "" : mode === "plan" ? "would " : ""}${verb} ${what}`);
  const tokens = await client.list(`${base}/service_tokens`);
  let token = tokens.find((t) => t.name === SERVICE_TOKEN_NAME);
  const haveFile = Boolean(readValue(envFile, "CF_ACCESS_CLIENT_ID") && readValue(envFile, "CF_ACCESS_CLIENT_SECRET"));
  if (token) {
    if (!haveFile || readValue(envFile, "CF_ACCESS_CLIENT_ID") !== token.client_id)
      throw new Error(
        `service token ${SERVICE_TOKEN_NAME} (${token.id}) exists but ${envFile} does not hold its client ID and secret: rotation is needed (Cloudflare shows the secret once)`,
      );
    out(`service token ${SERVICE_TOKEN_NAME}: exists (${token.id}), secret file present`);
  } else if (!apply) {
    if (existsSync(envFile)) throw new Error(`${envFile} exists but no service token does; remove the stale file first`);
    say("create", `service token ${SERVICE_TOKEN_NAME} (8760h), secrets to ${envFile}`);
  } else {
    if (existsSync(envFile)) throw new Error(`${envFile} exists but no service token does; remove the stale file first`);
    token = await client.send("POST", `${base}/service_tokens`, { name: SERVICE_TOKEN_NAME, duration: "8760h" });
    if (!token?.client_id || !token?.client_secret) throw new Error("Cloudflare returned no client secret; rotation is needed");
    const previous = process.umask(0o077);
    try {
      writeFileSync(envFile, `CF_ACCESS_CLIENT_ID=${token.client_id}\nCF_ACCESS_CLIENT_SECRET=${token.client_secret}\n`, { mode: 0o600 });
      chmodSync(envFile, 0o600);
    } catch (error) {
      throw new Error(`service token ${token.id} was created but ${envFile} could not be written (${error.code}); rotation is needed`);
    } finally {
      process.umask(previous);
    }
    out(`created service token ${SERVICE_TOKEN_NAME} (${token.id}); client ID and secret written to ${envFile} (mode 600)`);
  }

  const apps = await client.list(`${base}/apps`);
  let app = apps.find((a) => a.name === APP_NAME || a.domain === HOST);
  if (app) {
    if (app.domain !== HOST) throw new Error(`refused: Access application ${app.name} (${app.id}) covers ${app.domain}, not ${HOST}`);
    out(`access application ${app.name}: exists (${app.id})`);
  } else if (!apply) say("create", `access application ${APP_NAME} for ${HOST} (session 24h)`);
  else {
    app = await client.send("POST", `${base}/apps`, {
      name: APP_NAME, domain: HOST, type: "self_hosted", session_duration: "24h", auto_redirect_to_identity: false,
    });
    out(`created access application ${APP_NAME} (${app.id})`);
  }

  if (!token?.id) {
    out("policies: would create after the service token exists");
    return;
  }
  const existing = app ? await client.list(`${base}/apps/${app.id}/policies`) : [];
  for (const wanted of desiredPolicies(token.id)) {
    const found = existing.find((p) => p.name === wanted.name);
    if (found && sameRules(found, wanted)) out(`policy "${wanted.name}": exists (${found.id})`);
    else if (!apply) say(found ? "update" : "create", `policy "${wanted.name}" (${wanted.decision})`);
    else if (found) {
      await client.send("PUT", `${base}/apps/${app.id}/policies/${found.id}`, wanted);
      out(`updated policy "${wanted.name}" (${found.id})`);
    } else {
      const made = await client.send("POST", `${base}/apps/${app.id}/policies`, wanted);
      out(`created policy "${wanted.name}" (${made.id})`);
    }
  }
}

if (process.argv[1]?.endsWith("stage_access.mjs")) {
  try {
    const mode = process.argv[2];
    const platform = requirePlatform();
    const client = makeClient({ token: process.env.CLOUDFLARE_API_TOKEN, base: apiBase(process.env.PAL_CF_API_BASE) });
    await run({ mode, client, scope: process.env.PAL_CF_TOKEN_SCOPE, accountId: platform.account_id });
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
