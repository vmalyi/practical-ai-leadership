# Release 1 test matrix (prepared, not run)

Prepared on 2026-12-06 for P1-WP-11 (`docs/work_packages/p1_wp_11_release_1_test_go_and_cutover_detailed.md`) from the
worktree state at commit 86b0d73. P1-WP-06 to P1-WP-10 were still changing when this was written; re-read before the run.
Nothing in this file has been executed.

Short forms used below:

- Stage host: `https://staging.practical-ai-leadership.com`. It sits behind Cloudflare Access. Tools send the headers
  `CF-Access-Client-Id` and `CF-Access-Client-Secret` (values from `~/.config/pal-website/stage-access.env`) only to this host
  (`ops/STAGE-FIRST-DEPLOY.md` step 3). Google tools cannot pass Access, so Google checks run on production only.
- Production host: `https://practical-ai-leadership.com`.
- Evidence folder: `ops/releases/release-1/`. Raw run output stays outside the repo; the record names its path and SHA-256.
- "Exists today": `spec present` = a file already asserts it; `partial` = a file asserts part of it; `missing` = no file.
- Page lists: 16 pages = `site/content/pages.json`; the address list is `docs/concept/2026-12-07_page-addresses.md`;
  booking map is `docs/concept/2026-12-07_booking-links.md`.

## Matrix

