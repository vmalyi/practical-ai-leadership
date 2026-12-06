#!/usr/bin/env node
// Checks every written input before a deploy touches anything.
//   node validate-deploy-inputs.mjs <environment> <preflight.json> [<stage manifest> <stage manifest sha256>]
// Environment: PAL_BUILD_COMMIT (full SHA). Production also needs ops/releases/gates-production/<gate>.txt for every
// gate in release-contract.mjs, and a Stage PASS manifest for the same commit with its SHA-256.
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { validatePreflightSnapshot, evidenceSha256 } from "./cloudflare-evidence.mjs";
import { validateManifest } from "./stage-pass-manifest.mjs";
import { ENVIRONMENTS, PRODUCTION_GATES, isDigest, isFullSha } from "./release-contract.mjs";

export function checkGates(environment, directory = "ops/releases") {
  if (environment !== "production") return;
  for (const gate of PRODUCTION_GATES) {
    const path = join(directory, "gates-production", `${gate}.txt`);
    if (!existsSync(path) || !statSync(path).isFile() || readFileSync(path, "utf8").trim().length === 0)
      throw new Error(`production needs Viktor's written gate text in ${path} (missing or empty)`);
  }
}

function main() {
  const [environment, preflightPath, stagingPath, stagingDigest] = process.argv.slice(2);
  const build = process.env.PAL_BUILD_COMMIT;
  if (!isFullSha(build)) throw new Error("PAL_BUILD_COMMIT must be a full SHA");
  if (!ENVIRONMENTS.includes(environment) || !preflightPath)
    throw new Error("environment and Cloudflare preflight are required");
  checkGates(environment);
  const preflight = JSON.parse(readFileSync(preflightPath, "utf8"));
  if (preflight.environment !== environment) throw new Error("Cloudflare preflight environment is wrong");
  validatePreflightSnapshot(preflight, { baseDirectory: ".", now: Date.now(), maxObservationAgeSeconds: 120 });
  if (environment === "production") {
    if (!stagingPath || !isDigest(stagingDigest)) throw new Error("the Stage PASS manifest and its SHA-256 are required");
    const bytes = readFileSync(stagingPath);
    if (evidenceSha256(bytes) !== stagingDigest) throw new Error("the Stage PASS manifest digest is wrong");
    validateManifest(JSON.parse(bytes), { expectedCommit: build });
  } else if (stagingPath || stagingDigest) throw new Error("a Stage deploy takes no Stage manifest");
  console.log("deployment input verification: pass");
}

if (process.argv[1]?.endsWith("validate-deploy-inputs.mjs")) {
  try {
    main();
  } catch (error) {
    console.error(`deployment input verification: ${error.message}`);
    process.exitCode = 1;
  }
}
