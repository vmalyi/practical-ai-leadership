# Release 1: the 8 December analytics-on round

## State before this round (from 6 December)

- `iphone-cookie-fix.patch`: a fix for the cookie race, not yet tested. Now applied and tested (see below).
- Stage `booking_link_opened` failure (consent.spec "event bodies carry only the allowed properties: /"). It had to
  pass in this round (decision A in `record.md`).
- Production PostHog project, analytics specs on production, finalized evidence manifest.

## Findings and fixes, 2026-12-08 (commit 00691e6 and the next commit)

1. `booking_link_opened` on Stage: a test fault, not a site fault. The site sent the event by beacon
   (`POST /i/v0/e/`). On Stage the body is gzip, and the test read it as text, which destroyed the bytes. The test now
   reads the bytes when the Blob is made and decodes the gzip. It passes against Stage on chrome, webkit and iphone, and
   the event is in Stage project 385883 (placement `hero`, deployment `staging`, internal marker true).
2. PostHog cookie after Reject: a real race in every browser, not only iPhone. When PostHog's remote-config answer
   arrives after Reject, a config change inside PostHog turned persistence on again and wrote the cookie. A new test
   holds that answer until after the withdrawal. It failed on Stage (chrome, iphone) and locally without the patch,
   and passes with it. Accept again after a withdrawal still captures, and the next page stores the identifier again
   (new test).
3. `$autocapture` never reached PostHog (none in 3 days of Stage data). posthog-js 1.439 sends `$elements_chain` (a
   string), and the sanitizer needed `$elements` (an array). The sanitizer now reads only the tag and the
   `data-analytics-control` value from the chain. The output fields are unchanged.
4. The first full replay snapshot of a page was dropped when an rrweb plugin event (type 6) was in the same batch: the
   whole batch failed the sanitizer, so the replay could not play. The sanitizer now drops only the plugin events.
5. Checked and not a fault: Reject while the PostHog script still loads cannot happen. The consent state is
   "loading" then, the panel does not show, and the settings click waits until the load is done.

## Test coverage added

- Event test on `/` and `/de/`: page view, video, booking, ask-your-AI and button events, settings event,
  autocapture of the settings control, a full replay snapshot (rrweb type 2), heatmap, and page-leave (webkit and
  iphone; Playwright's Chrome does not show requests sent while a page unloads, so Chrome's page-leave is read back
  from the Stage project).
- Local runs answer PostHog config requests with the real Stage answer
  (`site/tests/fixtures/posthog-remote-config-stage.json`); an empty answer switched autocapture and replay off.
- Replay masking also on `/de/impressum/` and `/de/datenschutz/`.

## Founder decisions in this round (Viktor, 2026-12-08, AskUserQuestion in the analytics-round tab)

- Goals: traffic sources, interest per challenge page, the path before a booking click.
- Bookings: clicks only (no booked-call import from Google Calendar).
- Session replay: on.
- A dashboard in the production project "PAL website", built with the PostHog MCP.

## Stage round, 2026-12-08 (SHA 2f8f3dc)

- Guarded Stage deploy: attempt `20261208T090400Z-61776`, identity recorded, command checks PASS.
- Playwright against Stage, one project at a time, 2 workers: chrome 244 passed, webkit 180 passed, iphone 159 passed
  (full rerun; the first run had one timing failure in the mobile language menu), 0 failed (`stage/`).
- PostHog read-back in project 385883: every schema event arrived, `$autocapture` for the first time, 14 recordings
  (`stage/posthog-readback.txt`).
- Stage PASS manifest: `stage/stage-pass-manifest-2f8f3dc.json`, SHA-256
  `97a5206928303df7900c55629c64b4720216c099fb962187fb413e49741688c0`. Production uses the final SHA after the token
  commit, so it needs its own Stage rerun (`PRODUCTION-STEP.md`).

## Production round, 2026-12-08 (SHA 380e02e)

- PostHog project "PAL website" created at about 18:55 UTC: id 389844, EU cloud, organisation "Practical AI
  Leadership". Settings copied from Stage project 385883: Europe/Berlin, anonymize IPs, replay on 100 %, replay kept
  30 days, console log off, performance, web vitals, exceptions and heatmaps on, autocapture on. The test-account filter
  is cohort 373889 "Internal / Test users". PostHog made it with the new project. It has the same filter as the Stage
  cohort 369397: person property `$internal_or_test_user = true`, or email ends with `@practical-ai-leadership.com`.
  The filter is on by default. The token is in `site/analytics/posthog-projects.json`. The settings read-back is in
  `site/analytics/posthog-release-settings.json`.
- Token commit 380e02e, after the doc fix 7f2e92a.
- Stage rerun on the token SHA: attempt `20261208T190205Z-5325` (Worker version 010e33d7). Command checks 10/10.
  Playwright: chrome 244, webkit 180, iphone 159 passed. Stage PostHog read-back PASS. Stage PASS manifest:
  `stage-380e02e/stage-pass-manifest-380e02e.json`, SHA-256
  `ec623c65f7dadc1af17ebcf6812e1e0beeea6a7d70fa506d696626d794d417b6`.
- Production go: Viktor, 2026-12-08 about 09:35 UTC, "Go when Stage passes" (`ops/releases/gates-production/written-go.txt`).
- Production attempt `20261208T193219Z-22303`: Worker `pal-site-production` version
  `91568ecf-f178-4aa4-933e-6e6356351b2f`, uploaded about 19:32 UTC. The first try refused before the upload. The guard
  Lighthouse performance median was 88, below 90, under machine load. That try has no attempt record. The retry passed
  (median 90). Production command checks 10/10.
- Real-browser proof (automation Chrome, port 9333): `$pageview` (`de_home`, `de_application_screening`) and
  `booking_link_opened` (placement `hero`) arrived in project 389844 with `deployment = production` and
  `$internal_or_test_user = true`, 19:33:51 to 19:34:18 UTC. Evidence:
  `production-380e02e/posthog-readback.txt`.
- `booking_link_opened` has no `route_key`. Its schema is `placement` and `$pathname`.
- Dashboard "PAL website - production", id 1192512: https://eu.posthog.com/project/389844/dashboard/1192512. It has 7
  insights in 4 groups. See `production-380e02e/dashboard.md`.
- Production Playwright (one project at a time, 2 workers): chrome 244, webkit 180, iphone 159 passed, 0 failed
  (`production-380e02e/playwright-*.txt`). IndexNow HTTP 200 for 32 URLs. Evidence finalize and validate: PASS,
  `production-380e02e/production-evidence.json`, SHA-256
  `cd96d8b8178ee7e580be4bc6afb550bd34d053fbc4926974cf68a211f1e1ba09`.

## Open

- `ops/scripts/check-posthog-settings.mjs` still has the TEMPORARY "analytics off until 2026-12-08" branch
  (`productionAnalyticsOff`). It no longer triggers, because production has a token. Removing it is a code change. It
  needs its own Stage round and a go.