| # | Metric | Check | Exact command or spec (env vars) | Stage? (Access headers?) | Production? | Evidence file | Exists today? |
|---|---|---|---|---|---|---|---|
| 1 | WP acceptance | Release record names SHA, attempt records, preflights, identity records, PASS manifest + SHA-256, checks, gate texts, production version ID | Fill `ops/releases/release-1/record.md`; run `sha256sum`/`shasum -a 256` on each referenced file | Stage part | yes | `record.md` | skeleton written now; no validator script (see Gaps 3) |
| 2 | WP acceptance | Local gate green for the release SHA | `cd site && just check` (runs fmt-check, lint, typecheck, build, test, seo-copy, audit, verify, route-check, golden-master, page-check, lighthouse); `cd ops && just check` | no (local) | no (deploy script runs `just check` again) | `local-gate.txt` | spec present (`site/Justfile` `check`, `ops/Justfile` `check`) |
| 3 | WP acceptance | Stage deploy: preflight at most 120 s old, attempt record, post-deploy snapshot, identity record | `ops/STAGE-FIRST-DEPLOY.md` step 4: `ops/cf-cli/cf_env.sh read node ops/scripts/cloudflare-snapshot.mjs preflight staging <dir>`, `PAL_BUILD_COMMIT=$(git rev-parse HEAD) PAL_CLOUDFLARE_PREFLIGHT=<file> sh ops/scripts/deploy_environment.sh staging`, `... post-deploy staging <dir>`, `node ops/scripts/record_cloudflare_identity.mjs <attempt> <post> ops/releases/staging-cloudflare-identities.jsonl ops/releases/staging-deployment-attempts.jsonl` | yes (no Access headers; Cloudflare API only) | n/a | `ops/releases/deployment-attempts/staging/<id>/`, `staging-*.jsonl` | spec present (`ops/scripts/*`, tests in `ops/tests/`) |
| 4 | WP acceptance | Stage PASS manifest + SHA-256 | `node ops/scripts/stage-pass-manifest.mjs create <attempt> <checks.json> ops/releases/stage-pass-manifest.json` | yes | consumed: `PAL_STAGE_PASS_MANIFEST`, `PAL_STAGE_PASS_SHA256` | `stage-pass-manifest.json`, `stage-pass-manifest.sha256`, `stage-checks.json` | spec present; check list for the manifest is not written (Gaps 3) |
| 5 | WP acceptance (metric 6 Stage part) | Full Playwright suite on Stage: 16 pages 200, no `#`, booking links, video play, redirects, consent, analytics events | `cd site && PAL_SITE_URL=https://staging.practical-ai-leadership.com CF_ACCESS_CLIENT_ID=... CF_ACCESS_CLIENT_SECRET=... npx playwright test --project=chrome --project=webkit --project=iphone` | yes, Access headers needed | n/a | `stage-playwright.txt` | partial: only `site/tests/browser/redirects.spec.ts` reads `PAL_SITE_URL`; `site.spec.ts` and `consent.spec.ts` always use `http://127.0.0.1:<PAL_SITE_PORT>` and a local `webServer` (`site/playwright.config.ts`). Cannot run live today (Gaps 1) |
| 6 | WP acceptance | Live-verification skill passes on Stage for the SHA | Skill `consulting-pal-website-live-verification`, environment `staging` | yes | n/a | `stage-live-verification.md` | partial: skill exists; its command verifier, finalize and validate scripts do not exist in `ops/scripts/` (Gaps 3) |
| 7 | Metric 7 / WP acceptance | Viktor's written go quoted with date, relayed by the PAL session coordinator | Write `ops/releases/gates-production/written-go.txt` (not empty) before the production upload; `validate-deploy-inputs.mjs` refuses without it | no | yes | `ops/releases/gates-production/written-go.txt`, `record.md` section "Written go" | spec present (`ops/tests/production-gates.test.mjs`); directory `ops/releases/gates-production/` is empty today |
| 8 | WP acceptance | Production deploy of the same SHA; Stage PASS manifest accepted; apex attached to `pal-site-production` | `PAL_BUILD_COMMIT=<same sha> PAL_CLOUDFLARE_PREFLIGHT=<prod preflight> PAL_STAGE_PASS_MANIFEST=... PAL_STAGE_PASS_SHA256=... sh ops/scripts/deploy_environment.sh production` (domain list in `site/cloudflare-deploy/cloudflare.config.ts`) | no | yes | `ops/releases/deployment-attempts/production/<id>/`, `production-*.jsonl` | spec present |
| 9 | WP acceptance | Error 100117 handling: only the exact blocking record named in the DNS baseline is removed; rollback line recorded | `node ops/scripts/dns-guard.mjs blockers <inventory.json>`; `node ops/scripts/dns-guard.mjs removal <inventory.json> <record id>`; removal itself through `ops/cf-cli/cf.sh operator production ...` (see `ops/cf-cli/commands.md`) | no | yes, only if the attach fails | `dns-removal-record.md` (record id, type, name, content, rollback line) | spec present (`ops/scripts/dns-guard.mjs`, `ops/tests/dns-guard.test.mjs`); the written rollback line is missing |
| 10 | WP acceptance | Read-back after the attach: Worker version at 100%, DNS inventory, mail records byte-identical | `ops/cf-cli/cf_env.sh read node ops/scripts/cloudflare-snapshot.mjs post-deploy production <dir>`; `node ops/scripts/record_cloudflare_identity.mjs <attempt> <post> ops/releases/production-cloudflare-identities.jsonl ops/releases/production-deployment-attempts.jsonl`; `ops/scripts/dns_probe.sh <nameserver>` against the baseline | no | yes | `production-readback.txt`, snapshot files | spec present |
| 11 | WP acceptance | Other GitHub Pages records removed only after the read-back passes | `node ops/scripts/dns-guard.mjs removal <inventory.json> <ids>` then `ops/cf-cli/cf.sh operator production ...` | no | yes | `github-pages-records-removed.md` | spec present (guard); no script that deletes the remaining records |
| 12 | WP acceptance | www rule is on and www answers 301 to the apex keeping path and query | `ops/scripts/www_redirect_rule.sh read` then `apply`; check `curl -sI https://www.practical-ai-leadership.com/challenges/?utm_source=x` (expect 301, location apex path + query) | no | yes | `www-rule.txt` | partial: `www_redirect_rule.sh` exists; no step makes `www` a proxied record (the rule only acts on proxied traffic); no curl spec |
| 13 | WP acceptance | GitHub Pages switched off in repo settings | `gh api -X DELETE repos/vmalyi/practical-ai-leadership/pages` then `gh api repos/vmalyi/practical-ai-leadership/pages` (expect 404) | no | yes (after live verification passes) | `github-pages-off.txt` | missing (no script; the repo owner must allow it) |
| 14 | 1 | Cloudflare serves the apex (`server: cloudflare`, `cf-ray`, not `server: GitHub.com`) | `curl -sI https://practical-ai-leadership.com/ > ops/releases/release-1/production-response-headers.txt`; Stage: same with the Access headers | yes (Access headers) | yes | `stage-response-headers.txt`, `production-response-headers.txt` | partial: only a manual curl in `ops/STAGE-FIRST-DEPLOY.md` step 5 |
| 15 | 1 | All 16 pages answer 200 with `text/html`; unknown path answers a real 404 | Live: `site.spec.ts` test "`<address>` answers 200 and has one h1" with `PAL_SITE_URL`; a curl loop over `site/content/pages.json` also works. Local: `just route-check` | yes (Access headers) | yes | `<env>-pages-200.txt` | partial: local spec present (`site/tests/browser/site.spec.ts`, `site/scripts/verify_routes.py`); cannot target a live host (Gaps 1) |
| 16 | 1 | Hero film plays on home and the 11 challenge pages in a real browser (12 pages; plus 8 home demo tiles) | `site.spec.ts` "hero film plays", "home demo tiles" with `PAL_SITE_URL`; then a manual run in plain Chrome | yes (Access headers) | yes | `<env>-video-play.txt`, `production-video-real-browser.md` | partial: spec present but the films are HTML animations in an iframe; the spec reads the film's own time label `#tm` and the `pal:video-play` event, not `HTMLVideoElement.currentTime` (see Gaps 7). Live target not supported (Gaps 1) |
| 17 | 2 | 4 old addresses answer 301 to the targets, with and without the closing `/` (8 forms) | `cd site && PAL_SITE_URL=<host> [CF_ACCESS_CLIENT_ID=... CF_ACCESS_CLIENT_SECRET=...] npx playwright test --project=chrome tests/browser/redirects.spec.ts` | yes (Access headers, sent only to the Stage host by the spec) | yes (no headers) | `<env>-redirects.txt` | spec present: `site/tests/browser/redirects.spec.ts` |
| 18 | 2 | `/` answers 200 with the new home page | Same spec, test "`/` answers 200 with the new home page" | yes | yes | `<env>-redirects.txt` | partial: asserts status 200 only, not the home page content |
| 19 | 2 | No page links to `#` | Local: `cd site && just page-check` (`scripts/check_pages.py` over `out/`). Live: no spec | yes | yes | `<env>-no-hash-links.txt` | partial: build-time check only; no live run (Gaps 4). Note `site.spec.ts` has no `#` test despite the WP-06 text; `check_pages.py` has it |
| 20 | 3 | Booking links of all 11 challenge pages, home, challenges list (and about) equal the map | Build-time: `just page-check`; browser: `site.spec.ts` "booking links on `<address>` point to calendar.app.google". Live click check: open each link in a browser not signed in to Google, never book | yes | yes | `<env>-booking-links.txt`, `production-booking-click-through.md` | partial: format check only (`^https://calendar.app.google/<id>$`); equality with the map is in `check_pages.py` against `site/content/booking-links.json`. No live check that each link opens its named page (Gaps 5) |
| 21 | 4 | Consent: no PostHog request before a choice or after Reject; capture request after Accept, all 16 pages | `site/tests/browser/consent.spec.ts` (needs `NEXT_PUBLIC_PAL_DEPLOYMENT`, `NEXT_PUBLIC_PAL_POSTHOG_TOKEN`, `NEXT_PUBLIC_PAL_POSTHOG_HOST` in the run; the spec answers PostHog requests with a local 200) | yes (Access headers on Stage only) | yes | `<env>-consent.txt` | partial: spec present; local target only (Gaps 1) |
| 22 | 4 | Production PostHog project shows a page view and a booking click from a real browser, marked internal test traffic, after Accept | Plain Chrome (not headless): `localStorage.setItem("pal-internal-traffic","1")`, reload, Accept, load page, click one booking button; read back with the PostHog MCP in the PAL production project (event names and ids only). Stage: same in project 385883 | yes (project "PAL website Stage") | yes (project "PAL website" does not exist yet, Gaps 6) | `stage-posthog-readback.md`, `production-posthog-readback.md` | missing: no script; spec `consent.spec.ts` only proves the marker in a mocked request |
| 23 | 4 | Banner shows on production; withdrawal stops requests; consent survives reload | `consent.spec.ts` tests "Accept persists across a reload" and "withdrawal from the footer settings stops all requests" | yes | yes | `<env>-consent.txt` | partial: same limits as row 21 |
| 24 | 5 | Network-log third-party test: every host a page loads is on imprint and privacy (no choice, Reject, Accept; 16 pages) | Needed (WP-08): a Playwright test that records request hosts per page and compares with `site/legal/` host list | yes | yes | `<env>-third-party-hosts.json` | missing (WP-08 criterion 1 not delivered; `site/scripts/check-privacy-claims.mjs` and `site/tests/privacy-claims.test.mjs` check text claims only; `site/scripts/verify_site.py` checks external hosts in built HTML only) |
| 25 | 5 | Canonical URL on every page and a sitemap entry for each; sitemap lists exactly the 16 addresses | Local: `cd site && npm test` (`seo.test.mjs`, `seo-pages.test.mjs`). Live: `curl -s <host>/sitemap.xml` and canonical grep per page | yes (Access headers) | yes | `<env>-canonical-sitemap.txt` | partial: build-time tests present; no live script (Gaps 4) |
| 26 | 5 | FAQ structured data on home + 11 challenge pages; breadcrumb on all but home; each matches visible text | `cd site && npm test` (`structured-data*.test.mjs`); live fetch and compare | yes | yes | `<env>-structured-data.txt` | partial: build-time tests present (`structured-data-html.test.mjs`, `structured-data-pages.test.mjs`); no live run |
| 27 | 5 | `robots.txt`, `sitemap.xml`, `llms.txt` answer 200; Stage answers `noindex`, production does not | `curl -sI <host>/robots.txt`, `/sitemap.xml`, `/llms.txt`; `curl -sI <host>/ | grep -i x-robots-tag` (Stage must show `noindex`; production must not) | yes (Access headers) | yes | `<env>-seo-files.txt` | partial: header build step `site/scripts/prepare_environment_headers.mjs`, test in `seo.test.mjs`; no live curl script. Cloudflare managed robots.txt must not add rules (WP-10 criterion) |
| 28 | WP acceptance (FAQ, breadcrumb) | Rich Results Test by URL on production for home and 2 challenge pages | Google tool `https://search.google.com/test/rich-results` by URL: `/`, `/challenges/ai-application-screening/`, `/challenges/candidate-outreach/` (propose these 2); save a screenshot and the detected-items list | no (Google cannot pass Access; code mode was used in WP-09) | yes | `production-rich-results-home.png`, `...-challenge-1.png`, `...-challenge-2.png` | missing (manual by browser or API) |
| 29 | 6 | Playwright suite passes on production | `cd site && PAL_SITE_URL=https://practical-ai-leadership.com npx playwright test --project=chrome --project=webkit --project=iphone` | n/a | yes | `production-playwright.txt` | partial: same limits as row 5 (Gaps 1) |
| 30 | 6 | Live-verification skill passes on production for the SHA | Skill `consulting-pal-website-live-verification`, environment `production` | n/a | yes | `production-live-verification.md` | partial: same limits as row 6 |
| 31 | 6 | Search Console property for the apex exists and the sitemap is submitted | Search Console by browser: add property, verify (DNS TXT record needs Cloudflare DNS write, say so first), submit `https://practical-ai-leadership.com/sitemap.xml`; URL Inspection of home and 2 challenge pages | no (never Stage) | yes | `production-search-console.png`, `production-search-console.md` | missing; skill placeholder `<search-console>` is unfilled |
| 32 | 6 | IndexNow pinged after the production read-back; HTTP 200 or 202 | `cd site && just indexnow` (reads the live sitemap; key file `site/public/e7979171cbd747e0ccc3f616f9c081a4.txt`) | never on Stage | yes, after row 10 | `production-indexnow.txt` | spec present (`site/scripts/indexnow.mjs`, `just indexnow`) |
| 33 | WP acceptance | Mail still works after the DNS changes: MX and TXT byte-identical; test mail in and out | Row 10 DNS compare; founder sends a test mail to and from viktor@practical-ai-leadership.com | no | yes | `production-mail-check.md` | partial: byte compare exists in `cloudflare-snapshot.mjs`; the mail test is by hand |
| 34 | WP acceptance | Release evidence is sanitized: no tokens, no personal data | `gitleaks detect --no-git --source ops/releases/release-1` and a grep for the `CF-Access` secret and `phc_` tokens other than the public ones in `site/analytics/posthog-projects.json` | yes | yes | `evidence-sanitize.txt` | partial: `ops/tests/repo-hygiene.test.mjs` and the commit hook exist; no evidence-folder check |
| 35 | WP acceptance | Skill placeholders `<release-dir>`, `<search-console>`, evidence part of `<release-scripts>` filled; skill version bumped | Edit `~/.claude/skills/consulting-pal-website-deploy/references/pal-site-facts.md` and the skill `SKILL.md` version (skills repo) | no | after the release | link in `record.md` | missing |

