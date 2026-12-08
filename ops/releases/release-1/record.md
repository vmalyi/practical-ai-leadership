# Release 1 record: practical-ai-leadership.com

Status: skeleton, nothing run. Every TODO is filled during P1-WP-11
(`docs/work_packages/p1_wp_11_release_1_test_go_and_cutover_detailed.md`). Checks and commands: `test-matrix.md` in this folder.
Evidence files sit in `ops/releases/release-1/`. They hold no tokens and no personal data.

## Decision: Stage has no login (2026-12-06)

Viktor, verbatim: "By the way, I absolutely don't understand why I need to log in with Cloudflare to the staging version of the site. We don't need any login there. Just remove it. Sangi staging doesn't have such a requirement."

The Cloudflare Access application for the Stage host is deleted by the release session (`ops/scripts/stage_access.sh remove`). The service token `pal-site-stage-checks` is kept unused. Stage checks run without the service token. Stage stays out of search engines: `X-Robots-Tag: noindex, nofollow` on every answer, nothing else (coordinator correction, 2026-12-06: a disallow would hide the noindex header from crawlers, and a per-environment robots file could leak to production). Production gate: `robots.txt` allows crawling and names `https://practical-ai-leadership.com/sitemap.xml` (command check `indexing-header`). The old Stage PASS manifest check `stage-access-login` is obsolete and is not part of later Stage PASS manifests.

## Release plan (PAL session coordinator, 2026-12-06)

Viktor chose to wait for a clean production PostHog project "PAL website". The old project's slot frees on
2026-12-08 after 18:51 UTC; the analytics work package (P1-WP-07) then creates the project and commits its token in
`site/analytics/posthog-projects.json`. So release 1 runs in three rounds:

| Round | SHA | When | What | Result |
|---|---|---|---|---|
| 1. Stage, provisional | TODO (provisional SHA, no production token) | when Stage is ready (zone active) | full Stage round: deploy, command verifier, Playwright suite live, browser checks, Stage analytics read-back | TODO |
| 2. Stage, final | TODO (first SHA with the production token) | 2026-12-08 evening, after the token commit | short rerun on the final SHA: deploy, command verifier, Playwright suite live, Stage analytics read-back; writes the Stage PASS manifest production uses | TODO |
| 3. Production and cutover | same SHA as round 2 | right after round 2, no push in between | coordinator confirms the go for this SHA; production deploy; apex attach; read-back; GitHub Pages records removed and Pages off; full production verification; Search Console; IndexNow | TODO |

Round 1 evidence stays as a record but never gates production; only the round 2 manifest does.

## Release identity

| Item | Value |
|---|---|
| Release SHA (full) | TODO |
| `origin/main` equals the SHA at Stage start | TODO |
| `origin/main` equals the SHA at production start (no push in between) | TODO |
| Site version | TODO |
| Production Worker version ID | TODO |
| Production deployment ID | TODO |

## Attempt records

| Environment | Attempt id | Result (complete / partial / failed) | Record path | SHA-256 |
|---|---|---|---|---|
| Stage | TODO | TODO | `ops/releases/deployment-attempts/staging/<id>/release-attempt.json` | TODO |
| Production | TODO | TODO | `ops/releases/deployment-attempts/production/<id>/release-attempt.json` | TODO |

Ledgers: `ops/releases/staging-deployment-attempts.jsonl`, `ops/releases/production-deployment-attempts.jsonl`.
Every failed or partial attempt stays listed. Partial attempts: TODO (none / list).

## Cloudflare preflights and identity records

| Environment | Preflight snapshot | Post-deploy snapshot | Identity record (ledger line) |
|---|---|---|---|
| Stage | TODO | TODO | `ops/releases/staging-cloudflare-identities.jsonl` TODO |
| Production | TODO | TODO | `ops/releases/production-cloudflare-identities.jsonl` TODO |

DNS baseline: stored outside the repo at `~/.config/pal-website/dns-baseline/2026-12-06/`. SHA-256 of its record list: TODO.

## Stage PASS manifest

| Item | Value |
|---|---|
| Manifest path | TODO (`ops/releases/stage-pass-manifest.json`) |
| Manifest SHA-256 | TODO |
| Commit in manifest equals release SHA | TODO |
| Checks in the manifest | TODO (ids from `stage-checks.json`) |

