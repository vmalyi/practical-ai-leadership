import { defineConfig, devices } from "@playwright/test";

// Without this, every killed Chrome leaves a full app copy in the
// macOS temp folder (code_sign_clone).
const noAppCopy = ["--disable-features=MacAppCodeSignClone"];
export default defineConfig({
  testDir: "./tests/browser",
  webServer: {
    command: "python3 scripts/serve_static.py",
    port: 8788,
    reuseExistingServer: false,
  },
  use: { baseURL: "http://127.0.0.1:8788" },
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
