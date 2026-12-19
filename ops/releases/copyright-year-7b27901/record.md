# Release: copyright year follows the current year (P1-WP-17, code 7b27901, released as 8ea939e)

- Change: 7b27901. The footer and the imprint text carry the build year in `<span data-copyright-year>`; in the browser
  `site/components/copyright-year.tsx` sets the visitor's current year (never earlier than the build year). From
  1 January 2027 every page shows 2027 with no deploy. The golden master treats the year after "©" as a value.
- Go: Viktor, 2026-12-19 about 19:10 UTC, "Go when Stage passes (Recommended)", in
  `ops/releases/gates-production/written-go.txt` (last section). The PAL coordinator held its pushes to main from the
  first push to the end of production.
- Class: website-integrated (shared footer). Local `just check` (Lighthouse median 94) and `just browser-check`
  (396 passed, 0 failed) green before the push.
- Stage round 1 (7b27901): guarded deploy 2026-12-19 19:17 UTC (guard Lighthouse median 97), Worker `pal-site-staging`
  version `7e9beedc-9b0d-49e9-a6ec-e0055344c88e`, attempt `deployment-attempts/staging/20261219T191746Z-88818/`.
  Mail inventory identical. Command checks 10 of 10 PASS. Playwright, `--workers=2`: chrome 250 passed, webkit 186
  passed, iphone 165 passed, 0 failed (`stage/`). Manifest `stage-pass-manifest-7b27901.json`.
- Production try 1 (7b27901), 19:33 UTC: the guard refused before any attempt record, because
  `site/analytics/posthog-release-settings.json` was older than 24 hours. Nothing was uploaded.
- Fix: 8ea939e, a fresh PostHog MCP `project-get` read of 385883 and 389844 (every recorded setting unchanged; only
  `retrieved_at` changed). Same site code as 7b27901.
- Stage round 2 (8ea939e): guarded deploy 19:37 UTC (guard Lighthouse median 95), version
  `6583fedb-4f4e-40ab-bd65-8bfb16f151de`, attempt `deployment-attempts/staging/20261219T193650Z-10140/`. Mail inventory
  identical. Command checks 10 of 10 PASS. Playwright: chrome 250 passed, webkit 186 passed, iphone 165 passed,
  0 failed (`stage-8ea939e/`). Manifest `stage-pass-manifest-8ea939e.json`, SHA-256
  `971b7b71a28900fed7deae0df525dcd4d5b19c2a99ad04d77d907ae49daf58e4`.
- Production (8ea939e): guarded deploy 19:53 UTC (guard Lighthouse 95, 93, 95; median 95), Worker
  `pal-site-production` version `af7e0607-873e-42c3-bf8b-40abb72bab5b`, attempt
  `deployment-attempts/production/20261219T195258Z-24843/`. No DNS or other Cloudflare change; 8 DNS records (5 mail),
  mail inventory byte-identical before and after.
- Production checks: command checks 10 of 10 PASS. `curl` (`production/curl-copyright-check.txt`): every checked page
  has the year span with the build year; both imprint pages have it twice; `/` has no `x-robots-tag`; Markdown by
  Accept header still answers `text/markdown`. Playwright, `--workers=2`: chrome 250 passed, 0 failed, 2 skipped;
  webkit 186 passed, 0 failed, 66 skipped; iphone 165 passed, 0 failed, 87 skipped. The 6 tests of
  `copyright-year.spec.ts` (browser clock 5 years ahead, and in 2001) passed on each project. Live version re-read at
  20:08 UTC: still `af7e0607`. Verdict: PASS.
- Analytics: not re-proved; the change does not touch analytics or consent, and the consent and analytics specs in the
  Playwright suite passed on Stage and production.
- IndexNow: not sent (the visible year is the same until 1 January).
