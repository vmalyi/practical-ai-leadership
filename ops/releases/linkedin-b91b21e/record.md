# Release: LinkedIn link on the About page and Person sameAs (SHA b91b21e6e4a80ec52c8deea69e250ba55b9af7d0)

- Go: Viktor, 2026-12-07 about 07:45 UTC, "Good, go to production" (production when the automatic Stage checks pass),
  in `ops/releases/gates-production/written-go.txt` (fourth section).
- Stage: deployed 2026-12-07 07:49:09 UTC, version `483055c4-d42f-4fe5-a39f-15cb2a37bfb1`, attempt
  `deployment-attempts/staging/20261207T074850Z-29975/`. Command checks 10 of 10 PASS. Playwright, `--workers=2`:
  chrome 201 passed, 1 failed, 2 skipped; webkit 137 passed, 1 failed, 66 skipped; iphone 116 passed, 1 failed,
  87 skipped. The one failure is the known Stage `booking_link_opened` test (decision A, `../release-1/record.md`).
- Stage PASS manifest: `stage-pass-manifest-b91b21e.json`, SHA-256
  `65395f86b3dbdfc10c379a344f008fc6b5fb06812ba0ed2711ed6b81622eae15`.
- Production: deployed 2026-12-07 08:00:02 UTC, version `86c7e276-e9d3-4815-b15d-39271cc297fb`, attempt
  `deployment-attempts/production/20261207T075944Z-38022/`. No DNS or configuration change.
- Production checks: command checks 10 of 10 PASS. `/about/` has `p.founder-link > a` to
  `https://www.linkedin.com/in/viktormalyi/` (`rel="me noopener"`), and the JSON-LD `sameAs` is that URL
  (`production/about-linkedin-check.txt`). Playwright, `--workers=2`: chrome 114 passed, 0 failed, 90 skipped; webkit
  114 passed, 0 failed, 90 skipped; iphone 93 passed, 0 failed, 111 skipped (analytics off until 8 December).
