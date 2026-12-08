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

## Open

- After 18:51 UTC: `PRODUCTION-STEP.md` (project "PAL website", token commit, Stage rerun, production on Viktor's
  written go, read-back, dashboard).
