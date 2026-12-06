// Cloudflare configuration of the PAL site Workers. One mode per environment; select it with `--mode <env>`.
// The account ID is not in the repository: ops/scripts/deploy_environment.sh passes PAL_CF_ACCOUNT_ID from
// ops/resource-identifiers.env, and the config refuses to resolve without it.
// The production Worker config exists, but nothing attaches it to the apex before the cutover release (P1-WP-11).
import { defineConfig } from "cf/config";

export const MODES = ["staging", "production"] as const;

function accountId(): string {
  const id = process.env.PAL_CF_ACCOUNT_ID;
  if (!id) {
    throw new Error(
      "PAL_CF_ACCOUNT_ID is empty; fill ops/resource-identifiers.env and deploy through ops/scripts/deploy_environment.sh",
    );
  }
  return id;
}

function modeStaging() {
  return {
    accountId: accountId(),
    worker: {
      name: "pal-site-staging",
      compatibilityDate: "2026-08-14",
      workersDev: false,
      previewUrls: false,
      assets: {
        htmlHandling: "auto-trailing-slash",
        notFoundHandling: "404-page",
      },
      domains: ["staging.practical-ai-leadership.com"],
    },
  };
}

function modeProduction() {
  return {
    accountId: accountId(),
    worker: {
      name: "pal-site-production",
      compatibilityDate: "2026-08-14",
      workersDev: false,
      previewUrls: false,
      assets: {
        htmlHandling: "auto-trailing-slash",
        notFoundHandling: "404-page",
      },
      domains: ["practical-ai-leadership.com"],
    },
  };
}

export default defineConfig((ctx) => {
  switch (ctx.mode) {
    case "staging":
      return modeStaging();
    case "production":
      return modeProduction();
    default:
      throw new Error(
        `Unknown mode ${ctx.mode}; use one of: ${MODES.join(", ")}`,
      );
  }
});
