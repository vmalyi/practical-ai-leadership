# Release: German pages under /de/ (P1-WP-12) and Markdown versions of the pages (P1-WP-16)

## Stage round 1: SHA 8ccc410908ab9297101ebf652214b24dce90da55 (not a PASS)

- Deployed 2026-12-07 10:05 UTC, version `d06209f2-a253-4a06-a658-1c2efe4bc293`, attempt
  `deployment-attempts/staging/20261207T100504Z-83798/`. Guarded build: `just check` green, Lighthouse median
  performance 92, accessibility 100, best practices 100, SEO 100.
- Command checks 10 of 10 PASS over 32 addresses and 6 redirects
  (`staging-verification/20261207T100504Z-83798/command-draft-20261207T100539Z.json`).
- Playwright against Stage, `--workers=2` (`stage-8ccc410/playwright-*.txt`): chrome 221 passed, 18 failed; webkit 158
  passed, 17 failed; iphone 136 passed, 18 failed. Causes, all in the tests, none in the site:
  - The consent test looked for the English banner text on the 16 German pages; the German pages show the German
    consent text. Local runs skip these tests (no analytics build), so the gap showed only on Stage.
  - The iPhone language-switch test clicked the switch in the open menu while the consent banner covered it.
  - chrome "withdrawal from the footer settings": one `ph_` cookie left once; it passed on the rerun
    (`stage-8ccc410/rerun-withdrawal-*.txt`).
  - "event bodies carry only the allowed properties": the known Stage `booking_link_opened` failure (decision A,
    `../release-1/record.md`).
- The fixed tests pass against this Stage build (`stage-8ccc410/rerun-fixed-tests-*.txt`: 56 passed per browser, only
  the two tests above failed). The test fix moves the SHA, so Stage round 2 runs on the new commit.

## Stage round 2: SHA 0a00a3d498cd92372f996d4df493baf237488d51 (PASS)

- Deployed 2026-12-07 10:43 UTC, version `06c7285d-c764-4549-a871-f1de79502cf3`, attempt
  `deployment-attempts/staging/20261207T104323Z-97951/`. Guarded build: `just check` green, Lighthouse median
  performance 93, accessibility 100, best practices 100, SEO 100. DNS 8 records, 5 mail, unchanged.
- Command checks 10 of 10 PASS over 32 addresses and 6 redirects
  (`staging-verification/20261207T104323Z-97951/command-draft-20261207T104357Z.json`).
- Playwright against Stage, `--workers=2` (`stage-0a00a3d/playwright-*.txt`): chrome 238 passed, 1 failed, 2 skipped;
  webkit 174 passed, 1 failed, 66 skipped; iphone 153 passed, 1 failed, 87 skipped. The one failure is the known
  Stage `booking_link_opened` test (decision A, `../release-1/record.md`).
- Stage PASS manifest: `stage-pass-manifest-0a00a3d.json`, SHA-256
  `5ce48b111e1157c278895358b1760cc56439faf8efd19d87b3241d044dc2ecac`.
- Production: waits for Viktor's written go, relayed by the PAL session coordinator.
- 2026-12-07: Viktor reviews Stage first ("I check Stage first"); no production go for 0a00a3d. His Stage comments,
  the agency word "Personalberatungen" and two layout fixes go into one new Stage round.

## Stage round 3: SHA 8c39447 (PASS)

- Contents: German films fit their boxes (DE-FIT blocks, `just films-fit` passes), the German home founder paragraph
  (new sentence, waits for Viktor's approval), German home LinkedIn cards with role and text, "Personalberatungen",
  German hero buttons inside 1280x800, language switch first in the phone menu, content and page parity tests.
- Deployed 2026-12-07 13:07 UTC, version `13158ec3-7e85-4c05-a8bc-253306f3d702`, attempt
  `deployment-attempts/staging/20261207T130715Z-71183/`. Guarded build: `just check` green, Lighthouse median
  performance 93, accessibility 100, best practices 100, SEO 100. DNS 8 records, 5 mail, unchanged.
- Command checks 10 of 10 PASS over 32 addresses and 6 redirects
  (`staging-verification/20261207T130715Z-71183/command-draft-20261207T130816Z.json`).
- Playwright against Stage, `--workers=2` (`stage-8c39447/playwright-*.txt`): chrome 238 passed, 1 failed, 2 skipped;
  webkit 174 passed, 1 failed, 66 skipped; iphone 153 passed, 1 failed, 87 skipped. The one failure is the known
  Stage `booking_link_opened` test (decision A, `../release-1/record.md`).
- Stage serves the new German films (DE-FIT block present; Cloudflare adds its agent meta tags to the HTML).
- Stage PASS manifest: `stage-pass-manifest-8c39447.json`, SHA-256
  `6444360ea4c6e4b2e4bf04d5c67add68a67e846491219a0e0564e200c89b42fd`.
- Production: waits for Viktor's written go, relayed by the PAL session coordinator.
