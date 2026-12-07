import { defineConfig, devices } from "@playwright/test";
import { live } from "./tests/browser/live-target";

// Without this, every killed Chrome leaves a full app copy in the
// macOS temp folder (code_sign_clone).
const noAppCopy = ["--disable-features=MacAppCodeSignClone"];
// Another worktree's server may hold 8788; scripts/serve_static.py reads the same variable.
const port = Number(process.env.PAL_SITE_PORT ?? "8788");
export default defineConfig({
  testDir: "./tests/browser",
  // PAL_SITE_URL set: run against that live host (checked in live-target.ts), start no server.
  webServer: live
    ? undefined
    : {
        command: "python3 scripts/serve_static.py",
        port,
        reuseExistingServer: false,
      },
  // English browser locale for every spec: this Mac's system locale is German, and English pages send German
  // browsers to the German page (P1-WP-12). tests/browser/languages.spec.ts sets German where it tests that.
  use: {
    baseURL: live ? live.origin : `http://127.0.0.1:${port}`,
    locale: "en-US",
  },
  projects: [
    {
      name: "chrome",
      use: {
        ...devices["Desktop Chrome"],
        channel: "chrome",
        launchOptions: { args: noAppCopy },
      },
    },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    { name: "iphone", use: { ...devices["iPhone 13"] } },
  ],
});
