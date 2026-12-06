import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { IDS, TOKENS, freshEnvironment, runStageFlow, writeGate, writePreflight } from "./helpers.mjs";

const refused = (result, pattern) => {
  assert.notEqual(result.status, 0, `expected a refusal\n${result.stdout}`);
  assert.match(result.stdout + result.stderr, pattern);
};
const setToken = (f, purpose, value) =>
  writeFileSync(join(f.cfgDir, `cloudflare-${purpose}.env`), `CLOUDFLARE_API_TOKEN=${value}\n`);
const cfSh = (f, ...args) => f.run(join(f.worktree, "ops/cf-cli/cf.sh"), args);

test("a Stage run holding the production token is refused", () => {
  const f = freshEnvironment();
  setToken(f, "staging", TOKENS.production);
  const result = f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "staging") });
  refused(result, /same as the production token/);
  assert.ok(!result.stdout.includes(TOKENS.production) && !result.stderr.includes(TOKENS.production));
});

test("a production run holding the Stage token is refused", () => {
  const f = freshEnvironment();
  const stage = runStageFlow(f);
  writeGate(f);
  setToken(f, "production", TOKENS.staging);
  const result = f.deploy("production", {
    PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "production"),
    PAL_STAGE_PASS_MANIFEST: stage.manifest,
    PAL_STAGE_PASS_SHA256: stage.digest,
  });
  refused(result, /same as the staging token/);
});

test("a token that Cloudflare reports as another environment's token ID is refused", () => {
  const f = freshEnvironment();
  setToken(f, "staging", "tok-other-0001");
  writeFileSync(join(f.worktree, "ops/cf-cli/node_modules/.bin/verify-id"), IDS.production);
  refused(
    f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "staging") }),
    /does not confirm the supplied token as the active staging token/,
  );
});

test("an empty account ID refuses every Cloudflare path and calls Cloudflare never", () => {
  const f = freshEnvironment({ idOverrides: { PAL_CF_ACCOUNT_ID: "" } });
  const result = f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "staging") });
  refused(result, /PAL_CF_ACCOUNT_ID is empty/);
  refused(cfSh(f, "read", "workers", "list"), /PAL_CF_ACCOUNT_ID is empty/);
  assert.equal(f.fakeCalls(), "");
  assert.equal(f.fakeCalls("site/cloudflare-deploy"), "");
});

test("the shipped identifiers file holds five filled 32-hex PAL identifiers", () => {
  const text = readFileSync(new URL("../resource-identifiers.env", import.meta.url), "utf8");
  const values = Object.fromEntries(
    text.split("\n").filter((line) => /^PAL_CF_[A-Z_]+=/.test(line)).map((line) => line.split("=")),
  );
  const keys = ["PAL_CF_ACCOUNT_ID", "PAL_CF_ZONE_ID", "PAL_CF_STAGING_TOKEN_ID", "PAL_CF_PRODUCTION_TOKEN_ID", "PAL_CF_READ_TOKEN_ID"];
  assert.deepEqual(Object.keys(values).sort(), [...keys].sort());
  for (const key of keys) assert.match(values[key], /^[0-9a-f]{32}$/, key);
  assert.equal(new Set(keys.map((key) => values[key])).size, keys.length, "every identifier is distinct");
});

test("an empty token ID for the purpose is refused", () => {
  const f = freshEnvironment({ idOverrides: { PAL_CF_STAGING_TOKEN_ID: "" } });
  refused(
    f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "staging") }),
    /PAL_CF_STAGING_TOKEN_ID is empty/,
  );
  assert.equal(f.fakeCalls(), "");
});

test("a missing token file is refused", () => {
  const f = freshEnvironment();
  rmSync(join(f.cfgDir, "cloudflare-staging.env"));
  refused(f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "staging") }), /token file .* is missing/);
});

test("an ambient CLOUDFLARE_API_TOKEN is ignored: the purpose's file token is the one used", () => {
  const f = freshEnvironment();
  const result = f.deploy("staging", {
    PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "staging"),
    CLOUDFLARE_API_TOKEN: TOKENS.production,
  });
  assert.equal(result.status, 0, result.stdout + result.stderr);
});

test("cf.sh read works with the read token and prints no token", () => {
  const f = freshEnvironment();
  const result = cfSh(f, "read", "workers", "list");
  assert.equal(result.status, 0, result.stderr);
  assert.ok(f.fakeCalls().includes("workers list"));
  for (const token of Object.values(TOKENS)) assert.ok(!(result.stdout + result.stderr).includes(token));
});

test("cf.sh read refuses when the read file holds the production token", () => {
  const f = freshEnvironment();
  setToken(f, "read", TOKENS.production);
  refused(cfSh(f, "read", "workers", "list"), /same as the production token/);
});

test("cf.sh operator staging refuses production resource names, and the reverse", () => {
  const f = freshEnvironment();
  refused(cfSh(f, "operator", "staging", "workers", "get", "pal-site-production"), /production resource/);
  refused(cfSh(f, "operator", "production", "workers", "get", "pal-site-staging"), /Stage resource/);
  assert.equal(cfSh(f, "operator", "staging", "workers", "get", "pal-site-staging").status, 0);
});

test("cf.sh without a mode or with an unknown mode prints usage", () => {
  const f = freshEnvironment();
  assert.equal(cfSh(f).status, 2);
  assert.equal(cfSh(f, "production", "workers", "list").status, 2);
  assert.equal(cfSh(f, "operator", "preview", "workers", "list").status, 2);
});