## Gate texts

Path: `ops/releases/gates-production/` (today empty).

| Gate | File | Present and not empty |
|---|---|---|
| Written go | `ops/releases/gates-production/written-go.txt` | TODO |
| Imprint and privacy approval (the deploy skill asks for it; `release-contract.mjs` does not list it yet) | TODO | TODO |

## Written go

Date: 2026-12-06. Given by Viktor. Relayed by the PAL session coordinator. His words, quoted exactly:

> "your goal is to deploy the website end-to-end and make everything available exactly as it's done in Sengi. That's it. New website running on Cloudflare behind the same domain."

> "End-to-end analytics. Pages have been submitted. Everything is taken care of."

Coordinator confirmation for the exact SHA: TODO

## Metrics

Each row links one committed, sanitized evidence file in this folder. Files are named in `test-matrix.md`.

| Metric | What must be true on production | Result | Evidence link |
|---|---|---|---|
| 1 | Cloudflare serves the apex; all 16 pages answer 200; the hero film advances after a click on home and the 11 challenge pages (real browser) | TODO | TODO |
| 2 | 4 old addresses answer 301 to their targets; `/` answers 200; no page links to `#` | TODO | TODO |
| 3 | Every booking button opens its Google Calendar page (11 challenge pages, home, challenges list) | TODO | TODO |
| 4 | Production PostHog project shows a page view and a booking click from a real browser, marked internal test traffic, after Accept; no request before a choice | TODO | TODO |
| 5 | Imprint and privacy name every third party from the network log; canonical and sitemap on every page; FAQ and breadcrumb structured data match visible text | TODO | TODO |
| 6 | Playwright suite passes on Stage and production; sitemap submitted in Search Console | TODO | TODO |
| 7 | Viktor's written go recorded | TODO | TODO |

Extra rows from the P1-WP-11 acceptance criteria:

| Check | Result | Evidence link |
|---|---|---|
| Local gate green for the SHA (`just check` in `site/` and `ops/`) | TODO | TODO |
| Live-verification skill passes on Stage | TODO | TODO |
| Live-verification skill passes on production | TODO | TODO |
| Apex attached to `pal-site-production` | TODO | TODO |
| Error 100117: record removed (id, type, name, content) and rollback line, or "not needed" | TODO | TODO |
| Read-back passed before the other GitHub Pages records were removed | TODO | TODO |
| Other GitHub Pages records removed (list) | TODO | TODO |
| www rule on; `www` answers 301 to the apex with path and query | TODO | TODO |
| GitHub Pages switched off in the repo settings | TODO | TODO |
| Rich Results Test by URL: home and 2 challenge pages | TODO | TODO |
| Mail records unchanged; test mail in and out | TODO | TODO |
| Search Console property and sitemap submitted; URL inspection of 3 pages | TODO | TODO |
| IndexNow pinged after the read-back (HTTP status) | TODO | TODO |
| Evidence folder sanitized (no tokens, no personal data) | TODO | TODO |
| Skill placeholders `<release-dir>`, `<search-console>`, `<release-scripts>` evidence part filled; skill version | TODO | TODO |

## Raw run output kept outside the repo

| What | Path | SHA-256 |
|---|---|---|
| TODO | TODO | TODO |

## Before the production go (round 3)

From the legal pages work package (P1-WP-08), 2026-12-06:
- Re-read both PostHog projects. The production project needs: discard IP on, GeoIP skipped per event (the code sets
  `$geoip_disable`) or the GeoIP transformation off, replay retention 30 days, console logs off.
- Run `node scripts/check-privacy-claims.mjs` in `site/` against the production project (the claims read
  `projects.0` of `site/analytics/posthog-release-settings.json`, which is Stage today). Result: TODO.
- The network-log test `site/tests/browser/network-hosts.spec.ts` runs with the analytics values set; it must not
  skip. Evidence: `site/test-results/network-hosts/<page>--<state>.json`, summarized here. Result: TODO.

## Founder Stage check (new gate, 2026-12-06)

Viktor, verbatim, relayed by the PAL session coordinator: "before you go to production with the website, you should
let me know. I will check on stage." Production therefore needs, in addition to the written go: Viktor's own check of
Stage and his go after it, for the final SHA. Stage SHA sent for his check: TODO. His words after the check: TODO
(saved as `ops/releases/gates-production/founder-stage-check.txt`).

