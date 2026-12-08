# P1-WP-11: Release 1 — Test, Go and Cutover — Detailed Plan

## Parent

[Phase 1 Overview](../project_phases/P1_phase_overview.md)

## Children

None currently.

---

## Overview

This package takes release 1 from a passing Stage to production and proves every phase success metric on
practical-ai-leadership.com. It follows the sengi.ai release procedure (Sengi P3-WP-03 "Current operational contract"):
Stage first, production only for the exact SHA that passed Stage, evidence redone after every deploy. The one change is
the gate: Viktor's written go replaces the key touch (phase decision of 2026-12-06).

**Objective:** Release 1 is live on Cloudflare at the apex, GitHub Pages is off, and the committed release record proves
each of the 7 phase success metrics on production.

**Out of Scope:** post-launch SEO and AI discovery (P1-WP-14); German pages (P1-WP-12).

Reuse source: [`2026-12-07_sengi-reuse-map.md`](../concept/2026-12-07_sengi-reuse-map.md), section P1-WP-11.

---

## Methods

| Sub-problem | Established method | Source | Why it fits |
|-------------|--------------------|--------|-------------|
| Release flow | Staged rollout with a promotion gate on an immutable build (same SHA) | Humble and Farley, "Continuous Delivery", 2010 | What Sengi's release chain does |
| Release proof | Acceptance test suite run against each environment after deploy | Playwright suite from P1-WP-06 to P1-WP-10 | Same tests, two environments |
| Cutover | DNS cutover with rollback plan (old records kept until the read-back passes) | Cloudflare custom-domain docs; Sengi P3-WP-03 | Old site can come back if the read-back fails |

---

## Acceptance Criteria

- [ ] `<release-dir>` is `ops/releases/`; the release record `ops/releases/release-1/record.md` names the SHA, the attempt
      records, the Cloudflare preflights and identity records, the Stage PASS manifest and its SHA-256, the checks run,
      the gate texts in `ops/releases/gates-<env>/`, and the production version ID. Each metric row links a committed,
      sanitized evidence file in `ops/releases/release-1/` (no tokens, no personal data).
- [ ] The Playwright suite and the live-verification skill pass on Stage for the release SHA (metric 6, Stage part).
- [ ] Viktor's written go for production is quoted with its date in `ops/releases/gates-production/` and in the record,
      relayed by the PAL session coordinator (metric 7).
- [ ] Production deploy of the same SHA; the apex is attached to `<worker-prod>`; if Cloudflare refuses the attach
      (error 100117), only the exact blocking record named in `<dns-baseline>` is removed and the removal is recorded with
      its rollback line; the other GitHub Pages records are removed only after the read-back passes; the www rule is on; GitHub Pages is switched off in the repo settings.
- [ ] Metric 1: Cloudflare serves the apex (response headers); all 16 pages answer 200; on home and the 11 challenge
      pages the video's `currentTime` advances after a click in a real browser.
- [ ] Metric 2: the 4 old addresses answer 301 to their targets; `/` answers 200; no page links to `#`.
- [ ] Metric 3: every booking button opens its Google Calendar page from the P1-WP-04 map.
- [x] (Met 2026-12-08, `ops/releases/release-1/analytics-round/production-380e02e/posthog-readback.txt`) Metric 4: the production PostHog project shows a page view and a booking click from a real browser, marked as
      internal test traffic, after Accept; no request before a choice.
- [ ] Metric 5: the P1-WP-08 network-log test and the P1-WP-09 canonical, sitemap and structured-data tests pass on
      production.
- [ ] Metric 6: the Playwright suite passes on production; the Search Console property for the apex exists and the
      sitemap is submitted (`<search-console>`); IndexNow is pinged after the read-back.
- [ ] The FAQ and breadcrumb markup passes the Rich Results Test by URL on production for home and 2 challenge pages.
- [ ] The PAL skill placeholders `<release-dir>`, `<search-console>` and the evidence-script part of
      `<release-scripts>` are filled and the skill version is bumped.

---

## Deliverables

