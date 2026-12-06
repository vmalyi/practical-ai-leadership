// The snapshot writer against a fake Cloudflare API (no network): in-process with a stub fetch, and through
// cf_env.sh with a local HTTP server and the fake cf binary, ending in the real guards.
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { validatePreflightSnapshot } from "../scripts/cloudflare-evidence.mjs";
import { makeClient } from "../scripts/cloudflare-api.mjs";
import { writeSnapshot } from "../scripts/cloudflare-snapshot.mjs";
import { readIdentifiers } from "../scripts/release-contract.mjs";
import { BASE_RECORDS, DOMAIN, IDS, freshEnvironment, latestAttemptDir, nodeScript, writePreflight } from "./helpers.mjs";

// ---- fake API ----
function fakeApi(ids, state) {
  const ok = (result, extra = {}) => ({ status: 200, body: { success: true, errors: [], result, ...extra } });
  return (url) => {
    const path = url.pathname.replace(/^\/client\/v4/, "");
    if (state.fail === path) return { status: 403, body: { success: false, errors: [{ code: 9109, message: "Unauthorized" }] } };
    if (path === `/zones/${ids.zone}`)
      return ok({ id: state.zoneId ?? ids.zone, name: DOMAIN, status: "pending", account: { id: state.accountId ?? ids.account } });
    if (path === `/zones/${ids.zone}/dns_records`) {
      const page = Number(url.searchParams.get("page") ?? 1);
      const size = state.pageSize ?? 100;
      const all = state.records;
      return ok(all.slice((page - 1) * size, page * size), { result_info: { total_pages: Math.max(1, Math.ceil(all.length / size)) } });
    }
    if (path === `/accounts/${ids.account}/workers/scripts`) return ok(state.workers.map((id) => ({ id })));
    if (path === `/accounts/${ids.account}/workers/domains`) return ok(state.domains);
    const m = path.match(/\/workers\/scripts\/([^/]+)\/deployments$/);
    if (m) return ok({ deployments: state.deployments });
    return { status: 404, body: { success: false, errors: [{ code: 7003, message: `no route ${path}` }] } };
  };
}
const stubFetch = (handler) => async (url) => {
  const { status, body } = handler(url);
  return { ok: status < 300, status, json: async () => body };
};
const apiRecords = BASE_RECORDS.map(({ id, type, name, content }) => ({ id, type, name, content, proxied: false, ttl: 300, extra: "x" }));
const newState = (over = {}) => ({ records: [...apiRecords], workers: [], domains: [], deployments: [], ...over });
const inProcess = (state, ids = readIdentifiers()) =>
  makeClient({
    token: "tok-secret-value",
    fetchImpl: stubFetch(fakeApi({ account: ids.PAL_CF_ACCOUNT_ID, zone: ids.PAL_CF_ZONE_ID }, state)),
  });
const outDir = () => mkdtempSync(join(tmpdir(), "pal-snap-"));

test("a preflight written from the API passes the preflight validator, with a mail inventory of MX, TXT and _dmarc", async () => {
  const dir = outDir();
  const result = await writeSnapshot({ kind: "preflight", environment: "staging", outDir: dir, client: inProcess(newState()) });
  assert.equal(result.records, 7);
  assert.equal(result.customDomainPresent, false);
  assert.equal(result.workerPresent, false);
  const snapshot = JSON.parse(readFileSync(result.path, "utf8"));
  validatePreflightSnapshot(snapshot, { baseDirectory: ".", now: Date.now(), maxObservationAgeSeconds: 120 });
  const mail = JSON.parse(readFileSync(snapshot.mail_before.path, "utf8")).records;
  assert.deepEqual(mail.map((r) => r.id).sort(), ["dmarc1", "mx1", "txt1"]);
  const dns = JSON.parse(readFileSync(snapshot.dns_before.path, "utf8")).records;
  assert.deepEqual(Object.keys(dns[0]).sort(), ["content", "id", "name", "proxied", "ttl", "type"]);
});

test("records on a second page are read", async () => {
  const result = await writeSnapshot({
    kind: "preflight", environment: "staging", outDir: outDir(), client: inProcess(newState({ pageSize: 2 })),
  });
  assert.equal(result.records, 7);
});

test("an empty DNS list, a zone or account mismatch and an API error are refused", async () => {
  const run = (state) => writeSnapshot({ kind: "preflight", environment: "staging", outDir: outDir(), client: inProcess(state) });
  await assert.rejects(run(newState({ records: [] })), /no records/);
  await assert.rejects(run(newState({ zoneId: "other" })), /does not match/);
  await assert.rejects(run(newState({ accountId: "other" })), /does not match/);
  const ids = readIdentifiers();
  await assert.rejects(run(newState({ fail: `/zones/${ids.PAL_CF_ZONE_ID}/dns_records` })), /refused \(HTTP 403\).*Unauthorized/);
  await assert.rejects(run(newState({ fail: `/accounts/${ids.PAL_CF_ACCOUNT_ID}/workers/domains` })), /refused \(HTTP 403\)/);
});

test("a Custom Domain on another Worker, or a record at the Stage host, is refused; the token never appears in an error", async () => {
  const run = (state) => writeSnapshot({ kind: "preflight", environment: "staging", outDir: outDir(), client: inProcess(state) });
  await assert.rejects(run(newState({ domains: [{ hostname: `staging.${DOMAIN}`, service: "other-worker" }] })), /another Worker/);
  const blocker = { id: "b1", type: "CNAME", name: `staging.${DOMAIN}`, content: "x.example.net", proxied: false, ttl: 300 };
  await assert.rejects(run(newState({ records: [...apiRecords, blocker] })), (e) => /would block the Stage Custom Domain/.test(e.message) && !e.message.includes("tok-secret"));
  const present = await run(newState({ domains: [{ hostname: `staging.${DOMAIN}`, service: "pal-site-staging" }], workers: ["pal-site-staging"] }));
  assert.equal(present.customDomainPresent, true);
  assert.equal(present.workerPresent, true);
});

