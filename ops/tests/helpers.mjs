// Test fixture: a real bare origin, a clone, and a linked detached worktree that holds a copy of the release tooling.
// Every Cloudflare and wrangler call is a fake binary at the pinned (gitignored) node_modules/.bin path. No network.
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const OPS = join(dirname(fileURLToPath(import.meta.url)), "..");
export const DOMAIN = "practical-ai-leadership.com";
export const TOKENS = { read: "tok-read-0001", staging: "tok-stage-0001", production: "tok-prod-0001" };
export const IDS = {
  account: "acct0001",
  zone: "zone0001",
  read: "id-read-0001",
  staging: "id-stage-0001",
  production: "id-prod-0001",
};
export const sha256 = (value) => createHash("sha256").update(value).digest("hex");

const gitEnv = {
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_AUTHOR_NAME: "Test",
  GIT_AUTHOR_EMAIL: "test@example.invalid",
  GIT_COMMITTER_NAME: "Test",
  GIT_COMMITTER_EMAIL: "test@example.invalid",
};
export const git = (cwd, ...args) =>
  execFileSync("git", args, { cwd, encoding: "utf8", env: { ...process.env, ...gitEnv } }).trim();

const FAKE_CF = `#!/bin/sh
d=$(dirname "$0")
echo "$*" >> "$d/calls.log"
if [ "$1 $2 $3" = "accounts tokens verify" ] || [ "$1 $2 $3" = "user tokens verify" ]; then
  case "$CLOUDFLARE_API_TOKEN" in
    ${TOKENS.read}) id=${IDS.read} ;;
    ${TOKENS.staging}) id=${IDS.staging} ;;
    ${TOKENS.production}) id=${IDS.production} ;;
    *) id=unknown ;;
  esac
  [ ! -f "$d/verify-id" ] || id=$(cat "$d/verify-id")
  printf '{"id":"%s","status":"active"}\\n' "$id"
  exit 0
fi
if [ "$1" = deploy ]; then
  if [ -f "$d/fail-deploy" ]; then echo "upload failed"; exit 1; fi
  echo "Uploaded. Current Version ID: ver-$$"
  exit 0
fi
echo "{}"
`;

const SITE_JUSTFILE = `set shell := ["/bin/sh", "-eu", "-c"]

check:
    test -f package.stub

build:
    mkdir -p out
    echo built > out/index.html
    env | grep '^NEXT_PUBLIC' | sort > out/env.txt || true
`;

