# P1-WP-17: Copyright year follows the current year — Detailed Plan

## Parent

[Phase 1 Overview](../project_phases/P1_phase_overview.md)

## Children

None currently.

---

## Overview

Viktor asked on 2026-12-19: "Will the year on the website in the copyright change on PAL and sengitools website
automatically to 2027? If not, we need a new session implementing that ... Lightweight work package ... Which goes end
to end." (The sengi.ai website is a separate Sengi session.)

Before this package the year was written by hand in the footer (`site/components/site-footer.tsx`) and in the imprint
text (`site/content/imprint.html`, `site/content/de/imprint.html`). The site is a static export and the old
auto-deploy is off on purpose (P1-WP-03), so every page would have said "© 2026" until someone changed the code and
released again.

**Objective:** From 1 January 2027, and in every later year, every PAL page (16 English and 16 German) shows the current
year in its copyright line: in the footer, and on both imprint pages also in the legal text. No deploy or human step
is needed at the turn of the year.

**Out of Scope:** the sengi.ai website; the copyright year in the design mock-ups under `docs/concept/design/` (not
part of the build); dates that are facts in the page copy (for example "2026" in `home.json`).

---

## Methods

| Sub-problem | Established method | Source | Why it fits |
|-------------|--------------------|--------|-------------|
| Year without a new deploy | Progressive enhancement: the server HTML carries a valid value (the build year), and client JavaScript sets the current value after hydration | [MDN: Progressive enhancement](https://developer.mozilla.org/en-US/docs/Glossary/Progressive_Enhancement); [React: useEffect for client-only values](https://react.dev/reference/react/useEffect) | The site rule says the HTML is useful without JavaScript and JavaScript only adds behaviour. The value is set after hydration, so the server HTML and the first client render match (no hydration mismatch). |
| A clock set in the past | Lower bound: shown year = max(build year, visitor year) | — | A wrong visitor clock must never show a year older than the build. |
| Tests without a pinned year | Normalise the volatile value on both sides of the text comparison; fake the browser clock in Playwright | [Playwright: Clock](https://playwright.dev/docs/clock) | The golden master compares built text with the 2026 design; the year after "©" becomes `<year>` on both sides. The browser spec sets a clock 5 years ahead and reads the build year from the server answer. |

Option not taken: a scheduled rebuild and deploy on 1 January. A production deploy needs Viktor's written go and the
auto-deploy was switched off on purpose (P1-WP-03), so it needs a human step. The chosen way needs none. There is no
Content-Security-Policy on Stage or production (checked with `curl -sI` on 2026-12-19), and the year code is in the
bundled client JavaScript, not an inline script, so a later CSP does not block it.

Known limit: readers without JavaScript (crawlers, the Markdown twins `*.md`, `llms-full.txt`) see the build year until
the next release. This is correct copyright text and changes with every release.

---

## Acceptance Criteria

- [x] Every built page (32) carries `© <span data-copyright-year="">YYYY</span>` with the build year, once in the
      footer and on the two imprint pages once more in the legal text; no other "© <year>" is in the HTML
      (`site/tests/copyright-year.test.mjs`).
- [x] With a browser clock 5 years ahead, the footer and the imprint text show that year in English and German, after a
      direct load and after a click on the footer Imprint link (client navigation); with a clock in 2001 they show the
      build year (`site/tests/browser/copyright-year.spec.ts`, chrome, webkit and iphone).
- [x] The golden master passes on the real build and on a copy of the build with the year changed to 2027; the old
      golden master fails on that copy (17 failures), so the change removes a 2027 release blocker.
- [x] `just check` passes in `site/` (2026-12-19; Lighthouse median 94/100/100/100).
- [x] Stage: the browser spec passes against https://staging.practical-ai-leadership.com (2026-12-19, rounds on 7b27901 and 8ea939e).
- [x] Production: the browser spec passes against https://practical-ai-leadership.com (2026-12-19, 8ea939e, Worker version `af7e0607`).

---

## Deliverables

| # | Deliverable | Description | Status |
|---|-------------|-------------|--------|
| 1 | Year code | `site/lib/copyright-year.ts`, `site/components/copyright-year.tsx`; used by `site-footer.tsx` and `static-pages/legal-page.tsx` | Done |
| 2 | Checks | `site/tests/copyright-year.test.mjs`, `site/tests/browser/copyright-year.spec.ts`; year normalisation in `site/scripts/golden_master.py` | Done |
| 3 | Release | Stage and production through `consulting-pal-website-deploy`, live check through `consulting-pal-website-live-verification` | Done: [release record](../../ops/releases/copyright-year-7b27901/record.md) |

---

## Dependencies

- None. Production go: Viktor Malyi, 2026-12-19 about 20:10 CET, AskUserQuestion answer in the "pal - website -
  copyright year updates itself" tab. Question: "May this change go to production when the Stage checks pass?" Chosen
  answer: "Go when Stage passes (Recommended)". Scope: one production release of this change after its own Stage PASS.

---

## Agent Feedback Loops

**Verification:** `just check` in `site/`; `npx playwright test tests/browser/copyright-year.spec.ts` locally, then
with `PAL_SITE_URL` set to Stage and to production.

**Commit:** one commit in a detached worktree; push after the PAL session coordinator's go.

**Completion gate:**
- [x] Every acceptance criterion above is checked
- [x] Production live check PASS recorded below
- [x] Phase overview row set to Complete

---

## Execution record

- 2026-12-19: code and checks done; local browser spec 18 of 18 passed (chrome, webkit, iphone).
- 2026-12-19: production try 1 of 7b27901 was refused by the release guard before any upload (PostHog settings read
  older than 24 hours). 8ea939e adds a fresh read (no setting changed); new Stage round, then production.
- 2026-12-19 19:53 UTC: production live from 8ea939e (Worker `pal-site-production` version `af7e0607`). Command checks
  10 of 10 PASS; Playwright chrome 250, webkit 186, iphone 165 passed, 0 failed; mail records unchanged. Live check
  PASS. Record: [`ops/releases/copyright-year-7b27901/record.md`](../../ops/releases/copyright-year-7b27901/record.md).
- Not changed (out of scope): `footerHtml` and `footerCopyright` in `site/content/shared.json` and
  `site/content/de/shared.json` still say 2026; only `site/content/types.ts` names them and no page renders them.

**Status:** Complete (2026-12-19)

## Estimated Complexity
- Low: two small components, one test change, no copy change.
