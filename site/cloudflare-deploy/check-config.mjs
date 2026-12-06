// Static check of the Worker configuration: names, hosts, switches and the asset folder.
// Run by `just config-check`. It reads the files as text, so it needs no installed packages.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const config = readFileSync(
  new URL("./cloudflare.config.ts", import.meta.url),
  "utf8",
);
const wrangler = readFileSync(
  new URL("./wrangler.config.ts", import.meta.url),
  "utf8",
);

const section = (name) => {
  const start = config.indexOf(`function ${name}()`);
  assert.ok(start >= 0, `${name} is missing`);
  const end = config.indexOf("\n}\n", start);
  return config.slice(start, end);
};
const expected = {
  modeStaging: {
    worker: "pal-site-staging",
    domain: "staging.practical-ai-leadership.com",
  },
  modeProduction: {
    worker: "pal-site-production",
    domain: "practical-ai-leadership.com",
  },
};
for (const [name, { worker, domain }] of Object.entries(expected)) {
  const text = section(name);
  assert.ok(text.includes(`name: "${worker}"`), `${name}: Worker name`);
  assert.ok(text.includes(`domains: ["${domain}"]`), `${name}: domain`);
  assert.ok(
    text.includes("workersDev: false"),
    `${name}: workersDev must be false`,
  );
  assert.ok(
    text.includes("previewUrls: false"),
    `${name}: previewUrls must be false`,
  );
  assert.ok(
    text.includes('htmlHandling: "auto-trailing-slash"'),
    `${name}: trailing slash handling`,
  );
  assert.ok(
    text.includes('notFoundHandling: "404-page"'),
    `${name}: 404 handling`,
  );
}
assert.ok(
  !/accountId:\s*"/.test(config),
  "the account ID must come from the environment, not the file",
);
assert.ok(
  wrangler.includes('assetsDirectory: "../out"'),
  "assets must be the site build (site/out)",
);
console.log("cloudflare config check: pass");
