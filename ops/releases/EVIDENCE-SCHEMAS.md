# Release evidence: file schemas

Used by `scripts/verify_environment.mjs` and `scripts/release-evidence.mjs`. Run both from the worktree root; paths are
relative to it. The closed check ID lists live in `scripts/release-contract.mjs` (`COMMAND_CHECK_IDS`,
`BROWSER_CHECK_IDS`, `analyticsCheckIds`). A file must hold exactly its list: a missing, unknown or repeated ID is refused.

## Flow

1. `node ops/scripts/verify_environment.mjs <staging|production> <attempt record> [--stage-pass <manifest> <sha256>]`
   (or `sh ops/scripts/verify_environment.sh ...`). Stage needs no login. If `CF_ACCESS_CLIENT_ID` and `CF_ACCESS_CLIENT_SECRET` are set, they go
   to `https://staging.practical-ai-leadership.com` only. It writes `ops/releases/<env>-verification/<attempt id>/command-draft-<time>.json`.
   Exit 0 = `AWAITING_MANUAL_EVIDENCE`, 1 = `FAIL`, 3 = `BLOCKED` (Access login), 2 = refused arguments (no draft).
2. Do the browser and analytics checks by hand. Write the three manual files below. Take a fresh Cloudflare post-deploy snapshot.
3. `node ops/scripts/release-evidence.mjs finalize --draft <draft> --browser <f> --analytics <f> --first-error <f> --cloudflare-snapshot <snapshot> --out <manifest> [--ledger <ledger>]`.
   The ledger defaults to `ops/releases/<env>-deployment-attempts.jsonl`. It never overwrites `--out`.
4. `node ops/scripts/release-evidence.mjs validate --manifest <manifest> --environment <env> --commit <full sha>`.

Verdicts: `PASS` (manifest written, validate accepts), `AWAITING_MANUAL_EVIDENCE` (draft only), `BLOCKED`, `FAIL`.
Evidence references are `evidence` (path) plus `evidence_sha256` of that file.

## Command draft (written by the verifier)

`{schema_version: 1, kind: "command_draft", environment, commit, attempt_id, attempt_record: {path, sha256},
stage_pass: null | {path, sha256}, base_url, generated_at, page_count: 32 (16 pages in English and German), checks: [{id, status: PASS|FAIL|BLOCKED, observations: [string]}], verdict}`

`base_url` must be the environment's own host for finalize (a local test URL is refused). Production needs `stage_pass`.
Command check IDs: `pages-200-html`, `missing-path-404`, `redirects-301`, `home-200-new-h1`, `no-hash-links`,
`canonical-and-sitemap`, `seo-files-200`, `structured-data`, `indexing-header`, `cloudflare-headers`.

## Browser evidence (by hand)

`{schema_version: 1, environment, commit, browser_checks: [{id, viewport, status: "PASS", checked_at, evidence, evidence_sha256}]}`
IDs: `hero-video-play`, `booking-buttons`, `third-party-hosts`, `responsive-no-overflow`, `keyboard-and-structure`.
`checked_at` is an ISO time (`toISOString`) not earlier than the draft. Only `PASS` is accepted: a failed check is a failed release.

## Analytics evidence (by hand)

`{schema_version: 1, environment, commit, analytics_checks: [{id, status: "PASS", checked_at, evidence, evidence_sha256}]}`
IDs: `consent-before-choice`, `consent-reject`, `consent-accept-events`, `consent-withdraw`, `posthog-readback`;
production adds `search-console-sitemap` and `indexnow-ping`.

## First-error evidence (by hand)

`{schema_version: 1, environment, commit, attempts: [{attempt_id, status: "resolved"|"unresolved", summary, resolution, evidence, evidence_sha256}]}`
List every attempt of this environment and commit whose last ledger row is not `IDENTITY_RECORDED` (failed or interrupted),
each exactly once. The attempt in the draft must be `IDENTITY_RECORDED`. An `unresolved` entry, a missing attempt, an unknown
attempt or an empty ledger blocks `PASS`. With no failed attempt the list is empty.

## Founder gate texts (production)

One text file per gate in `ops/releases/gates-production/<id>.txt` for each id in `PRODUCTION_GATES`, written before the
upload (Viktor's words, quoted). Missing or empty = refused. finalize stores each file's SHA-256; validate refuses a changed text.

## Final manifest (written by finalize)

`{schema_version: 1, kind: "release_evidence", environment, commit, attempt_id, verdict: "PASS", finalized_at, attempt, draft,
stage_pass, command_checks, browser_checks, analytics_checks, gates, cloudflare: {path, sha256, observed_at, version_id, deployment_id},
ledger: {path, sha256}, first_errors}`. validate re-reads every referenced file and refuses: another commit, a Cloudflare snapshot whose
`version_id` differs from the uploaded version or that is older than the draft or more than 300 seconds old at finalization,
a DNS or mail change, a missing or changed gate text, a production manifest without a valid Stage PASS binding for the same commit,
an unresolved attempt, and any check that is not `PASS`.