test("a post-deploy snapshot needs the Worker and one version at 100%", async () => {
  const run = (state) => writeSnapshot({ kind: "post-deploy", environment: "staging", outDir: outDir(), client: inProcess(state) });
  await assert.rejects(run(newState()), /does not exist/);
  await assert.rejects(run(newState({ workers: ["pal-site-staging"] })), /no deployments/);
  const split = [{ id: "d1", versions: [{ version_id: "v1", percentage: 50 }, { version_id: "v2", percentage: 50 }] }];
  await assert.rejects(run(newState({ workers: ["pal-site-staging"], deployments: split })), /one version at 100%/);
  const good = [
    { id: "d-old", created_on: "2026-12-01T00:00:00Z", versions: [{ version_id: "v-old", percentage: 100 }] },
    { id: "d-new", created_on: "2026-12-06T00:00:00Z", versions: [{ version_id: "v-new", percentage: 100 }] },
  ];
  const result = await run(newState({ workers: ["pal-site-staging"], deployments: good }));
  assert.equal(result.versionId, "v-new");
});

// ---- through cf_env.sh, a local server and the real guards ----
const execAsync = (file, args, options) =>
  new Promise((resolve) => execFile(file, args, { encoding: "utf8", ...options }, (error, stdout, stderr) => resolve({ status: error ? (error.code ?? 1) : 0, stdout, stderr })));

async function withServer(handlerFor, body) {
  const holder = { handler: null };
  const server = createServer((req, res) => {
    const { status, body: payload } = holder.handler(new URL(req.url, "http://x"));
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(payload));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  try {
    return await body(`http://127.0.0.1:${server.address().port}/client/v4`, (state) => (holder.handler = handlerFor(state)));
  } finally {
    server.close();
  }
}

test("through cf_env.sh: the writer's Stage preflight deploys, and its post-deploy snapshot is accepted by the identity recorder", async () => {
  const f = freshEnvironment();
  const ids = { account: IDS.account, zone: IDS.zone };
  const cfEnv = join(f.worktree, "ops/cf-cli/cf_env.sh");
  const state = newState();
  const snap = (kind, dir) =>
    execAsync("sh", [cfEnv, "read", "node", join(f.worktree, "ops/scripts/cloudflare-snapshot.mjs"), kind, "staging", dir], {
      cwd: f.worktree, env: { ...process.env, PAL_CF_CONFIG_DIR: f.cfgDir, PAL_CF_API_BASE: state.base },
    });
  await withServer((s) => fakeApi(ids, s), async (base, install) => {
    state.base = base;
    install(state);
    const pre = await snap("preflight", join(f.worktree, "ops/releases/evidence"));
    assert.equal(pre.status, 0, pre.stderr);
    assert.ok(!pre.stdout.includes("tok-read") && !pre.stderr.includes("tok-read"));
    const preflight = pre.stdout.trim();
    const upload = f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: preflight });
    assert.equal(upload.status, 0, upload.stdout + upload.stderr);
    const attempt = latestAttemptDir(f, "staging");
    const recordPath = `${attempt.slice(f.worktree.length + 1)}/release-attempt.json`;
    const version = JSON.parse(readFileSync(join(attempt, "release-attempt.json"), "utf8")).components.site.version_id;
    // Cloudflare after the upload: the Worker, its Custom Domain record and the deployment.
    state.workers = ["pal-site-staging"];
    state.records = [...apiRecords, { id: "cd1", type: "AAAA", name: `staging.${DOMAIN}`, content: "100::", proxied: true, ttl: 1 }];
    state.deployments = [{ id: "dep-9", created_on: new Date().toISOString(), versions: [{ version_id: version, percentage: 100 }] }];
    const post = await snap("post-deploy", join(f.worktree, "ops/releases/evidence"));
    assert.equal(post.status, 0, post.stderr);
    const recorded = nodeScript(f, "record_cloudflare_identity.mjs", [
      recordPath, post.stdout.trim(), "ops/releases/staging-cloudflare-identities.jsonl", "ops/releases/staging-deployment-attempts.jsonl",
    ]);
    assert.equal(recorded.status, 0, recorded.stderr);
    assert.match(readFileSync(join(f.worktree, "ops/releases/staging-cloudflare-identities.jsonl"), "utf8"), /dep-9/);
  });
});

test("through cf_env.sh: an empty zone is refused with a non-zero exit, and the writer refuses to run without the read scope", async () => {
  const f = freshEnvironment();
  const script = join(f.worktree, "ops/scripts/cloudflare-snapshot.mjs");
  await withServer((s) => fakeApi({ account: IDS.account, zone: IDS.zone }, s), async (base, install) => {
    install(newState({ records: [] }));
    const result = await execAsync("sh", [join(f.worktree, "ops/cf-cli/cf_env.sh"), "read", "node", script, "preflight", "staging", outDir()], {
      cwd: f.worktree, env: { ...process.env, PAL_CF_CONFIG_DIR: f.cfgDir, PAL_CF_API_BASE: base },
    });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /no records/);
    const staging = await execAsync("sh", [join(f.worktree, "ops/cf-cli/cf_env.sh"), "staging", "node", script, "preflight", "staging", outDir()], {
      cwd: f.worktree, env: { ...process.env, PAL_CF_CONFIG_DIR: f.cfgDir, PAL_CF_API_BASE: base },
    });
    assert.notEqual(staging.status, 0);
    assert.match(staging.stderr, /read only/);
  });
});
