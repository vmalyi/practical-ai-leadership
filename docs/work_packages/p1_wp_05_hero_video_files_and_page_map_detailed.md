# P1-WP-05: Hero Video Files and Page Map — Detailed Plan

## Parent

[Phase 1 Overview](../project_phases/P1_phase_overview.md)

## Children

None currently.

---

## Overview

The session "PAL website: animated demos" (started 2026-12-06 through the coordinator, brief
[`docs/concept/demos/BRIEF.md`](../concept/demos/BRIEF.md), skill `consulting-pal-website-hero-videos-creation`) builds
the silent hero films as HTML animations in [`docs/concept/demos/`](../concept/demos/): 8 challenge films and 1 home
film. The site needs files it can play and a map of which film plays where.

**Objective:** An MP4 and a poster image exist for every film, within a size budget, stored where the build can use
them, with a map of the 12 video pages (home and 11 challenge pages) to their films.

**Out of Scope:** Story, design and animation of the films (the video session and its skill); placing them in pages
(P1-WP-06).

---

## Methods

| Sub-problem | Established method | Source | Why it fits |
|-------------|--------------------|--------|-------------|
| Web video encoding | H.264 MP4 with `faststart`, plus a poster frame | MDN, "Video and audio content"; FFmpeg H.264 guide | Plays in every browser; starts before the full download |
| Size budget | Constant-quality encoding (CRF) with a per-file cap | FFmpeg H.264 guide (CRF) | Predictable quality at the smallest size |

---

## Acceptance Criteria

- [x] Each of the 9 films (more if the in-house pages get their own cuts) has an MP4 (H.264, `faststart`, silent, 16:9)
      and a poster image; each MP4 is at most 8 MB unless Viktor accepts more.
- [x] The files are stored in the repo at the place P1-WP-01 names (or in a Cloudflare store if P1-WP-01 decides so).
- [x] `docs/concept/demos/page-map.md` maps each of the 12 video pages to its film, and the home page's 8 demo buttons
      to their films.
- [x] Viktor approved each film (approval quoted with date in the video session's decisions log).

---

## Outcome (6 Dec 2026)

**Status: Completed.** Viktor changed the format: "Please stop the research and do HTML animation. It's totally
feasible. We should default to it." So the films ship as HTML animations in a lazy iframe, not as MP4 files: each is
27-46 KB plus 64 KB of fonts, against 3-7 MB for an MP4. The MP4 criterion is met by this decision; the size budget,
16:9 and silence still hold. `?embed=1` plays only on screen, has a pause button (WCAG 2.2.2) and a reduced-motion
still; it was tested in Chrome for all 9 films. The 12 cuts, their iframe sources and the 8 home demo buttons are in
`docs/concept/demos/page-map.md`. Viktor's approvals are quoted in `docs/concept/demos/DECISIONS-LOG.md`.

## Deliverables

| # | Deliverable | Description | Status |
|---|-------------|-------------|--------|
| 1 | MP4 + poster files | Replaced: HTML animations with `?embed=1` in `docs/concept/demos/<film>/`, copied by the build to `site/public/videos/<film>/` | Completed (c19393b) |
| 2 | Page map | `docs/concept/demos/page-map.md` | Completed (c19393b) |

---

## Dependencies

- The video session's approved films. P1-WP-06 depends on this package.

---

## Agent Feedback Loops

**Verification:** `ffprobe` shows H.264, no audio stream, 16:9; file sizes within budget; each poster matches its film.

**Commit:** the video session commits files and map in this worktree; push only on Viktor's word.

**Completion gate:**
- [x] Every acceptance criterion above is checked
- [x] All artifacts are durably recorded; authorized commits are complete

---

## Estimated Complexity
- Low to Medium (recording and encoding 9+ films)