## Cloudflare write declarations (rule from the Sengi session coordinator, 2026-12-06)

Each PAL Cloudflare write is declared to the Sengi session coordinator with its time before it runs, and runs at or
after that time: cutover DNS record changes, the apex attach, the www proxy switch, any token change. Stage Worker
deploys with the existing token need no declaration.

| Write | Declared at (UTC) | Run at (UTC) |
|---|---|---|
| Apex attach to `pal-site-production` (and any exact blocking record removal on error 100117) | TODO | TODO |
| `www` record switched to proxied | TODO | TODO |
| Remaining GitHub Pages records removed after the read-back | TODO | TODO |

## Known failures at round 1 (must be green before production)

Local full suite on the tree before 9179d91 (chrome, webkit, iphone): 418 passed, 9 failed, 146 skipped; chrome had no
failure. Coordinator decision 2026-12-06: Stage round 1 does not wait for them; both must pass before production.
- `consent.spec.ts` "event bodies carry only the allowed properties: /" on webkit and iphone: no `booking_link_opened`
  event captured. Fails the same at 682c48a, so it is in the analytics capture path. Owner: this release package.
- `site.spec.ts` "home demo tiles" 2 to 8 on iphone: 2-minute timeouts. Owner: the page build session.

## Plan change, 2026-12-06 about 21:00 UTC (replaces the three-round plan above)

Viktor's go after his Stage check (`gates-production/founder-stage-check.txt`): production and the full cutover tonight,
no 8 December rehearsal. New plan:
1. Stage round 2: full Stage round on `origin/main` after the Access removal (page fixes 1bf0ca7, llms-full 4893054,
   analytics off a76258d, WebKit test fix c3ce738).
2. Production of that exact SHA after the automated Stage pass ("Yes, go after auto pass"); then the cutover.
3. Production has analytics off until the PostHog project "PAL website" exists ("No analytics until 8 Dec"). Metric 4
   (production page view and booking click in PostHog) is therefore proven on 8 December in the analytics-on round,
   not tonight; tonight's proof is that production loads no PostHog script, no banner and makes no PostHog request.
4. The iPhone cookie fix (a PostHog cookie stays after withdrawal on Stage, iPhone only) does not block tonight:
   production loads no PostHog script, so no cookie can stay. It goes into the 8 December analytics-on round and must
   pass there (coordinator decision).
5. The privacy text stays unchanged for two days (coordinator decision); the sentence about the Analytics settings
   button is true again when analytics is on.
6. "Ship if minor": a Safari or iPhone-only failure that is only visual or timing does not stop production; any failure
   in privacy, analytics or consent, booking links or redirects stops it.

## Stage Access removal (done)

Declared to the Sengi session coordinator for 21:15 UTC; run 2026-12-06 21:15:04-21:15:16 UTC with
`ops/scripts/stage_access.sh remove` (Stage token): deleted policies `fb49ee45` ("allow viktor") and `7fdbfc46`
("service token") and the Access application `pal-site-staging` (`f9936d89`). Service token kept, unused. Read-back
21:15:31 UTC: `https://staging.practical-ai-leadership.com/` answers 200 without login, `x-robots-tag: noindex, nofollow`,
`server: cloudflare`.

## Stage round 2 (release SHA b307f331be841cbd2a94556333d9f53a09895d4d)

- Deployed to Stage 2026-12-06 21:17:36 UTC, Worker `pal-site-staging` version `f45587cd-0b89-4317-a430-f1275790e1bf`,
  attempt `ops/releases/deployment-attempts/staging/20261206T211718Z-79255/`; evidence in `stage-round-2/`.
- Command checks without any Access token: 10 of 10 PASS (draft in `ops/releases/staging-verification/20261206T211718Z-79255/`).
- Playwright, `--workers=2`, one project at a time: chrome 199 passed, 1 failed; webkit 135 passed, 1 failed, 64
  skipped by design; iphone 116 passed, 1 failed, 83 skipped by design (`stage-round-2/playwright-<project>.txt`).
