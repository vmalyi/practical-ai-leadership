# Release 1 record: practical-ai-leadership.com

Status: skeleton, nothing run. Every TODO is filled during P1-WP-11
(`docs/work_packages/p1_wp_11_release_1_test_go_and_cutover_detailed.md`). Checks and commands: `test-matrix.md` in this folder.
Evidence files sit in `ops/releases/release-1/`. They hold no tokens and no personal data.

## Release plan (PAL session coordinator, 2026-12-06)

Viktor chose to wait for a clean production PostHog project "PAL website". The old project's slot frees on
2026-12-08 after 18:51 UTC; the analytics work package (P1-WP-07) then creates the project and commits its token in
`site/analytics/posthog-projects.json`. So release 1 runs in three rounds:

| Round | SHA | When | What | Result |
|---|---|---|---|---|
| 1. Stage, provisional | TODO (provisional SHA, no production token) | when Stage is ready (zone active, Stage Access) | full Stage round: deploy, command verifier, Playwright suite live, browser checks, Stage analytics read-back | TODO |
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
