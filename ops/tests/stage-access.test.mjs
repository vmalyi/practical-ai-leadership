// stage_access.mjs against a stateful fake Access API (no network, no Cloudflare resource).
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { makeClient } from "../scripts/cloudflare-api.mjs";
import { APP_NAME, SERVICE_TOKEN_NAME, run } from "../scripts/stage_access.mjs";
import { IDS, freshEnvironment } from "./helpers.mjs";

const SECRET = "client-secret-value-123";
function fakeAccess({ org = true } = {}) {
  const s = { tokens: [], apps: [], policies: {}, writes: [], n: 0 };
  const ok = (result) => ({ status: 200, body: { success: true, errors: [], result, result_info: { total_pages: 1 } } });
  s.handle = (method, url, body) => {
    const path = url.pathname.replace(/^\/client\/v4\/accounts\/[^/]+\/access/, "");
    if (method !== "GET") s.writes.push(`${method} ${path}`);
    if (!org)
      return { status: 400, body: { success: false, errors: [{ code: 9999, message: "access.api.error.not_enabled: Access is not enabled." }] } };
    if (path === "/service_tokens" && method === "GET") return ok(s.tokens);
    if (path === "/service_tokens" && method === "POST") {
      const t = { id: `st${++s.n}`, name: body.name, duration: body.duration, client_id: `cid${s.n}.access`, client_secret: SECRET };
      s.tokens.push({ ...t, client_secret: undefined });
      return ok(t);
    }
    if (path === "/apps" && method === "GET") return ok(s.apps);
    if (path === "/apps" && method === "POST") {
      const a = { id: `app${++s.n}`, ...body };
      s.apps.push(a);
      s.policies[a.id] = [];
      return ok(a);
    }
    const m = path.match(/^\/apps\/([^/]+)\/policies(?:\/([^/]+))?$/);
    if (m && method === "GET") return ok(s.policies[m[1]] ?? []);
    if (m && method === "POST") {
      const p = { id: `pol${++s.n}`, ...body };
      s.policies[m[1]].push(p);
      return ok(p);
    }
    if (m && method === "PUT") {
      const i = s.policies[m[1]].findIndex((p) => p.id === m[2]);
      s.policies[m[1]][i] = { id: m[2], ...body };
      return ok(s.policies[m[1]][i]);
    }
    if (m && method === "DELETE" && m[2]) {
      s.policies[m[1]] = s.policies[m[1]].filter((p) => p.id !== m[2]);
      return ok({ id: m[2] });
    }
    const a = path.match(/^\/apps\/([^/]+)$/);
    if (a && method === "DELETE") {
      s.apps = s.apps.filter((x) => x.id !== a[1]);
      return ok({ id: a[1] });
    }
    return { status: 404, body: { success: false, errors: [{ code: 7003, message: path }] } };
  };
  return s;
}
const clientFor = (s) =>
  makeClient({
    token: "tok-x",
    fetchImpl: async (url, init) => {
      const r = s.handle(init.method, url, init.body ? JSON.parse(init.body) : undefined);
      return { ok: r.status < 300, status: r.status, json: async () => r.body };
    },
  });
const harness = (s, mode, scope, envFile) => {
  const lines = [];
  return { lines, go: () => run({ mode, client: clientFor(s), scope, accountId: "acct", envFile, out: (l) => lines.push(l) }) };
};
const newEnvFile = () => join(mkdtempSync(join(tmpdir(), "pal-access-")), "stage-access.env");

test("apply creates the service token, the application and both policies; secrets only in a mode-600 file", async () => {
  const s = fakeAccess();
  const file = newEnvFile();
  const h = harness(s, "apply", "staging", file);
  await h.go();
  const printed = h.lines.join("\n");
  assert.ok(!printed.includes(SECRET) && !printed.includes("cid1.access"), "no secret on stdout");
  assert.equal(statSync(file).mode & 0o777, 0o600);
  assert.equal(readFileSync(file, "utf8"), `CF_ACCESS_CLIENT_ID=cid1.access\nCF_ACCESS_CLIENT_SECRET=${SECRET}\n`);
  assert.equal(s.tokens[0].name, SERVICE_TOKEN_NAME);
  assert.equal(s.tokens[0].duration, "8760h");
  const app = s.apps[0];
  assert.deepEqual([app.name, app.domain, app.type, app.session_duration], [APP_NAME, "staging.practical-ai-leadership.com", "self_hosted", "24h"]);
  const [allow, service] = s.policies[app.id];
  assert.deepEqual([allow.name, allow.decision, allow.include], ["allow viktor", "allow", [{ email: { email: "viktor@practical-ai-leadership.com" } }]]);
  assert.deepEqual([service.name, service.decision, service.include], ["service token", "non_identity", [{ service_token: { token_id: s.tokens[0].id } }]]);
});

test("a second apply changes nothing and the secret file stays as it was", async () => {
  const s = fakeAccess();
  const file = newEnvFile();
  await harness(s, "apply", "staging", file).go();
  const before = readFileSync(file, "utf8");
  const writes = s.writes.length;
  const again = harness(s, "apply", "staging", file);
  await again.go();
  assert.equal(s.writes.length, writes);
  assert.equal(readFileSync(file, "utf8"), before);
  assert.match(again.lines.join("\n"), /exists/);
});

