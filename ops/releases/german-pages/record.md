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