Row numbers 1 to 35 are matrix rows, not metric numbers. The metric is in column 2.

### Mapping from every P1-WP-11 acceptance criterion to rows

| Acceptance criterion (WP-11) | Rows |
|---|---|
| Release dir, record names SHA, attempts, preflights, identities, manifest + SHA-256, checks, gate texts, production version ID; metric rows link evidence | 1, 3, 4, 7, 8, 34 |
| Playwright suite and live-verification skill pass on Stage | 5, 6 |
| Written go quoted with date, relayed by coordinator | 7 |
| Production deploy same SHA, apex attached, 100117 handling, read-back, other Pages records, www rule, Pages off | 8, 9, 10, 11, 12, 13 |
| Metric 1 | 14, 15, 16 |
| Metric 2 | 17, 18, 19 |
| Metric 3 | 20 |
| Metric 4 | 21, 22, 23 |
| Metric 5 | 24, 25, 26, 27 |
| Metric 6 (suite, Search Console, IndexNow) | 29, 30, 31, 32 |
| Rich Results Test by URL, home + 2 challenge pages | 28 |
| Skill placeholders filled, version bumped | 35 |

## Gaps (found while reading; none fixed)

1. **Live target not supported by the suite.** `site/playwright.config.ts` fixes `baseURL` to `http://127.0.0.1:<PAL_SITE_PORT>` and
   always starts a local `webServer`. Only `site/tests/browser/redirects.spec.ts` reads `PAL_SITE_URL` and the Access
   headers. So `site.spec.ts` and `consent.spec.ts` cannot run on Stage or production today. Minimal change: `baseURL` from
   `PAL_SITE_URL` when it is set; no `webServer` block when it is set; Access headers only for the Stage host through
   `extraHTTPHeaders` scoped by route (`context.route` for the Stage origin), because a header set for the whole context broke
   the consent call on the reference site (reuse map, learning 3). The `consent.spec.ts` skip rule needs the `NEXT_PUBLIC_PAL_*` variables in the run environment.
