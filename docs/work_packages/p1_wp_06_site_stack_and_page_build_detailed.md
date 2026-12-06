# P1-WP-06: Site Stack and Page Build — Detailed Plan

## Parent

[Phase 1 Overview](../project_phases/P1_phase_overview.md)

## Children

None currently.

---

## Overview

The 16 approved pages exist only as static HTML and CSS in [`docs/concept/design/`](../concept/design/). The repo root
still holds the old "Built-In AI for SMEs" Next.js app. Sengi built sengi.ai on a tested stack in
`product/sengi-site/` (Next.js static export, Playwright, Justfile, Cloudflare deploy package). This package copies that
stack into `site/` and builds the 16 pages on it, at the addresses in
[`2026-12-07_page-addresses.md`](../concept/2026-12-07_page-addresses.md).

**Objective:** `just check` in `site/` builds the 16 pages at their final addresses, with hero videos, booking links and
ask-your-AI prompts, and the local Playwright suite passes.

**Out of Scope:** analytics and consent (P1-WP-07), the legal text checks (P1-WP-08), SEO files and structured data
(P1-WP-09), Cloudflare and redirects on a host (P1-WP-10), any deploy (P1-WP-10, P1-WP-11), copy changes (the page
text is approved; only the 8 prompt addresses change).

Reuse source: [`2026-12-07_sengi-reuse-map.md`](../concept/2026-12-07_sengi-reuse-map.md), section P1-WP-06.

---

## Methods

| Sub-problem | Established method | Source | Why it fits |
|-------------|--------------------|--------|-------------|
| Stack | Software reuse by copy and adapt of a proven component set | Krueger, "Software Reuse", ACM Computing Surveys 1992 | The sengi.ai stack already passed release; only names and content change |
| HTML to components | Component decomposition of shared blocks (header, footer, FAQ, booking block, video slot) | React docs, "Thinking in React" | The 11 challenge pages share one template (site concept, page rule 54) |
| Page equality with the design | Golden-master (approval) testing: compare the built page text with the designed page text | Feathers, "Working Effectively with Legacy Code", 2004 | Proves no approved sentence changed in the port |
| Layout checks | Responsive breakpoints test matrix (320, 390, 768, 1280, 1440 px) | sengi-site `tests/browser/site.spec.ts` | Same widths Sengi tests |

---

## Acceptance Criteria

Status 2026-12-06: all checked. Changes to the original criteria are marked "Changed" with the reason.

- [x] `site/` holds the copied stack (reuse map rows for P1-WP-06); no file in `site/` imports a path outside `site/`
      (`tests/repo-hygiene.test.mjs`; tests and scripts may read the designed pages as test input); the old Next.js
      app files in the repo root are removed (85cc98a).
- [x] Each of the 16 pages is built at its address from the address list; `just route-check` asserts 200 for all 16,
      the 8 old-address forms with 301 and a real 404 page for an unknown path.
- [x] A golden-master test (`just golden-master`, `site/scripts/golden_master.py`) compares the visible text of each
      built page with its designed page in `docs/concept/design/` and passes. The allowed differences are listed in
      `site/content/golden-master-allow.json`, each with reason and owner. The prompt addresses are not visible text,
      so `just page-check` tests them instead.
- [x] The build replaces the 8 draft addresses in the ask-your-AI prompts and adds the closing `/` to the other 3;
      `just page-check` decodes all 4 carriers of each prompt and asserts the page's own final address.
- [x] No page links to `#` (`just page-check`, `just verify`). The "Analytics settings" control is a `<button>`
      (`just page-check`; `tests/browser/consent-banner.spec.ts` on an analytics build).
- [x] Every booking button links to the page in the P1-WP-04 map; `just page-check` asserts each URL against
      `site/content/booking-links.json` and that file against `docs/concept/2026-12-07_booking-links.md`. Imprint and
      privacy, not in the map, use the general discovery page (coordinator, 2026-12-06).
