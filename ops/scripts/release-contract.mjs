// Fixed release facts and the committed non-secret identifiers. One place; the other scripts import it.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
export const OPS_DIR = join(SCRIPT_DIR, "..");
export const REPO_ROOT = join(OPS_DIR, "..");
export const ENVIRONMENTS = ["staging", "production"];

export const DOMAIN = "practical-ai-leadership.com";
export const TARGETS = {
  staging: { worker: "pal-site-staging", host: `staging.${DOMAIN}` },
  production: { worker: "pal-site-production", host: DOMAIN },
};
// The only hosts a Worker Custom Domain may take away records from (production apex and www).
export const PRODUCTION_BLOCKER_HOSTS = [DOMAIN, `www.${DOMAIN}`];

// The static build the Worker serves. site/cloudflare-deploy/wrangler.config.ts points at the same folder
// (assetsDirectory "../out"); a test keeps the two equal.
export const SITE_OUT_DIR = "site/out";

// Gate texts production needs, one file each in ops/releases/gates-production/<id>.txt.
export const PRODUCTION_GATES = ["written-go"];

export const IDENTIFIER_KEYS = [
  "PAL_CF_ACCOUNT_ID",
  "PAL_CF_ZONE_ID",
  "PAL_CF_STAGING_TOKEN_ID",
  "PAL_CF_PRODUCTION_TOKEN_ID",
  "PAL_CF_READ_TOKEN_ID",
];

export function readIdentifiers(file = join(OPS_DIR, "resource-identifiers.env")) {
  const values = Object.fromEntries(IDENTIFIER_KEYS.map((key) => [key, ""]));
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match && match[1] in values) values[match[1]] = match[2].trim().replace(/^["']|["']$/g, "");
  }
  return values;
}

// The account and zone IDs, or an error that names the empty key. Scripts that talk about Cloudflare call this first.
export function requirePlatform() {
  const ids = readIdentifiers();
  for (const key of ["PAL_CF_ACCOUNT_ID", "PAL_CF_ZONE_ID"])
    if (!ids[key])
      throw new Error(
        `${key} is empty in ops/resource-identifiers.env; the zone must be on Cloudflare first`,
      );
  return { account_id: ids.PAL_CF_ACCOUNT_ID, zone_id: ids.PAL_CF_ZONE_ID, ...TARGETS };
}

export const isFullSha = (value) => /^[0-9a-f]{40}$/.test(value ?? "");
export const isDigest = (value) => /^[0-9a-f]{64}$/.test(value ?? "");

// ---- Release evidence: the closed check lists (verify_environment.mjs, release-evidence.mjs) ----
// A draft, a manual file or a final manifest must carry exactly these IDs. A missing ID is a failure, never a pass.
export const PRODUCTION_ORIGIN = `https://${DOMAIN}`;
export const COMMAND_CHECK_IDS = [
  "pages-200-html",
  "missing-path-404",
  "redirects-301",
  "home-200-new-h1",
  "no-hash-links",
  "canonical-and-sitemap",
  "seo-files-200",
  "structured-data",
  "indexing-header",
  "cloudflare-headers",
];
export const BROWSER_CHECK_IDS = [
  "hero-video-play",
  "booking-buttons",
  "third-party-hosts",
  "responsive-no-overflow",
  "keyboard-and-structure",
];
export const analyticsCheckIds = (environment) => [
  "consent-before-choice",
  "consent-reject",
  "consent-accept-events",
  "consent-withdraw",
  "posthog-readback",
  ...(environment === "production" ? ["search-console-sitemap", "indexnow-ping"] : []),
];
export const VERDICTS = ["PASS", "AWAITING_MANUAL_EVIDENCE", "BLOCKED", "FAIL"];
