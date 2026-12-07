# Hotfix release: home film crashes iPhone Chrome (SHA 6cf3ac802a2dc62d82f785f8fbda2915e971cb6e)

- Problem: Viktor reported on 2026-12-07 that practical-ai-leadership.com crashes in Chrome on his iPhone (home page
  and `/videos/home-film/`). Fix 6cf3ac8: lite mode for the home film on touch devices and small slots.
- Go: Viktor's written go, 2026-12-07 about 07:00 UTC, in `ops/releases/gates-production/written-go.txt` (second
  section). He checked both Stage links in Chrome on his iPhone: "Both open, no crash".
- Stage: deployed 2026-12-07 06:58:16 UTC, Worker `pal-site-staging` version `b06985cd-ddb6-4ffd-beac-dfb3364ef993`,
  attempt `ops/releases/deployment-attempts/staging/20261207T065749Z-40704/`. Command checks 10 of 10 PASS. Playwright,
  `--workers=2`: chrome 201 passed, 1 failed, 2 skipped; webkit 137 passed, 1 failed, 66 skipped; iphone 116 passed,
  1 failed, 87 skipped. The one failure is the known Stage `booking_link_opened` test (decision A in
  `../release-1/record.md`; open for the 8 December analytics-on round). The PAL coordinator's earlier Stage upload
  at 06:52 UTC (attempt 20261207T065250Z-38303) is not part of this evidence.
- Stage PASS manifest: `stage-pass-manifest-6cf3ac8.json`, SHA-256
  `13345b505cf94d001f3bca4a5dedac72541bd84a57556421d07b98d0621d0152`.
- Production: deployed 2026-12-07 07:10:48 UTC, Worker `pal-site-production` version
  `c926bde6-7b9a-4d5d-a962-a203fe2d9f86`, attempt `ops/releases/deployment-attempts/production/20261207T071024Z-54766/`.
  No DNS or other Cloudflare configuration change; 8 DNS records (5 mail) before and after.
- Production checks: command checks 10 of 10 PASS; `/videos/home-film/` and `/videos/home-film/?embed=1` (the home
  page iframe) contain the lite rule `lite .L{will-change:auto}`. Playwright, `--workers=2`: chrome 114 passed,
  0 failed, 90 skipped; webkit 114 passed, 0 failed, 90 skipped; iphone 93 passed, 0 failed, 111 skipped (analytics
  specs skip because production analytics are off until 8 December; the analytics-off spec passes).
