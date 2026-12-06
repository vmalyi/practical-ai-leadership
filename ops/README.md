# ops: release tooling

Guarded deploy of the PAL site Worker to Cloudflare, a port of the reference project's release tooling (P1-WP-10,
Step 10.3). Nothing here pushes, and nothing calls Cloudflare unless a token file and the identifiers exist.

## Layout

| Path | What it is |
|---|---|
| `scripts/deploy_environment.sh` | The guarded deploy: `staging` or `production`, no default |
| `scripts/build_environment.sh` | Per-environment build into `site/out`, then `site/scripts/prepare_environment_headers.mjs` |
| `scripts/check-release-cleanliness.mjs` | Clean, detached, linked worktree at the pushed `origin/main` SHA |
| `scripts/validate-deploy-inputs.mjs` | Preflight, production gate text, Stage PASS manifest and its SHA-256 |
| `scripts/release-state.mjs` | Attempt record and append-only attempt ledger |
| `scripts/record_cloudflare_identity.mjs` | Identity record from a post-deploy snapshot |
| `scripts/cloudflare-snapshot.mjs`, `cloudflare-api.mjs` | Writes the preflight and post-deploy snapshots from the Cloudflare API (read token, GET only); the shapes come from the builders in `cloudflare-evidence.mjs` |
| `scripts/verify_environment.mjs`, `verify_environment.sh` | Live command verifier: `staging` or `production`, an attempt record, optional `--stage-pass`; writes a closed draft and stops at `AWAITING_MANUAL_EVIDENCE` |
| `scripts/release-evidence.mjs` | `finalize` merges the draft with the manual, gate-text, first-error and Cloudflare evidence; `validate` re-checks the manifest. Schemas: `releases/EVIDENCE-SCHEMAS.md` |
| `scripts/stage_access.sh` | `plan`, `read`, `apply`, `remove-plan`, `remove`: Cloudflare Access for the Stage host. Access was removed on 2026-12-06 by Viktor's decision; `remove` deletes the application and policies; the service token `pal-site-stage-checks` is kept unused |
| `STAGE-FIRST-DEPLOY.md` | Copy-paste command sequence for the first Stage deploy |
| `scripts/stage-pass-manifest.mjs` | Create and validate the Stage PASS manifest |
| `scripts/cloudflare-evidence.mjs`, `dns-guard.mjs` | Snapshot and DNS and mail transition checks, the DNS guard |
| `scripts/check-posthog-settings.mjs` | PostHog release-settings freshness guard |
| `scripts/dns_probe.sh` | Prints the records one nameserver serves for a fixed name list (sorted, no TTL) for before/after diffs |
| `scripts/dns_import_baseline.sh` | Creates the baseline records (DNS only) in the PAL zone from the probe output kept outside the repo |
| `cf-cli/` | `cf.sh` (`read`, `operator <env>`), `cf_env.sh`, token loader, pinned `cf` |
| `resource-identifiers.env` | Non-secret Cloudflare IDs of the "PAL website" account, zone and three tokens |
| `releases/` | Release records: gate texts, ledgers, attempt folders (see `releases/README.md`) |
| `../site/cloudflare-deploy/` | Worker config (`pal-site-staging`, `pal-site-production`), `just config-check` |
| `tests/` | `just test` (from `ops/`): real git, fake `cf` binaries, no network |

`scripts/dns_probe.sh` and `scripts/dns_import_baseline.sh` belong to the DNS move (Step 10.1); this port does not touch them.

## Run a Stage release

1. Push the commit to `origin/main`. Make a detached worktree at it: `git worktree add --detach .claude-worktrees/<name> origin/main`.
2. Fill `ops/resource-identifiers.env` (account ID, zone ID, three token IDs) and commit it first. Put one token per file in
   `~/.config/pal-website/` (`cloudflare-read.env`, `cloudflare-staging.env`, `cloudflare-production.env`).
3. Record a Cloudflare preflight (schema below) for Stage, at most 120 seconds old when the deploy starts:
   `ops/cf-cli/cf_env.sh read node ops/scripts/cloudflare-snapshot.mjs preflight staging <out-dir>` prints its path.
4. In the worktree: `PAL_BUILD_COMMIT=<full sha> PAL_CLOUDFLARE_PREFLIGHT=<preflight.json> sh ops/scripts/deploy_environment.sh staging`
   (or `just deploy-staging` in `site/`).
5. Write the post-deploy snapshot (`... cloudflare-snapshot.mjs post-deploy staging <out-dir>`), then `node ops/scripts/record_cloudflare_identity.mjs <attempt record> <snapshot> ops/releases/staging-cloudflare-identities.jsonl ops/releases/staging-deployment-attempts.jsonl`.
6. Run `sh ops/scripts/verify_environment.sh staging <attempt record>`, do the manual checks, `release-evidence.mjs finalize` and `validate` (see `STAGE-FIRST-DEPLOY.md` step 5), list the evidence in `checks.json`, then `node ops/scripts/stage-pass-manifest.mjs create <attempt record> <checks.json> <manifest>`. It prints the manifest SHA-256.

