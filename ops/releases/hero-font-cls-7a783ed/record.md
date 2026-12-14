# Release: hero font CLS fix to production (SHA 7a783ed20ea1f36f1a819814979b260de8dcfc7d)

- Change: 9aea55e (size-matched "Archivo Fallback" face in `site/app/styles/fonts.css`, Archivo 800 and 400 preloaded
  in `site/app/layout.tsx`). 7a783ed has the same site and guard files as 9aea55e; the later commits add only release
  evidence and run-state docs. First Stage round and cause: `../hero-font-cls-9aea55e/record.md`.
- Go: Viktor, 2026-12-14, "Go to production (Recommended)", in `ops/releases/gates-production/written-go.txt` (last
  section). The PAL coordinator held its pushes to main from the Stage round to the end of production.
- Class: website-integrated (shared layout).
- Stage round 2: guarded deploy 2026-12-14 09:53 UTC (guard Lighthouse 97, 95, 95), Worker `pal-site-staging` version
  `9d59339a-5656-4ec8-bffc-96210b4eb105`, attempt `deployment-attempts/staging/20261214T095329Z-58607/`. Mail
  inventory identical. Command checks 10 of 10 PASS. Lighthouse 5 of 5 per case on the Stage host
  (`stage/lighthouse-cls.txt`): phone EN 0.023 (perf 97), phone DE 0.023 (perf 97), desktop EN 0.059, desktop DE 0.032
  (one desktop DE run stopped with CHROME_INTERSTITIAL_ERROR and was replaced). Playwright try 1 failed on
  ECONNREFUSED to the Cloudflare edge from this Mac (kept as `stage/playwright-*-try1-connection-refused.txt`); try 2:
  chrome 244 passed, webkit 180 passed, iphone 159 passed, 0 failed (`stage/playwright-summary.txt`).
- Stage PASS manifest: `stage-pass-manifest-7a783ed.json`, SHA-256
  `f44e199ec2d49222a032d1fc6263786631d11b142d639ddf27427aca7519ff08`.
- Production: guarded try 1 deployed 2026-12-14 10:31 UTC (guard Lighthouse 95, 94, 95; median 95), Worker
  `pal-site-production` version `73e40548-98c7-4e1e-82f8-4361f1574e63`, attempt
  `deployment-attempts/production/20261214T103109Z-20929/`. No DNS or other Cloudflare change; 8 DNS records (5 mail),
  mail inventory byte-identical before and after. Live version re-read at 10:56 UTC: still `73e40548`.
- Production checks: command checks 10 of 10 PASS. `curl` (`production/curl-check.txt`): `/?lang=en` and `/de/` answer
  200 with both font preloads; the served CSS has the "Archivo Fallback" faces; `/` has no `x-robots-tag`. Lighthouse
  5 of 5 per case on practical-ai-leadership.com (`production/lighthouse-cls.txt`): phone EN CLS 0.023 (perf 97, 87,
  96, 88, 96), phone DE 0.023 to 0.024 (perf 96 to 97), desktop EN 0.059 (perf 99 to 100), desktop DE 0.032 (perf 100);
  no shift of a hero element in any run. Home film plays on EN and DE (`production/film-play-and-preload-check.txt`).
  Playwright, `--workers=2`: chrome 244 passed, 0 failed, 2 skipped; webkit 179 passed, 1 failed (consent test, "no
  $$heatmap event captured", the same timing failure as on Stage round 1), 66 skipped, and that test passed 4 of 4 on
  rerun (`production/playwright-webkit-rerun-event-bodies.txt`); iphone 159 passed, 0 failed, 87 skipped.
- IndexNow: not sent (no page text changed).
- Open: two EN phone Lighthouse runs over the live network scored 87 and 88 (cause not proven; CLS 0.023 in both).
  The webkit heatmap test fails about 1 in 2 full runs and passes on rerun.