export function freshEnvironment({
  identifiers = true,
  idOverrides = {},
  postHogFresh = true,
  headersScript = true,
  emptyBuild = false,
  analytics = true,
  productionToken = "phc_productiontoken",
} = {}) {
  const root = mkdtempSync(join(tmpdir(), "pal-release-"));
  const bare = join(root, "origin.git");
  const clone = join(root, "clone");
  const worktree = join(root, "worktree");
  git(root, "init", "--bare", "-b", "main", bare);
  mkdirSync(clone);
  git(clone, "init", "-q", "-b", "main");
  git(clone, "remote", "add", "origin", bare);
  cpSync(OPS, join(clone, "ops"), {
    recursive: true,
    // Release records (gate texts, ledgers, evidence) of the real worktree never enter a fixture.
    filter: (path) =>
      !path.includes("node_modules") &&
      !path.includes(`${OPS}/tests`) &&
      !(path.startsWith(`${OPS}/releases/`) && path !== `${OPS}/releases/README.md`),
  });
  const ids = join(clone, "ops/resource-identifiers.env");
  if (identifiers) {
    const values = {
      PAL_CF_ACCOUNT_ID: IDS.account,
      PAL_CF_ZONE_ID: IDS.zone,
      PAL_CF_STAGING_TOKEN_ID: IDS.staging,
      PAL_CF_PRODUCTION_TOKEN_ID: IDS.production,
      PAL_CF_READ_TOKEN_ID: IDS.read,
      ...idOverrides,
    };
    writeFileSync(ids, `${Object.entries(values).map(([key, value]) => `${key}=${value}`).join("\n")}\n`);
  }
  cpSync(join(OPS, "../site/cloudflare-deploy"), join(clone, "site/cloudflare-deploy"), {
    recursive: true,
    filter: (path) => !path.includes("node_modules"),
  });
  mkdirSync(join(clone, "site/scripts"), { recursive: true });
  writeFileSync(
    join(clone, "site/Justfile"),
    emptyBuild ? SITE_JUSTFILE.replace("    mkdir -p out\n    echo built > out/index.html\n    env | grep '^NEXT_PUBLIC' | sort > out/env.txt || true", "    true") : SITE_JUSTFILE,
  );
  writeFileSync(join(clone, "site/package.stub"), "stub\n");
  if (headersScript)
    writeFileSync(
      join(clone, "site/scripts/prepare_environment_headers.mjs"),
      "console.log(`headers ${process.argv[2]}`);\n",
    );
  if (analytics) {
    mkdirSync(join(clone, "site/analytics"), { recursive: true });
    writeFileSync(
      join(clone, "site/analytics/posthog-projects.json"),
      JSON.stringify({
        schema_version: 1,
        host: "https://eu.i.posthog.com",
        ui_host: "https://eu.posthog.com",
        projects: [
          { deployment: "staging", project_id: 1, token: "phc_stagingtoken" },
          { deployment: "production", project_id: productionToken ? 2 : null, token: productionToken },
        ],
      }),
    );
    // Stand-in for the site's check: names the deployment and refuses a missing token.
    writeFileSync(
      join(clone, "site/analytics/check-env.mjs"),
      "import { readFileSync } from 'node:fs';\nconst d = JSON.parse(readFileSync('analytics/posthog-projects.json', 'utf8'));\nconst off = d.projects.some((p) => p.deployment === process.argv[2] && typeof p.analytics_off === 'string' && p.analytics_off && p.token === null);\nif (!off && !process.env.NEXT_PUBLIC_PAL_POSTHOG_TOKEN) { console.error(`check-env ${process.argv[2]}: token missing`); process.exit(1); }\nconsole.log(`check-env ${process.argv[2]}: pass`);\n",
    );
  }
  writeFileSync(join(clone, ".gitignore"), "node_modules/\nout/\n.cloudflare/\n");
  git(clone, "add", "-A");
  git(clone, "commit", "-q", "-m", "fixture");
  git(clone, "push", "-q", "origin", "HEAD:main");
  git(clone, "fetch", "-q", "origin");
  git(clone, "worktree", "add", "-q", "--detach", worktree, "origin/main");
  const sha = git(worktree, "rev-parse", "HEAD");

  for (const dir of ["ops/cf-cli", "site/cloudflare-deploy"]) {
    const bin = join(worktree, dir, "node_modules/.bin");
    mkdirSync(bin, { recursive: true });
    writeFileSync(join(bin, "cf"), FAKE_CF, { mode: 0o755 });
  }
  const cfgDir = join(root, "config");
  mkdirSync(cfgDir);
  for (const purpose of ["read", "staging", "production"])
    writeFileSync(join(cfgDir, `cloudflare-${purpose}.env`), `CLOUDFLARE_API_TOKEN=${TOKENS[purpose]}\n`);
  const posthog = join(root, "posthog.json");
  const retrieved = new Date(Date.now() - (postHogFresh ? 3600_000 : 30 * 3600_000)).toISOString();
  writeFileSync(posthog, JSON.stringify({ retrieved_at: retrieved }));

  const fixture = { root, bare, clone, worktree, sha, cfgDir, posthog, counter: 0 };
  fixture.fakeCalls = (dir = "ops/cf-cli") => {
    const log = join(worktree, dir, "node_modules/.bin/calls.log");
    return existsSync(log) ? readFileSync(log, "utf8") : "";
  };
  fixture.run = (script, args, extraEnv = {}, cwd = worktree) =>
    spawnSync("sh", [script, ...args], {
      cwd,
      encoding: "utf8",
      env: {
        ...process.env,
        ...gitEnv,
        CLOUDFLARE_API_TOKEN: "",
        PAL_CF_CONFIG_DIR: cfgDir,
        PAL_POSTHOG_SETTINGS_FILE: posthog,
        PAL_BUILD_COMMIT: sha,
        ...extraEnv,
      },
    });
  fixture.deploy = (environment, extraEnv = {}, cwd = worktree) =>
    fixture.run(join(cwd, "ops/scripts/deploy_environment.sh"), environment ? [environment] : [], extraEnv, cwd);
  return fixture;
}

// ---- Cloudflare evidence fixtures ----
const record = (id, type, name, content) => ({ id, type, name, content, proxied: false, ttl: 300 });
export const GITHUB_PAGES = [
  record("gh1", "A", DOMAIN, "185.199.108.153"),
  record("gh2", "A", DOMAIN, "185.199.109.153"),
  record("gh3", "A", DOMAIN, "185.199.110.153"),
  record("gh4", "CNAME", `www.${DOMAIN}`, "vmalyi.github.io"),
];
export const MAIL = [
  record("mx1", "MX", DOMAIN, "smtp.google.com"),
  record("txt1", "TXT", DOMAIN, "google-site-verification=abc"),
  record("dmarc1", "TXT", `_dmarc.${DOMAIN}`, "v=DMARC1; p=none"),
];
export const BASE_RECORDS = [...GITHUB_PAGES, ...MAIL];
const PROTECTED = (r) => ["MX", "TXT"].includes(r.type);
const customDomain = (name) => ({ ...record(`cd-${name}`, "AAAA", name, "100::"), proxied: true, ttl: 1 });

const inventory = (records) =>
  `${JSON.stringify({ schema_version: 1, account_id: IDS.account, zone_id: IDS.zone, records }, null, 2)}\n`;

export function writeEvidence(fixture, name, text) {
  const path = `ops/releases/evidence/${name}`;
  mkdirSync(join(fixture.worktree, "ops/releases/evidence"), { recursive: true });
  writeFileSync(join(fixture.worktree, path), text);
  return { path, sha256: sha256(text) };
}