## Run a production release

Same as Stage for the same SHA, plus: the written go in `ops/releases/gates-production/written-go.txt` (Viktor's words), and
`PAL_STAGE_PASS_MANIFEST=<manifest> PAL_STAGE_PASS_SHA256=<digest>`. Production refuses without both, and refuses a Stage manifest
for another commit, another digest, no checks or changed evidence. Nothing in this package attaches the production Worker to the
apex; the first production release (P1-WP-11) does that, and only the four GitHub Pages records below may go.

## Variables

| Variable | Use |
|---|---|
| `PAL_BUILD_COMMIT` | Full SHA to release (required) |
| `PAL_CLOUDFLARE_PREFLIGHT` | Preflight snapshot path (required) |
| `PAL_STAGE_PASS_MANIFEST`, `PAL_STAGE_PASS_SHA256` | Production only |
| `PAL_CF_CONFIG_DIR` | Token folder, default `~/.config/pal-website` (tests set it) |
| `PAL_POSTHOG_SETTINGS_FILE` | Settings read to check, default `site/analytics/posthog-release-settings.json` |

Nothing else changes a guard: the `cf` binary, the identifiers file and the build commands are fixed paths, so the tests use
committed stubs and fake binaries at the pinned `node_modules/.bin` paths.

## Guards, in order

Explicit environment; clean detached linked worktree at the exact pushed `origin/main` SHA (it fetches first); PostHog settings
freshness; production gate text; preflight and DNS guard; Stage PASS manifest for production; new preflight after a partial attempt;
the environment's own token (not equal to another purpose's token, token ID confirmed by Cloudflare); site checks; then the attempt
record and ledger row, build, upload. Any refusal before the attempt record leaves no attempt. Failed attempts stay in the ledger.
Dirty paths under `ops/releases/` are allowed, because the released SHA cannot contain its own evidence.

Preflight snapshot (`kind: "preflight"`, `schema_version: 1`): `environment`, `account_id`, `zone_id`, `observed_at`,
`site {worker, host, custom_domain_present}`, `dns_before` and `mail_before` as `{path, sha256}` of inventories
`{schema_version, account_id, zone_id, records:[{id,type,name,content,proxied,ttl}]}` (mail = every MX and TXT, `_dmarc`, DKIM),
`host_collisions_clear: true`. Post-deploy: `kind: "post_deploy"`, `site {worker, host, deployment_id, version_id}`, `dns_after`, `mail_after`.
The mail inventory must be byte-identical before and after.

## DNS guard

Replaceable at the apex or www: exactly A `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and www CNAME `vmalyi.github.io`
(type, name and content all match). A lookalike address, another CNAME target, another record at those names, and every MX or TXT
(including `_dmarc` and DKIM) are refused. `node scripts/dns-guard.mjs removal <inventory.json> <id>...` checks a planned removal.

## Removed from the reference tooling (not stubbed)

The approval window, key touch, approval Worker and their variables; the password-manager token path and keychain cache; the form
relay deploy; the MCP analytics-link prerequisite; the tutorial-voice asset check; the form-email step; the blog-only release class;
legal publication and testimonial checks; the Stage-only D1 guard; per-purpose D1 commands. Why: PAL production is gated by Viktor's
written go and the Stage PASS manifest only (decision of 2026-12-06), and release 1 has no forms, MCP server or database.

## Port checklist (website-deployment.md)

- [x] Deploy script has no approval path; production reads its own token file without key touch, window or link.
- [x] Production refuses without the written-go gate text and the Stage PASS manifest (tests in `tests/production-gates.test.mjs`).
- [x] No reference-project variable, Worker name, host, proxy, PostHog ID or home path left (`tests/repo-hygiene.test.mjs`).
- [x] Form relay, MCP analytics-link prerequisite, tutorial-voice check, form-email step removed.
- [x] Production refuses the Stage token and Stage refuses the production token (file comparison and token-ID check).
- [x] PostHog freshness guard: kept, reads `site/analytics/posthog-release-settings.json` (P1-WP-07). Production refuses a missing,
  invalid or older-than-24-hours read; Stage only warns about a missing or stale read. The build sets the PostHog values from
  `site/analytics/posthog-projects.json` and runs `site/analytics/check-env.mjs <env>` before `next build`.
- [ ] Site version pin: TODO for P1-WP-06's `just check` (the reference pins the version in a Python config check). `site/` is not part of this package.
- [x] DNS guard accepts only the four GitHub Pages records (`tests/dns-guard.test.mjs`).
- [ ] Release checks cover the Phase 1 success metrics: P1-WP-11 defines the checks. The manifest tool refuses an empty list but does not choose it.

Also open: not ported from the reference verifier: Lighthouse and asset budgets, local mode, live email confirmation. Imprint and privacy gate texts (P1-WP-08 adds their gate ids to
`PRODUCTION_GATES` in `scripts/release-contract.mjs`); `site/tsconfig.json`, `site/eslint.config.mjs` and `site/.prettierignore` should
exclude `cloudflare-deploy` (then delete `site/cloudflare-deploy/modules.d.ts`).