- The one failure in each project: consent.spec "event bodies carry only the allowed properties: /": no
  `booking_link_opened` captured after a booking click on Stage. Re-run alone fails; the round 1 version of the test
  fails too; no analytics code changed since round 1. Consent (no request before a choice, Reject, withdrawal,
  internal marker), booking links, redirects, the network-log privacy test and replay masking all pass.
- Coordinator decision A (2026-12-06 about 21:40 UTC, under Viktor's "Ship if minor" rule): go to production tonight,
  because production loads no PostHog script, so the booking-click event cannot fail there. Must pass in the
  8 December analytics-on round (scope of the 8 December Todoist task), together with the iPhone cookie fix.
- Stage PASS manifest: `ops/releases/release-1/stage-pass-manifest-b307f33.json`, SHA-256
  `bd60226e33e49642c7004e50a9b7661a15de4ce76110070114d985618f617c8c`; its check IDs name the excluded test.

## Production (release SHA b307f331be841cbd2a94556333d9f53a09895d4d)

- Go: Viktor's written go and overnight answers in `ops/releases/gates-production/founder-stage-check.txt`; Stage
  binding: the Stage PASS manifest above.
- Preflight 2026-12-06 21:50:31 UTC (`production/production-preflight-20261206T215031Z*.json`): 8 DNS records, 3 of
  them mail, no Worker, no Custom Domain. A first run at 21:50:12 UTC stopped before any change (the Cloudflare CLI
  asked for `--force` on the delete); its preflight is kept.
- DNS: deleted the 3 GitHub Pages A records `789ab80022c4f533d8884592451ed5ef`, `2105fbb82135c88e388b4aa24d9a02e7`,
  `c63b49cb7425c60d4a6fa1179c59c909` at 21:50:35-39 UTC. Rollback: recreate A `@` to the GitHub Pages addresses in
  the preflight DNS file, then detach the apex Custom Domain.
- Deployed 21:51:44 UTC, Worker `pal-site-production` version `5d84dab3-3fa1-4bc2-826f-39f3f21ff729`, attempt
  `ops/releases/deployment-attempts/production/20261206T215127Z-6116/`. Post-deploy snapshot 21:51:47 UTC: 6 DNS
  records, the 3 mail records byte-identical.
- Command checks: 10 of 10 PASS at 21:53 UTC (`ops/releases/production-verification/20261206T215127Z-6116/command-draft-20261206T215313Z.json`).
  The two earlier drafts (21:51:54 and 21:52:07 UTC) failed because this Mac's DNS cache still pointed to GitHub
  Pages; kept as records.
- www: deleted CNAME `4871eb2a` (www to vmalyi.github.io) at 21:53:29 UTC; created CNAME `6027578bf1a161f6cf725cdc442c7e68`
  www to the apex, proxied, at 21:53:33 UTC. www answers 301 to the apex with path and query kept. Rollback: delete
  that CNAME, recreate www CNAME to vmalyi.github.io.
- GitHub Pages switched off for `vmalyi/practical-ai-leadership` at 21:53:45 UTC (the Pages API answers 404).
- IndexNow: HTTP 202 for 16 URLs at 21:53:49 UTC.
- All Cloudflare writes were declared to the Sengi session coordinator first; the mail session got the read-back
  signal for SPF and DKIM.
- Playwright on production, `--workers=2`, one project at a time (`production/playwright-<project>.txt`): chrome 112
  passed, 0 failed, 90 skipped; webkit 112 passed, 0 failed, 90 skipped; iphone 93 passed, 0 failed, 109 skipped.
  The analytics specs skip with the reason from `analytics/posthog-projects.json`; the new `analytics-off.spec.ts`
  passes on every project (no PostHog request, no banner, no `window.posthog`, no cookies on `/` and `/imprint/`).
- Open for the 8 December analytics-on round: the PostHog project for production, the analytics specs on production,
  the Stage `booking_link_opened` failure, the iPhone cookie fix, and the finalized evidence manifest
  (`release-evidence.mjs finalize`; its analytics checks cannot close while analytics are off).
- Done in the 8 December analytics-on round (SHA 380e02e, version 91568ecf): production PostHog project 389844,
  the analytics specs on production (chrome 244, webkit 180, iphone 159 passed), the Stage booking fix and the cookie
  fix (both in 2f8f3dc), and the finalized evidence manifest (finalize and validate PASS). See
  `analytics-round/README.md`.