2. **`ops/releases/gates-production/` is empty.** No written-go text yet (expected until the go). The skill also wants imprint and
   privacy approval gate texts, but `ops/scripts/release-contract.mjs` lists only `written-go` in `PRODUCTION_GATES`.
3. **Release evidence scripts missing.** The live-verification reference expects a command verifier, a finalize script and a
   validate script from `<release-scripts>`. None are in `ops/scripts/`. The deploy skill also lists "the checks list for the phase
   metrics" as open. `ops/STAGE-FIRST-DEPLOY.md` step 5 shows only 3 sample checks ("P1-WP-11 decides the full check list").
4. **No live checks for no-`#` links, canonical, sitemap, structured data, robots, llms.txt, `noindex`, www redirect.** They run on
   the built `out/` folder only. WP-11 needs them against a live host (a `verify-remote-http` equivalent; reuse map names Sengi's `verify-remote-http.mjs`).
5. **Booking links.** No check that each link opens the page with its expected name. The map says every link was opened once on 2026-12-06 in a browser not signed in to Google; production needs a repeat.
6. **Production PostHog project "PAL website" does not exist yet** (`pal-site-facts.md` line 32; WP-07 first criterion is open). Metric 4 on production cannot pass before it exists. The production build also needs its token in `site/analytics/posthog-projects.json`.
7. **Video wording.** The films are HTML animations in an iframe (WP-05, `c19393b`). The spec reads the film's time label, not `video.currentTime`. Metric 1 and the WP-11 text say `currentTime`. Decide if the film time counter is accepted as the same proof, and record the decision.
8. **Network-log third-party test (WP-08 criterion 1) is not in the repo.** Metric 5 first half cannot pass without it.
9. **Rich Results Test, Search Console, GitHub Pages switch-off, PostHog read-back, www proxied record:** no script exists. Each is a manual step or needs a small script.
10. **`/` test only checks the status code**, not that the body is the new home page.
11. **www.** The zone rule acts only on proxied traffic. The cutover needs the `www` name to become a proxied record after the GitHub Pages CNAME goes. No command for this is written.

### Unfilled skill placeholders (`~/.claude/skills/consulting-pal-website-deploy/references/pal-site-facts.md`)

Section "Placeholders" (table starts at line 52): `<site-dir>` line 54, `<site-checks>` 55, `<booking-map>` 56, `<video-map>` 57,
`<third-parties>` 58 (these belong to WP-06 and WP-08, still finishing), `<release-scripts>` (rest) 59, `<release-dir>` 60,
`<search-console>` 61 (owned by WP-11). Also open, owned by later packages: `<bing-brave>` 62, `<ai-answer-check>` 63,
`<blog-paths>` 64, `<locales>` 65. Fixed fact `<posthog-project>` (line 32) still says production is not created.

## Order of operations

### Stage (needs the zone active and the Stage Access app; see `ops/STAGE-FIRST-DEPLOY.md`)

1. Wait until P1-WP-06 to -10 are merged. Fix the gaps that block the Stage run (Gap 1, Gap 3, Gap 8). Push. The release SHA is `origin/main`.
2. `git worktree add --detach .claude-worktrees/release-1-run origin/main`; work only there.
3. Local gate: `cd site && just check`; `cd ../ops && just check`.
4. DNS and zone state: `ops/scripts/dns_probe.sh <ns>` against the baseline for `imani.ns.cloudflare.com`, `1.1.1.1`, `8.8.8.8`, `9.9.9.9`; zone `status` is `active`.
5. Stage Access: `ops/scripts/stage_access.sh read`, then `plan`, then `apply` (only if not yet done).
6. Preflight (at most 120 s old), then `deploy_environment.sh staging`, post-deploy snapshot, identity record (matrix row 3).
7. Stage checks with the Access headers: rows 5, 6, 14, 15, 16, 17, 18, 21, 23, 25 to 27; unauthenticated request gets the Access login; real-browser PostHog check in project 385883 (row 22).
8. Write `stage-checks.json` after reading each evidence file; create the PASS manifest and keep its SHA-256 (row 4). Commit `ops/releases/` in the worktree. Send the Stage result to the PAL session coordinator.
9. No push to `main` after this point. A push means Stage again.

### Production (only after the written go)

1. Written go from Viktor, relayed by the PAL session coordinator; write `ops/releases/gates-production/written-go.txt` and commit it. Confirm `git rev-parse origin/main` equals the SHA in the Stage manifest.
2. The production PostHog project and its public token (Gap 6) must exist before the Stage build, because the token is part of the SHA. If they do not, stop: this needs a new Stage round.
3. Re-read the PostHog release settings of both projects (guard `ops/scripts/check-posthog-settings.mjs`).
4. Production preflight (at most 120 s old). Save the full DNS inventory.
5. `deploy_environment.sh production` with the Stage manifest path and SHA-256. This attaches the apex through `cloudflare.config.ts`.
6. If Cloudflare answers error 100117: mark the attempt partial and keep it; read the apex record again with `cf.sh read`; run `dns-guard.mjs removal` for the exact record only; ask Viktor for that removal; remove it; write the rollback line (the record's type, name, content, TTL, proxy state) in `dns-removal-record.md`; take a new preflight; retry. Never touch MX, TXT, SPF, DKIM or DMARC records.
7. Read-back: post-deploy snapshot, identity record, serving version at 100%, mail records byte-identical, `curl -sI` shows `server: cloudflare` (rows 10, 14).
8. Only after the read-back passes: remove the other GitHub Pages records with the guard (row 11); make `www` proxied and run `www_redirect_rule.sh apply` (row 12).
9. Run the live-verification skill and the suite on production (rows 29, 30), the real-browser video and booking checks (rows 16, 20), PostHog read-back (row 22), third-party hosts (row 24), Rich Results by URL (row 28).
10. Switch GitHub Pages off in the repo settings (row 13).
11. Search Console property and sitemap (row 31).
12. IndexNow after the read-back: `just indexnow` (row 32).
13. Fill `record.md` (every metric row links its evidence), fill the three skill placeholders, bump the skill version, ask the coordinator to confirm the exact SHA, commit and push.

## Added 2026-12-06 (coordinator, from the legal pages work package)

| Metric | Check | How | Stage | Production | Evidence |
|---|---|---|---|---|---|
| 5 | Session replay masks personal data on the legal pages | Real browser, internal-traffic mark set, Accept; open `/imprint/` and `/privacy/`; capture every replay request body (`/s/`), decompress it, and search it for the street, the email address and the W-IdNr. Any hit is FAIL. Zero replay requests is BLOCKED, not PASS. | yes (Access headers) | yes | `ops/releases/release-1/<env>-replay-masking.json` (hit counts only, never the values) |
