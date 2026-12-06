import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import test from "node:test";
import { OPS } from "./helpers.mjs";

const SITE_DEPLOY = join(OPS, "../site/cloudflare-deploy");
const SKIP = new Set(["node_modules", ".cloudflare", ".git"]);
function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (SKIP.has(entry)) continue;
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) yield* walk(path);
    else yield path;
  }
}
// Built from fragments so this file does not match its own scan.
const FORBIDDEN = [
  ["SE", "NGI", "_"],
  ["se", "ngi", "-site"],
  ["se", "ngi", ".ai"],
  ["hedge", "hog"],
  [".config/", "se", "ngi"],
  ["op", " read"],
  ["APPRO", "VAL"],
].map((parts) => parts.join(""));

test("no ops file keeps a reference-project name, secret path or removed approval path", () => {
  // Gate texts quote Viktor's words verbatim (they may name the reference site); they are records, not tooling.
  const files = [...walk(OPS)].filter((path) => !relative(OPS, path).startsWith("releases/gates-"));
  assert.ok(files.length > 20, `only ${files.length} files found`);
  for (const path of files) {
    const text = readFileSync(path, "utf8");
    for (const word of FORBIDDEN) assert.ok(!text.includes(word), `${relative(OPS, path)} contains "${word}"`);
  }
});

test("the Worker config folder has no reference-project name in any case", () => {
  const files = [...walk(SITE_DEPLOY)].filter((path) => !path.endsWith("package-lock.json"));
  assert.ok(files.length >= 5, `only ${files.length} files found`);
  const name = ["se", "ngi"].join("");
  for (const path of files) assert.ok(!readFileSync(path, "utf8").toLowerCase().includes(name), relative(SITE_DEPLOY, path));
});

test("the lockfiles are the PAL packages", () => {
  for (const [dir, name] of [[OPS + "/cf-cli", "pal-cf-cli"], [SITE_DEPLOY, "pal-site-cloudflare-deploy"]]) {
    assert.equal(JSON.parse(readFileSync(join(dir, "package-lock.json"), "utf8")).name, name);
    assert.equal(JSON.parse(readFileSync(join(dir, "package.json"), "utf8")).name, name);
  }
});

test("every release shell script parses (sh -n)", () => {
  const scripts = [...walk(OPS)].filter((path) => path.endsWith(".sh") && !path.includes("/tests/"));
  assert.ok(scripts.length >= 5, `only ${scripts.length} scripts found`);
  for (const path of scripts) {
    const shell = readFileSync(path, "utf8").startsWith("#!/bin/bash") ? "bash" : "sh";
    const result = spawnSync(shell, ["-n", path], { encoding: "utf8" });
    assert.equal(result.status, 0, `${relative(OPS, path)}: ${result.stderr}`);
  }
});

test("the build output folder is one value in the scripts and the Worker config", () => {
  const contract = readFileSync(join(OPS, "scripts/release-contract.mjs"), "utf8");
  const build = readFileSync(join(OPS, "scripts/build_environment.sh"), "utf8");
  const wrangler = readFileSync(join(SITE_DEPLOY, "wrangler.config.ts"), "utf8");
  assert.match(contract, /SITE_OUT_DIR = "site\/out"/);
  assert.match(build, /site_out=site\/out/);
  // ../out seen from site/cloudflare-deploy is site/out
  assert.match(wrangler, /assetsDirectory: "\.\.\/out"/);
});

test("the site config check passes", () => {
  const result = spawnSync("node", [join(SITE_DEPLOY, "check-config.mjs")], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
});

test("the Worker config refuses to resolve without the account ID, and names no account", () => {
  const config = readFileSync(join(SITE_DEPLOY, "cloudflare.config.ts"), "utf8");
  assert.match(config, /process\.env\.PAL_CF_ACCOUNT_ID/);
  assert.match(config, /if \(!id\)/);
  assert.ok(!/accountId:\s*"/.test(config));
});

test("no secrets file or token value is committed: identifiers hold only the five empty or ID keys", () => {
  const text = readFileSync(join(OPS, "resource-identifiers.env"), "utf8");
  const keys = text.split("\n").filter((line) => /^[A-Z_]+=/.test(line)).map((line) => line.split("=")[0]);
  assert.deepEqual(keys, [
    "PAL_CF_ACCOUNT_ID",
    "PAL_CF_ZONE_ID",
    "PAL_CF_STAGING_TOKEN_ID",
    "PAL_CF_PRODUCTION_TOKEN_ID",
    "PAL_CF_READ_TOKEN_ID",
  ]);
  assert.ok(!text.includes("CLOUDFLARE_API_TOKEN"));
});
