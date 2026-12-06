# P1-WP-03: Stop the Old Auto-Deploy — Detailed Plan

## Parent

[Phase 1 Overview](../project_phases/P1_phase_overview.md)

## Children

None currently.

---

## Overview

[`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml) builds and publishes every push to `main` to GitHub
Pages, which serves practical-ai-leadership.com (`public/CNAME`). The phase review saw a run on 2026-12-06 12:26 from a
design commit. When P1-WP-06 replaces `src/`, its first push would go live before Stage, tests and Viktor's go. The
workflow also carries the old PostHog key and project `104927`.

**Objective:** Pushes to `main` no longer publish anything; the last GitHub Pages build stays live until the cutover in
P1-WP-11.

**Out of Scope:** Switching GitHub Pages off (P1-WP-10/P1-WP-11); the new Cloudflare deploy.

---

## Methods

Not applicable: a configuration change with no design choice (remove the push trigger, keep nothing that can deploy).

---

## Acceptance Criteria

- [x] `deploy.yml` is removed, or has no `push` trigger and no `workflow_dispatch`; the old PostHog key and project id
      are gone from the repo's workflows.
- [x] After the change is pushed, `gh run list --workflow deploy.yml` shows no new run for that push.
- [x] practical-ai-leadership.com still answers 200 with the old site after the push (curl of `/en/`).
- [x] The change is pushed on Viktor's word (it is the first push of this phase's work).

---

## Deliverables

| # | Deliverable | Description | Status |
|---|-------------|-------------|--------|
| 1 | Workflow change | `deploy.yml` removed or disarmed | Pending |
| 2 | Evidence | `gh run list` and curl output in this file | Pending |

---

## Evidence (2026-12-06)

- Commit 9aacb7c removes `.github/workflows/deploy.yml` (the only workflow; it held the old PostHog key and project 104927).
- Pushed `2152d71..a617b98` to main on Viktor's word ("Push now", 2026-12-06).
- `gh run list` after the push: newest run is still 47649243171 (2026-12-06 12:26, before the change); no run for a617b98.
- `curl https://practical-ai-leadership.com/en/` → 200 (old site still live).

**Status:** Completed 2026-12-06.

---

## Dependencies

- None. Must land before any P1-WP-06 code is pushed.

---

## Agent Feedback Loops

**Verification:** `gh run list` and curl after the push.

**Commit:** one commit `chore(P1-WP-03): stop the old GitHub Pages auto-deploy`; push after Viktor's word.

**Completion gate:**
- [x] Every acceptance criterion above is checked
- [x] Evidence is pasted into this file
- [x] All artifacts are durably recorded; authorized commits are complete

---

## Estimated Complexity
- Low (one file)
