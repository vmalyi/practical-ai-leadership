# Production step of the analytics-on round (2026-12-08, at or after 18:51 UTC)

The Stage round on 2026-12-08 proves the analytics code. This step changes data only: the production project, its
token and the settings read. A code change after the Stage PASS starts a new Stage round.

Owner: tab "pal - website - analytics round". The production go comes from Viktor, relayed by "pal - session
coordinator". Use the PostHog MCP for every PostHog step (Viktor, 2026-12-08). Pass the project ID in every call and
read every value back: the active project of the MCP can drift.

## 1. Slot

1. `projects-get`: project 230460 "PAL - For Recruiting" is gone.
2. `organization-get`: count distinct non-demo `project_id` values in `teams`. Compare with the `organizations_projects`
   limit (6). One slot must be free.
3. If 230460 is still listed or no slot is free: stop and ask the coordinator. Never reuse or delete another project.
   If PostHog asks for payment or a plan change: stop and ask the coordinator.

## 2. Project "PAL website"

1. `project-create {"name": "PAL website"}`. Note the returned `id` and `api_token` (a public `phc_` token).
2. `switch-project` to the new ID, then `project-get`: confirm the name before every write.
3. `project-settings-update` with the Stage values from `site/analytics/posthog-release-settings.json`: timezone
   Europe/Berlin, `anonymize_ips` true, `session_recording_opt_in` true, `session_recording_sample_rate` "1.00",
   `session_recording_retention_period` 30d, `capture_console_log_opt_in` false, `capture_performance_opt_in` true,
   `autocapture_web_vitals_opt_in` true, `autocapture_exceptions_opt_in` true, `heatmaps_opt_in` true,
   `autocapture_opt_out` false, `product_description` "Production analytics for practical-ai-leadership.com".
4. `cohorts-create` "Internal / Test users": person property `$internal_or_test_user` = true (as Stage cohort 369397).
5. `project-settings-update`: `test_account_filters` = [cohort not in <new cohort id>],
   `test_account_filters_default_checked` true.
6. `project-get` again: every value above read back.

## 3. Commit (the final release SHA)

1. `site/analytics/posthog-projects.json`: production entry gets `project_id` and `token`; remove `analytics_off`.
2. `site/analytics/posthog-release-settings.json`: replace the production entry with the read-back values, new
   `retrieved_at` (UTC, from this read; the deploy refuses a read older than 24 hours).
3. Local: `just check-fast` and `node --test tests/analytics-check-env.test.mjs` in `site/`; `just check` in `ops/`.
4. Commit with explicit paths, push to `origin/main`. Do not change any other file in this commit.

## 4. Stage rerun of the final SHA

Declare the Cloudflare write to the Sengi session orchestrator tab with a time window. Preflight, guarded Stage deploy,
post-deploy snapshot, identity record, `verify_environment.sh staging` (commands in `ops/STAGE-FIRST-DEPLOY.md`).
Then the Playwright suite against Stage per project (`--workers=2`, one project at a time) and the Stage PASS manifest
(`stage-pass-manifest.mjs create`), with its SHA-256.

## 5. Production

1. Send the coordinator: the Stage address, the SHA, the change list, the PASS manifest path and SHA-256. Wait for
   Viktor's written go for this release. Write it word for word into `ops/releases/gates-production/`.
2. Declare the Cloudflare write. Production preflight, guarded deploy with `PAL_STAGE_PASS_MANIFEST` and
   `PAL_STAGE_PASS_SHA` (the manifest SHA-256), post-deploy snapshot, identity record, `verify_environment.sh production ... --stage-pass`.
3. Playwright suite against production per project. `analytics-off.spec.ts` now skips (token set); the consent,
   replay-masking and network-hosts specs run.
4. Real-browser proof in the automation Chrome (port 9333, plain Chrome, not headless): set localStorage
   `pal-internal-traffic` = `1`, reload, Accept, open one challenge page, click one booking button (open the
   booking page, book nothing). Read back in the new project with `execute-sql`: `$pageview` and
   `booking_link_opened` with `deployment = production` and `person.properties.$internal_or_test_user = true`.
5. `release-evidence.mjs finalize` and `validate` for production; commit `ops/releases/`.

## 6. Dashboard (Viktor, 2026-12-08)

In project "PAL website", with `dashboard-create` and `insight-create` (test accounts filtered):
- Traffic sources: unique visitors by `$referring_domain` and by `utm_source`.
- Interest per challenge: page views and unique visitors by `route_key` for the 11 challenge pages; median
  `$prev_pageview_duration` per page.
- Path before a booking click: paths ending at `booking_link_opened`; booking clicks by `route_key` and `placement`.
- "Ask your AI" clicks by `assistant`.

## 7. Close

Update P1-WP-07 and P1-WP-11, the PAL skills (`consulting-pal-website-*`, version bump, skills repo), and close the
Todoist task 6j7cmMqx5rhQV9CG with a comment.
