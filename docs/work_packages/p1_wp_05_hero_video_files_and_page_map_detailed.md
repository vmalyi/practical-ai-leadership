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

- [ ] Each of the 9 films (more if the in-house pages get their own cuts) has an MP4 (H.264, `faststart`, silent, 16:9)
      and a poster image; each MP4 is at most 8 MB unless Viktor accepts more.
- [ ] The files are stored in the repo at the place P1-WP-01 names (or in a Cloudflare store if P1-WP-01 decides so).
- [ ] `docs/concept/demos/page-map.md` maps each of the 12 video pages to its film, and the home page's 8 demo buttons
      to their films.
- [ ] Viktor approved each film (approval quoted with date in the video session's decisions log).

---

## Deliverables

| # | Deliverable | Description | Status |
|---|-------------|-------------|--------|
| 1 | MP4 + poster files | One pair per film | Pending |
| 2 | Page map | `docs/concept/demos/page-map.md` | Pending |

---

## Dependencies

- The video session's approved films. P1-WP-06 depends on this package.

---

## Agent Feedback Loops

**Verification:** `ffprobe` shows H.264, no audio stream, 16:9; file sizes within budget; each poster matches its film.

**Commit:** the video session commits files and map in this worktree; push only on Viktor's word.

**Completion gate:**
- [ ] Every acceptance criterion above is checked
- [ ] All artifacts are durably recorded; authorized commits are complete

---

## Estimated Complexity
- Low to Medium (recording and encoding 9+ films)
