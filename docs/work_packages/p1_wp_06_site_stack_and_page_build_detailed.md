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

- [ ] `site/` holds the copied stack (reuse map rows for P1-WP-06); no file in `site/` imports a path outside `site/`;
      the old Next.js app files in the repo root are removed.
- [ ] Each of the 16 pages is built at its address from the address list; `just route-check` asserts 200 for all 16 and
      a real 404 page for an unknown path.
- [ ] A golden-master test compares the visible text of each built page with its designed page in
      `docs/concept/design/` and passes. The only allowed differences are listed in the test: the 8 prompt addresses below, the closing `/` on the other
      3 prompt addresses, the hidden Resources link, and the consent banner, footer "Analytics settings" button and
      privacy-page changes that P1-WP-07 and P1-WP-08 add (each of those packages adds its entries to the list).
- [ ] The build replaces the 8 draft addresses in the ask-your-AI prompts (address list, section "Changes to the
      designed pages"); a test asserts that each prompt names its own page's final address.
- [ ] No page links to `#`; a test asserts it over all 16 pages. The "Analytics settings" control is a `<button>`.
- [ ] Every booking button links to the page in the P1-WP-04 map (`docs/concept/2026-12-07_booking-links.md`); a test
      asserts each URL.
- [ ] The 12 MP4 files and their posters from `docs/concept/demos/page-map.md` (9 films, 3 of them with an in-house cut)
      are copied to `site/public/videos/<film>/<file>` with the same folder and file names; `page-map.md` gets the new
      paths in its "Files" column.
- [ ] The home page and the 11 challenge pages show their film from the page map, and the home page's 8 demo buttons
      play their films; a Playwright test clicks play on each and asserts that `currentTime` advances.
- [ ] The Resources link stays hidden (phase decision).
- [ ] The Playwright suite covers: every page 200, no `#` links, booking links, video play, no overflow at the 5 widths,
      keyboard use, content without JavaScript. It passes locally in Chrome, WebKit and iPhone projects.
- [ ] `AGENTS.md` and `README.md` describe the new site, its commands and its rules.
- [ ] The PAL skill placeholders `<site-dir>` and `<site-checks>` are filled in
      `consulting-pal-website-deploy/references/pal-site-facts.md` and the skill version is bumped (skills repo).

---

## Deliverables

| # | Deliverable | Description | Status |
|---|-------------|-------------|--------|
| 1 | `site/` stack | Copied and adapted sengi-site skeleton, Justfile, Playwright config, local server | Pending |
| 2 | 16 pages | Components and routes at the final addresses | Pending |
| 3 | Local test suite | Route check, golden-master text test, link, booking, video and layout tests | Pending |
| 4 | Agent guide | New `AGENTS.md` and `README.md` | Pending |
| 5 | Skill facts | `<site-dir>`, `<site-checks>` filled in the PAL skills | Pending |

---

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
- [ ] Every acceptance criterion above is checked
- [ ] `just check` output saved in the execution record
- [ ] All artifacts are committed; any authorized push is complete

### Escalation Protocol
- A design detail that cannot be built as designed: ask the PAL session coordinator; do not change approved text.
- Missing booking or video inputs: build the rest, report the gap, do not invent URLs or files.

---

## Estimated Complexity
- Step 06.1: Medium (many files, mostly renames)
- Step 06.2: High (16 pages, one template)
- Step 06.3: Low
- Step 06.4: Medium
