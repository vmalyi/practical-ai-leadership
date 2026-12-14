# Release: no layout shift of the home hero film from the font swap (SHA 9aea55ee8a3c5241ef37380bde385f6897e41b6b)

- Problem: the production guard's Lighthouse performance median was 86 to 90 on most tries (release film-noindex-14497fa,
  6 of 8 guarded tries refused). The home hero film box (`.hero-demo`) moved in most runs: CLS 0.149, else 0.024.
- Cause: the film box already has a fixed 16:9 size. On phones the hero headline first painted in Arial (5 lines,
  160 px) and, after the Archivo swap (`font-display:swap`), had 6 lines (192 px). This pushed the film box 32 px down
  (shift 0.126). Proof: real Chrome, 412 px, `/de/`, fonts blocked against fonts loaded.
- Change: 9aea55e adds `site/app/styles/fonts.css`, a size-matched fallback face "Archivo Fallback" (Arial with
  `size-adjust` and Archivo's ascent and descent, the next/font method), and preloads the Archivo 800 and 400 files in
  `site/app/layout.tsx`. With Archivo loaded, the fallback face is not used: the final look does not change.
  Limit: the fallback face uses `local("Arial")`. Devices without Arial (most Android phones) get only the preload.
- Go: Viktor, 2026-12-14, in the PAL coordinator tab, "Fix it now (Recommended)". The PAL coordinator accepted the
  font-fallback method on 2026-12-14. Production needs a new go from Viktor.
- Class: website-integrated (shared layout). Local `just check` and `just browser-check` green before the push.
- Local proof, 5 of 5 Lighthouse runs each: phone EN 0.023 (perf 95), phone DE 0.023 to 0.024 (perf 95), desktop EN
  0.059 (perf 99), desktop DE 0.032 (perf 100). The remaining shift is inside the film iframe, not the film box.
- Stage: guarded deploy 2026-12-14 09:24 UTC (guard Lighthouse 94, 95, 95; median 95), Worker `pal-site-staging`
  version `54eba6e5-a760-4b4a-9b96-32a8dae5ab58`, attempt `deployment-attempts/staging/20261214T092420Z-27313/`.
  8 DNS records (5 mail), mail inventory identical before and after. Command checks 10 of 10 PASS.
- Stage checks: Lighthouse on the Stage host, 5 of 5 each (`stage/lighthouse-cls.txt`): phone EN 0.023, phone DE 0.023
  to 0.024, desktop EN 0.059, desktop DE 0.032, no shift of a hero element. Two EN phone runs scored perf 88 over the
  live network while the Playwright suite ran at the same time; the release guard measures locally. Hero element
  sizes equal with and without the web fonts on EN and DE at 375, 412, 1024 and 1350 px
  (`stage/fallback-font-rects.txt`). Home film plays on EN and DE, font preloads present
  (`stage/film-play-and-preload-check.txt`). Playwright, `--workers=2`: chrome 244 passed, 0 failed, 2 skipped; webkit
  179 passed, 1 failed (PostHog heatmap timing), 66 skipped, the failed test passed 4 of 4 on rerun
  (`stage/playwright-webkit-summary.txt`); iphone 159 passed, 0 failed, 87 skipped.
- Stage PASS manifest: `stage-pass-manifest-9aea55e.json`, SHA-256
  `416d200afda5f9d577b937b6a8896db25ecbb6bea60aec1640bc6ea2def2b7af`.
- Two EN phone runs on the Stage host scored perf 88 (cause not proven). The guard's local runs scored 93 to 95.
- Production: not started. Waits for Viktor's go through the PAL coordinator. This record was pushed after Stage
  (0443fd6), so `origin/main` is no longer the Stage SHA and the release guard (`check-release-cleanliness.mjs`, HEAD
  and `origin/main` must equal the build commit) refuses 9aea55e. Production needs a new Stage round on the
  `origin/main` tip after the go, no push to main between that Stage round and production, and its evidence committed
  only after production.
