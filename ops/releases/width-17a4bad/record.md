# Release: one page width (SHA 17a4bad792ee5f961dbfd53b32a93a1712177009)

- Change: every `.container` on screens over 900 px is `min(100% - 64px, 1360px)`, so header, sections and footer line
  up with the hero. CSS only (`site/app/styles/video.css`). Viktor approved the local preview ("approved", 2026-12-07
  about 08:25 local).
- Go: "go to production when stage passes" (Viktor, 2026-12-07 about 07:30 UTC), in
  `ops/releases/gates-production/written-go.txt` (third section).
- Stage: deployed 2026-12-07 07:24:39 UTC, version `6e035c99-a603-40d7-8280-7128dc81438e`, attempt
  `deployment-attempts/staging/20261207T072404Z-83923/`. Command checks 10 of 10 PASS. Playwright, `--workers=2`:
  chrome 201 passed, 1 failed, 2 skipped; webkit 137 passed, 1 failed, 66 skipped; iphone 116 passed, 1 failed,
  87 skipped. The one failure is the known Stage `booking_link_opened` test (decision A, `../release-1/record.md`).
- Stage PASS manifest: `stage-pass-manifest-17a4bad.json`, SHA-256
  `d63fd15bf6aac085de729356c637e00f70c2f32ed5bc26e2921a3c0ddcd79168`.
- Production: deployed 2026-12-07 07:39:53 UTC, version `a28dca46-9c8a-4e02-ae47-5d285bcdecc4`, attempt
  `deployment-attempts/production/20261207T073927Z-959/`. No DNS or configuration change.
- Production checks: command checks 10 of 10 PASS. At 1440 px every header, hero, section and footer `.container` on
  `/` and `/about/` spans 80 to 1360 px (`production/container-edges-1440.txt`; the narrow Ask-AI block and the hidden
  mobile menu are the only other widths). Playwright, `--workers=2`: chrome 114 passed, 0 failed, 90 skipped; webkit
  114 passed, 0 failed, 90 skipped; iphone 93 passed, 0 failed, 111 skipped (analytics off until 8 December).