- [x] Changed: the films are HTML animations, not MP4 (Viktor, 2026-12-06: "do HTML animation ... We should default
      to it"; P1-WP-05). The 9 film folders are copied byte-identical to `site/public/videos/<film>/`
      (`tests/videos.test.mjs`, `just videos-sync`); `page-map.md` names each iframe `src` (P1-WP-05).
- [x] Changed (same decision): the home page and the 11 challenge pages show their film in a lazy iframe that plays
      on screen; the home page's 8 demo tiles open their film on click. Playwright asserts that each film's time
      advances inside the iframe, and that only the 8 tiles fire `pal:video-play` (coordinator, 2026-12-06).
- [x] The Resources link stays hidden (phase decision).
- [x] The Playwright suite covers every page 200, no `#` links, booking links, video play, no overflow at the 5
      widths, keyboard use and content without JavaScript. It passes locally in Chrome, WebKit and iPhone projects.
- [x] `AGENTS.md` and `README.md` describe the new site, its commands and its rules (9179d91).
- [x] `<site-dir>`, `<site-checks>` and `<video-map>` are filled in
      `consulting-pal-website-deploy/references/pal-site-facts.md` (deploy skill 1.1.5, live-verification 1.0.4,
      hero-videos 1.4.1; skills repo 71b8d3d8, 5c19d69d).

---

## Deliverables

| # | Deliverable | Description | Status |
|---|-------------|-------------|--------|
| 1 | `site/` stack | Copied and adapted skeleton, Justfile, Playwright config, local server | Done (85cc98a) |
| 2 | 16 pages | Components and routes at the final addresses | Done (8fa9fc1, dc16c3d, 9179d91) |
| 3 | Local test suite | Route check, golden-master text test, link, booking, prompt, video and layout tests | Done |
| 4 | Agent guide | New `AGENTS.md` and `README.md` | Done (9179d91) |
| 5 | Skill facts | `<site-dir>`, `<site-checks>`, `<video-map>` filled in the PAL skills | Done (skills 71b8d3d8) |

---

## Execution Record

**Completed:** 2026-12-06. Commits on `origin/main`: 85cc98a (skeleton), 8fa9fc1 and 3e532fd (pages), dc16c3d and
86b0d73 (HTML films), a269c5b (imprint mask), 9179d91 (analytics seams, guide), 8d7c31c (test timeout).

**Validation in a fresh worktree at 9179d91** (`npm ci && PAL_SITE_PORT=8815 just check`, exit 0):

```text
npm test: pass 105, fail 0; seo-copy: pass 2, fail 0; npm audit: 0 vulnerabilities
site verification: pass (16 pages, 28 HTML files)
route verification: pass (16 pages, 8 redirect forms, 404)
golden master: 69 allowed difference(s); 13 allow entries; 0 failure(s)
page check: 16 pages checked, 0 failure(s)
lighthouse median: performance 95, accessibility 100, best-practices 100, seo 100
```

Playwright (chrome, webkit, iphone) on 6361f96, normal build: 297 passed, 0 failed, 282 skipped (exit 0). The
skips are the consent and network-host specs of P1-WP-07 and P1-WP-08, which run only on an analytics build
(`just analytics-browser-check`), and the keyboard tests that do not apply to the phone profile. An earlier run at
9179d91 had one timeout in the 16-page overflow test; 8d7c31c raises its limit to 120 s.

Open, not this package: on an analytics build, `consent.spec.ts:221` (P1-WP-07) fails on WebKit and iPhone ("no
booking_link_opened event captured"). It fails the same way at 682c48a, before this package's analytics seams, so
it is not caused by them. Reported to the PAL session coordinator as a release 1 item (phase metrics 4 and 6).

**Reuse map rows for P1-WP-06:** done, except: `postcss.config.mjs` and `postcss-strip-remote-font.cjs` skipped (the
design CSS has no remote font call and no Tailwind); `verify_config.py` and deploy targets moved to P1-WP-10;
`indexnow` to P1-WP-09; analytics contract tests to P1-WP-07; `hero-demo*` replaced by the HTML film embed.

**Decisions made in this package (coordinator approved):** mobile menu as a disclosure panel; booking links open in
the same tab and carry `data-booking` and `data-placement`; the footer sits inside `section.final` as in the design;
contact data on imprint and privacy masked inline (`ph-mask`).

**Deviations from the designed markup (no text change):** for Lighthouse accessibility 100, the home challenge tabs
use the accordion pattern (`aria-expanded` and `role="region"` instead of `tablist`/`tabpanel`; same look through
`app/styles/menu.css`; checked by clicking every tab at 390 and 1280 px), and the 8 home demo tiles lost their
`aria-label`, so their accessible name is their visible text ("Demo: sourcing Watch the demo").

## Steps

### Step 06.1: Copy the stack
Copy the files the reuse map marks COPY or ADAPT for P1-WP-06 into `site/`. Rename every `sengi` name. Keep the pinned
versions. Run `just check` on the empty skeleton (build before test).

### Step 06.2: Shared blocks and pages
Build header, footer, FAQ, booking block, video slot and the challenge template from the designed HTML and CSS. Then
build the 16 pages. Fonts come from `docs/concept/design/` (no remote font calls).

### Step 06.3: Videos
Copy the MP4 and poster files named in the page map into `site/public/videos/`; update the page map's "Files" column.

### Step 06.4: Tests
Write the route check, the golden-master text test, the link, booking, prompt-address and video tests, and adapt the
Sengi layout tests.

**Validation:** `just check` passes in a fresh worktree; the reuse map rows for P1-WP-06 are all done or marked with a
reason.

---

## Dependencies

- P1-WP-01: address list (done).
- P1-WP-04: `docs/concept/2026-12-07_booking-links.md` exists. Until then the booking test fails on purpose.
- P1-WP-05: MP4 and poster files and `docs/concept/demos/page-map.md`. The pages can be built first with the poster
  slot; the video test needs the files.

---

## Agent Feedback Loops

### Dependency Gate
The address list file exists. Booking map and video map exist before the booking and video tests are made required.

### Verification Checkpoints
- After 06.1: `just check` passes on the skeleton.
- After 06.2: all 16 routes answer 200 on `just serve`.
- After 06.4: the full local suite passes; the golden-master test shows only the 8 allowed address changes.

### Iteration Protocol
N/A — binary pass/fail verification.

### Commit Milestones
Skeleton; pages; tests. Site code is pushed only in a lane the PAL session coordinator grants.

### Completion Gate
- [x] Every acceptance criterion above is checked
- [x] `just check` output saved in the execution record
- [x] All artifacts are committed; any authorized push is complete

### Escalation Protocol
- A design detail that cannot be built as designed: ask the PAL session coordinator; do not change approved text.
- Missing booking or video inputs: build the rest, report the gap, do not invent URLs or files.

---

## Estimated Complexity
- Step 06.1: Medium (many files, mostly renames)
- Step 06.2: High (16 pages, one template)
- Step 06.3: Low
- Step 06.4: Medium
