import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import {
  REPLACEABLE_GITHUB_PAGES_RECORDS,
  assertNoUnknownBlockers,
  assertOnlyReplaceableRemoved,
  isProtectedMailRecord,
  isReplaceableRecord,
} from "../scripts/dns-guard.mjs";
import {
  BASE_RECORDS,
  DOMAIN,
  GITHUB_PAGES,
  MAIL,
  freshEnvironment,
  nodeScript,
  runStageFlow,
  writeGate,
  writePostDeploy,
  writePreflight,
} from "./helpers.mjs";

const rec = (id, type, name, content) => ({ id, type, name, content, proxied: false, ttl: 300 });

test("the guard accepts exactly the four GitHub Pages records", () => {
  assert.equal(REPLACEABLE_GITHUB_PAGES_RECORDS.length, 4);
  assert.equal(GITHUB_PAGES.length, 4);
  assert.deepEqual(assertOnlyReplaceableRemoved(GITHUB_PAGES), GITHUB_PAGES);
  for (const record of GITHUB_PAGES) assert.ok(isReplaceableRecord(record), record.id);
  // Case and a trailing dot do not change the record.
  assert.ok(isReplaceableRecord(rec("x", "CNAME", `WWW.${DOMAIN}.`, "VMALYI.github.io.")));
});

test("a lookalike apex address is refused, even a real GitHub Pages address", () => {
  assert.throws(() => assertOnlyReplaceableRemoved([rec("l", "A", DOMAIN, "185.199.111.153")]), /not one of the four/);
  assert.throws(() => assertOnlyReplaceableRemoved([rec("l", "A", DOMAIN, "185.199.108.154")]), /not one of the four/);
  assert.throws(() => assertOnlyReplaceableRemoved([rec("l", "AAAA", DOMAIN, "185.199.108.153")]), /not one of the four/);
  assert.throws(() => assertOnlyReplaceableRemoved([rec("l", "A", `blog.${DOMAIN}`, "185.199.108.153")]), /not one of the four/);
});

test("other CNAME targets and the wrong CNAME name are refused", () => {
  assert.throws(() => assertOnlyReplaceableRemoved([rec("c", "CNAME", `www.${DOMAIN}`, "other.github.io")]), /not one of the four/);
  assert.throws(() => assertOnlyReplaceableRemoved([rec("c", "CNAME", `app.${DOMAIN}`, "vmalyi.github.io")]), /not one of the four/);
});

test("every mail record is refused, alone or mixed with a valid one", () => {
  for (const mail of [...MAIL, rec("m", "MX", `x.${DOMAIN}`, "mx.example"), rec("t", "TXT", `x.${DOMAIN}`, "v=spf1 -all"),
    rec("d", "CNAME", `google._domainkey.${DOMAIN}`, "dkim.example")]) {
    assert.ok(isProtectedMailRecord(mail), mail.id);
    assert.throws(() => assertOnlyReplaceableRemoved([mail]), /never touched/);
    assert.throws(() => assertOnlyReplaceableRemoved([...GITHUB_PAGES, mail]), /never touched/);
  }
});

test("an empty removal list or empty inventory is an error", () => {
  assert.throws(() => assertOnlyReplaceableRemoved([]), /no records/);
  assert.throws(() => assertNoUnknownBlockers([]), /no records/);
});

test("unknown records at the apex or www block the Custom Domain; mail and GitHub Pages records do not", () => {
  assertNoUnknownBlockers(BASE_RECORDS);
  assert.throws(() => assertNoUnknownBlockers([...BASE_RECORDS, rec("l", "A", DOMAIN, "185.199.111.153")]), /would block/);
  assert.throws(() => assertNoUnknownBlockers([...BASE_RECORDS, rec("w", "CNAME", `www.${DOMAIN}`, "other.github.io")]), /would block/);
  assert.throws(() => assertNoUnknownBlockers([...BASE_RECORDS, rec("v", "AAAA", DOMAIN, "2001:db8::1")]), /would block/);
  assertNoUnknownBlockers([...BASE_RECORDS, rec("o", "A", `app.${DOMAIN}`, "192.0.2.1")]);
});