export function writePreflight(fixture, environment, { records = BASE_RECORDS, observedAt, custom = false, name } = {}) {
  fixture.counter += 1;
  const tag = name ?? `${environment}-${fixture.counter}`;
  const host = environment === "production" ? DOMAIN : `staging.${DOMAIN}`;
  const dns = writeEvidence(fixture, `dns-before-${tag}.json`, inventory(records));
  const mail = writeEvidence(fixture, `mail-before-${tag}.json`, inventory(records.filter(PROTECTED)));
  const snapshot = {
    schema_version: 1,
    kind: "preflight",
    environment,
    account_id: IDS.account,
    zone_id: IDS.zone,
    observed_at: observedAt ?? new Date().toISOString(),
    site: { worker: `pal-site-${environment}`, host, custom_domain_present: custom },
    dns_before: dns,
    mail_before: mail,
    host_collisions_clear: true,
  };
  const path = join(fixture.worktree, `ops/releases/evidence/preflight-${tag}.json`);
  writeFileSync(path, `${JSON.stringify(snapshot, null, 2)}\n`);
  return path;
}

export function writePostDeploy(fixture, environment, versionId, { before = BASE_RECORDS } = {}) {
  const host = environment === "production" ? DOMAIN : `staging.${DOMAIN}`;
  const after =
    environment === "production"
      ? [...before.filter((r) => !GITHUB_PAGES.some((g) => g.id === r.id)), customDomain(host)]
      : [...before, customDomain(host)];
  fixture.counter += 1;
  const tag = `${environment}-${fixture.counter}`;
  const dns = writeEvidence(fixture, `dns-after-${tag}.json`, inventory(after));
  const mail = writeEvidence(fixture, `mail-after-${tag}.json`, inventory(after.filter(PROTECTED)));
  const snapshot = {
    schema_version: 1,
    kind: "post_deploy",
    environment,
    account_id: IDS.account,
    zone_id: IDS.zone,
    observed_at: new Date().toISOString(),
    site: { worker: `pal-site-${environment}`, host, deployment_id: "dep-1", version_id: versionId },
    dns_after: dns,
    mail_after: mail,
  };
  const path = join(fixture.worktree, `ops/releases/evidence/post-deploy-${tag}.json`);
  writeFileSync(path, `${JSON.stringify(snapshot, null, 2)}\n`);
  return path;
}

export const nodeScript = (fixture, script, args, extraEnv = {}) =>
  spawnSync("node", [join(fixture.worktree, "ops/scripts", script), ...args], {
    cwd: fixture.worktree,
    encoding: "utf8",
    env: { ...process.env, ...gitEnv, PAL_BUILD_COMMIT: fixture.sha, ...extraEnv },
  });

export const latestAttemptDir = (fixture, environment) => {
  const base = join(fixture.worktree, "ops/releases/deployment-attempts", environment);
  const names = existsSync(base) ? execFileSync("ls", [base], { encoding: "utf8" }).split("\n").filter(Boolean) : [];
  return names.length ? join(base, names.sort().at(-1)) : undefined;
};

// A complete Stage run: upload, identity record, one passing check, PASS manifest. Returns what production needs.
export function runStageFlow(fixture, { checks = [{ id: "stage-check-1", status: "PASS" }] } = {}) {
  const preflight = writePreflight(fixture, "staging");
  const upload = fixture.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: preflight });
  if (upload.status !== 0) throw new Error(`Stage upload failed: ${upload.stdout}${upload.stderr}`);
  const attempt = latestAttemptDir(fixture, "staging");
  const recordPath = `${attempt.slice(fixture.worktree.length + 1)}/release-attempt.json`;
  const version = JSON.parse(readFileSync(join(attempt, "release-attempt.json"), "utf8")).components.site.version_id;
  const post = writePostDeploy(fixture, "staging", version);
  const identity = nodeScript(fixture, "record_cloudflare_identity.mjs", [
    recordPath,
    post,
    "ops/releases/staging-cloudflare-identities.jsonl",
    "ops/releases/staging-deployment-attempts.jsonl",
  ]);
  if (identity.status !== 0) throw new Error(`identity failed: ${identity.stderr}`);
  const list = checks.map(({ id, status }, index) => ({
    id,
    status,
    evidence: writeEvidence(fixture, `check-${index}.txt`, `${id} ${status}\n`).path,
  }));
  writeEvidence(fixture, "checks.json", JSON.stringify(list));
  const manifest = join(fixture.worktree, `ops/releases/stage-pass-${fixture.counter}.json`);
  const created = nodeScript(fixture, "stage-pass-manifest.mjs", ["create", recordPath, "ops/releases/evidence/checks.json", manifest]);
  return { preflight, recordPath, manifest, digest: created.stdout.trim(), created };
}

export const writeGate = (fixture, id = "written-go", text = "Go for this release, Viktor.\n") => {
  const dir = join(fixture.worktree, "ops/releases/gates-production");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${id}.txt`), text);
};