| # | Deliverable | Description | Status |
|---|-------------|-------------|--------|
| 1 | Stage release | Stage PASS manifest for the release SHA | Done 2026-12-06: `stage-pass-manifest-b307f33.json`; one excluded test (Stage `booking_link_opened`), decision A |
| 2 | Production cutover | Apex on Cloudflare, GitHub Pages off | Done 2026-12-06 21:51:44 UTC; www 301, Pages off 21:53:45 UTC |
| 3 | Release record | `ops/releases/release-1/record.md` with all 7 metrics proven | In progress: production section written; analytics-on round done 2026-12-08 (production SHA 380e02e, Worker version 91568ecf), see the execution record |
| 4 | Search Console | Property and sitemap | Handed to "pal - website - search and AI discovery" at go-live; IndexNow done |
| 5 | Skill facts | `<release-dir>`, `<search-console>` filled | `<release-dir>` and evidence part done (deploy skill 1.1.3, then 1.1.8); `<search-console>` with the search session |

---

## Steps

### Step 11.1: Stage
Deploy the release SHA to Stage with `consulting-pal-website-deploy`; verify with
`consulting-pal-website-live-verification`; write the Stage PASS manifest.

### Step 11.2: Go
Send the Stage result to the PAL session coordinator; wait for Viktor's written go, relayed with his words.

### Step 11.3: Production and cutover
Before the cutover (handover from P1-WP-10): confirm one outside inbound mail to viktor@practical-ai-leadership.com after
18:53Z on 2026-12-06 (the nameserver move) in Gmail, and record it. Then deploy the same SHA; attach the apex (on error 100117 remove only the exact blocking record, recorded with its
rollback); read back; then remove the other GitHub Pages records and switch Pages off.

### Step 11.4: Proof
Run the live-verification skill on production; real-browser analytics check; Search Console; IndexNow; write the record.

**Validation:** every metric row in the record has its evidence file.

---

## Dependencies

- P1-WP-02 deploy and live-verification skills (done).
- P1-WP-04 to P1-WP-10 completed.
- Viktor's written go (relayed by the PAL session coordinator).

---

## Agent Feedback Loops

### Dependency Gate
All predecessor packages completed; `origin/main` equals the release SHA; no push between Stage and production.

### Verification Checkpoints
- Stage PASS manifest exists for the SHA before the go is asked.
- Read-back on production passes before the GitHub Pages records go.

### Iteration Protocol
N/A — binary pass/fail verification.

### Commit Milestones
Stage record; production record. Sanitized evidence per metric is committed in `ops/releases/release-1/`; large raw
run output stays outside the repo and the record names its path and SHA-256.

### Completion Gate
- [ ] Every acceptance criterion above is checked
- [ ] Full production run, not a sample
- [ ] All artifacts are committed and pushed

### Escalation Protocol
- Failed or partial production deploy: read the live site first, record the attempt as partial, keep the GitHub Pages
  records, tell the PAL session coordinator.
- Any push to `main` between Stage and production: redo Stage.

---

## Estimated Complexity
- Step 11.1: Medium
- Step 11.2: Low
- Step 11.3: Medium (DNS cutover)
- Step 11.4: Medium

## Execution Record

- 2026-12-08 (analytics-on round, SHA 380e02e). Production analytics are ON since 2026-12-08. Details are in
  `ops/releases/release-1/analytics-round/README.md`.
  - Stage PASS manifest: `ops/releases/release-1/analytics-round/stage-380e02e/stage-pass-manifest-380e02e.json`,
    SHA-256 `ec623c65f7dadc1af17ebcf6812e1e0beeea6a7d70fa506d696626d794d417b6`. Stage attempt
    `20261208T190205Z-5325` (Worker version 010e33d7): command checks 10/10; Playwright chrome 244, webkit 180, iphone
    159 passed; Stage PostHog read-back PASS.
  - Production go: Viktor, 2026-12-08 about 09:35 UTC, "Go when Stage passes" (`ops/releases/gates-production/written-go.txt`).
  - Production attempt `20261208T193219Z-22303`: Worker `pal-site-production` version
    `91568ecf-f178-4aa4-933e-6e6356351b2f`, uploaded about 19:32 UTC. Command checks 10/10.
  - The first try refused before the upload. The guard Lighthouse performance median was 88, below 90, under machine
    load. That try has no attempt record. The retry passed (median 90).
  - Metric 4 met: `$pageview` and `booking_link_opened` in PostHog project 389844 with `deployment = production` and
    `$internal_or_test_user = true`, 19:33:51 to 19:34:18 UTC (automation Chrome 9333).
  - Production Playwright and evidence finalize results: see `ops/releases/release-1/analytics-round/production-380e02e/`.