test("the command line accepts the four ids and refuses a lookalike or a mail id", () => {
  const dir = mkdtempSync(join(tmpdir(), "pal-dns-"));
  const file = join(dir, "inventory.json");
  writeFileSync(file, JSON.stringify({ records: [...BASE_RECORDS, rec("look", "A", DOMAIN, "185.199.111.153")] }));
  const run = (...ids) =>
    spawnSync("node", [new URL("../scripts/dns-guard.mjs", import.meta.url).pathname, "removal", file, ...ids], { encoding: "utf8" });
  assert.equal(run("gh1", "gh2", "gh3", "gh4").status, 0);
  assert.equal(run("gh1", "look").status, 1);
  assert.equal(run("mx1").status, 1);
  assert.equal(run("missing").status, 1);
  assert.equal(run().status, 1);
});

test("a production preflight with a lookalike apex record is refused before any attempt", () => {
  const f = freshEnvironment();
  const stage = runStageFlow(f);
  writeGate(f);
  const preflight = writePreflight(f, "production", { records: [...BASE_RECORDS, rec("look", "A", DOMAIN, "185.199.111.153")] });
  const result = f.deploy("production", {
    PAL_CLOUDFLARE_PREFLIGHT: preflight,
    PAL_STAGE_PASS_MANIFEST: stage.manifest,
    PAL_STAGE_PASS_SHA256: stage.digest,
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stdout + result.stderr, /185\.199\.111\.153 would block/);
});

test("a production preflight without any mail record is refused", () => {
  const f = freshEnvironment();
  const stage = runStageFlow(f);
  writeGate(f);
  const preflight = writePreflight(f, "production", { records: GITHUB_PAGES });
  const result = f.deploy("production", {
    PAL_CLOUDFLARE_PREFLIGHT: preflight,
    PAL_STAGE_PASS_MANIFEST: stage.manifest,
    PAL_STAGE_PASS_SHA256: stage.digest,
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stdout + result.stderr, /no records|protected mail inventory/);
});

const stageAttempt = (f) => {
  const preflight = writePreflight(f, "staging");
  assert.equal(f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: preflight }).status, 0);
};

test("the identity record refuses a Stage run that changed or removed a mail record", () => {
  // A Stage attempt whose post-deploy snapshot lacks the MX record.
  const g = freshEnvironment();
  stageAttempt(g);
  const dir = "ops/releases/deployment-attempts/staging";
  const attempt = `${dir}/${nodeLs(g, dir)}/release-attempt.json`;
  const version = nodeVersion(g, attempt);
  const withoutMx = BASE_RECORDS.filter(({ id }) => id !== "mx1");
  const post = writePostDeploy(g, "staging", version, { before: withoutMx });
  const result = nodeScript(g, "record_cloudflare_identity.mjs", [
    attempt, post, "ops/releases/staging-cloudflare-identities.jsonl", "ops/releases/staging-deployment-attempts.jsonl",
  ]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /protected mail record mx1/);
});

test("the identity record refuses a removal of a record that is not one of the four", () => {
  const g = freshEnvironment();
  const preflight = writePreflight(g, "staging", { records: [...BASE_RECORDS, rec("app", "A", `app.${DOMAIN}`, "192.0.2.1")] });
  assert.equal(g.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: preflight }).status, 0);
  const dir = "ops/releases/deployment-attempts/staging";
  const attempt = `${dir}/${nodeLs(g, dir)}/release-attempt.json`;
  const post = writePostDeploy(g, "staging", nodeVersion(g, attempt), { before: BASE_RECORDS });
  const result = nodeScript(g, "record_cloudflare_identity.mjs", [
    attempt, post, "ops/releases/staging-cloudflare-identities.jsonl", "ops/releases/staging-deployment-attempts.jsonl",
  ]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /prior DNS record app was removed or changed/);
});

import { readFileSync, readdirSync } from "node:fs";
function nodeLs(f, dir) {
  return readdirSync(join(f.worktree, dir))[0];
}
function nodeVersion(f, attempt) {
  return JSON.parse(readFileSync(join(f.worktree, attempt), "utf8")).components.site.version_id;
}