test("an existing service token without the secret file stops with a rotation message", async () => {
  const s = fakeAccess();
  const file = newEnvFile();
  await harness(s, "apply", "staging", file).go();
  const other = newEnvFile();
  await assert.rejects(harness(s, "apply", "staging", other).go(), /rotation is needed/);
  assert.ok(!existsSync(other));
  writeFileSync(other, "CF_ACCESS_CLIENT_ID=different\nCF_ACCESS_CLIENT_SECRET=x\n");
  await assert.rejects(harness(s, "apply", "staging", other).go(), /rotation is needed/);
});

test("a changed policy is corrected", async () => {
  const s = fakeAccess();
  const file = newEnvFile();
  await harness(s, "apply", "staging", file).go();
  s.policies[s.apps[0].id][0].include = [{ email: { email: "someone@else.example" } }];
  await harness(s, "apply", "staging", file).go();
  assert.equal(s.policies[s.apps[0].id][0].include[0].email.email, "viktor@practical-ai-leadership.com");
});

test("without a Zero Trust organization every mode refuses and writes nothing", async () => {
  for (const [mode, scope] of [["plan", "read"], ["read", "read"], ["apply", "staging"]]) {
    const s = fakeAccess({ org: false });
    await assert.rejects(harness(s, mode, scope, newEnvFile()).go(), /Zero Trust not set up \(founder step: billing page\)/);
    assert.deepEqual(s.writes, []);
  }
});

test("plan and read write nothing and never create the secret file", async () => {
  const s = fakeAccess();
  const file = newEnvFile();
  const plan = harness(s, "plan", "read", file);
  await plan.go();
  assert.match(plan.lines.join("\n"), /would create service token/);
  await harness(s, "read", "read", file).go();
  assert.deepEqual(s.writes, []);
  assert.ok(!existsSync(file));
});

test("apply with the production or read token, and plan with the Stage token, are refused", async () => {
  for (const [mode, scope] of [["apply", "production"], ["apply", "read"], ["plan", "staging"], ["read", "production"]]) {
    const s = fakeAccess();
    await assert.rejects(harness(s, mode, scope, newEnvFile()).go(), /refused/);
    assert.deepEqual(s.writes, []);
  }
});

test("a Cloudflare application for another domain under the same name is refused", async () => {
  const s = fakeAccess();
  s.apps.push({ id: "x", name: APP_NAME, domain: "practical-ai-leadership.com" });
  await assert.rejects(harness(s, "apply", "staging", newEnvFile()).go(), /refused: Access application/);
});

test("through stage_access.sh with the production token file as the Stage token: refused before any call", async () => {
  const f = freshEnvironment();
  writeFileSync(join(f.cfgDir, "cloudflare-staging.env"), "CLOUDFLARE_API_TOKEN=tok-prod-0001\n");
  const result = await new Promise((resolve) =>
    execFile("sh", [join(f.worktree, "ops/scripts/stage_access.sh"), "apply"], { encoding: "utf8", env: { ...process.env, PAL_CF_CONFIG_DIR: f.cfgDir } },
      (error, stdout, stderr) => resolve({ status: error ? error.code : 0, stdout, stderr })));
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /same as the production token/);
  assert.ok(!existsSync(join(f.cfgDir, "stage-access.env")));
  assert.equal(IDS.account, "acct0001");
});

test("stage_access.sh with an unknown mode prints usage", async () => {
  const f = freshEnvironment();
  const result = await new Promise((resolve) =>
    execFile("sh", [join(f.worktree, "ops/scripts/stage_access.sh"), "delete"], { encoding: "utf8" }, (error, stdout, stderr) => resolve({ status: error ? error.code : 0, stderr })));
  assert.equal(result.status, 2);
  assert.match(result.stderr, /Usage/);
});

test("remove deletes the Stage Access application and its policies, keeps the service token; remove-plan writes nothing", async () => {
  const s = fakeAccess();
  s.tokens.push({ id: "st9", name: SERVICE_TOKEN_NAME, client_id: "cid9.access" });
  s.apps.push({ id: "app9", name: APP_NAME, domain: "staging.practical-ai-leadership.com" });
  s.policies.app9 = [{ id: "pol1", name: "allow viktor" }, { id: "pol2", name: "service token" }];
  s.apps.push({ id: "other", name: "other-app", domain: "other.example.com" });
  await assert.rejects(harness(s, "remove", "read").go(), /needs the Stage token/);
  await assert.rejects(harness(s, "remove-plan", "staging").go(), /needs the read token/);
  const plan = harness(s, "remove-plan", "read");
  await plan.go();
  assert.deepEqual(s.writes, []);
  assert.equal(plan.lines.filter((l) => l.startsWith("would delete")).length, 3);
  const live = harness(s, "remove", "staging");
  await live.go();
  assert.deepEqual(s.writes, ["DELETE /apps/app9/policies/pol1", "DELETE /apps/app9/policies/pol2", "DELETE /apps/app9"]);
  assert.deepEqual(s.apps.map((a) => a.id), ["other"]);
  assert.equal(s.tokens.length, 1);
  const again = harness(s, "remove", "staging");
  await again.go();
  assert.match(again.lines[0], /nothing to remove/);
});

test("remove refuses an application of the same name on another host", async () => {
  const s = fakeAccess();
  s.apps.push({ id: "app1", name: APP_NAME, domain: "www.practical-ai-leadership.com" });
  s.policies.app1 = [];
  await assert.rejects(harness(s, "remove", "staging").go(), /covers www\.practical-ai-leadership\.com/);
  assert.deepEqual(s.writes, []);
});
