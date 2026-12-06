# P1-WP-01: Plan, Cut and Final Page Addresses — Detailed Plan

## Parent

[Phase 1 Overview](../project_phases/P1_phase_overview.md)

## Children

P1-WP-06 to P1-WP-11 (detailed by this package).

---

## Overview

Viktor's rule for this phase: reuse what Sengi built for sengi.ai, "you don't need to invent anything". Sengi's website
work sits in its Phase 3 (Website), Phase 5 (Analytics) and Phase 10 (SEO) work packages, in `product/sengi-site/` and in
`ops/site/`. The PAL work packages P1-WP-06 to P1-WP-11 exist only as one-line rows. The page addresses in
[`docs/concept/2026-12-02_site-concept.md`](../concept/2026-12-02_site-concept.md) are drafts ("URLs are drafts"), but the
build, the redirects, the canonical URLs, the sitemap and the ask-your-AI prompts all need final addresses.

**Objective:** One reading pass over the Sengi sources produces (1) the final address list of the 16 pages, (2) the
reuse map (which Sengi file, script, test or work package each PAL package copies, and what changes), and (3) the
detailed files for P1-WP-06 to P1-WP-11.

**Out of Scope:** Building anything; copying skills (P1-WP-02); booking pages (P1-WP-04); German, Resources, blog and
post-launch SEO (deferred packages).

---

## Methods

| Sub-problem | Established method | Source | Why it fits |
|-------------|--------------------|--------|-------------|
| Reuse map | Software reuse inventory (component catalogue with adapt/replace decision) | Krueger, "Software Reuse", ACM Computing Surveys 1992 | Lists each Sengi asset once with its PAL adaptation; avoids a second design |
| Address scheme | Readable, stable, hierarchical URLs; one canonical per page | Google Search Central, "URL structure" and "Canonicalization" | Keeps redirects and canonicals simple; matches the breadcrumbs on the pages |
| Package cut | Work breakdown structure, 100% rule | PMI, Practice Standard for WBS | Every phase success metric maps to exactly one package |

---

## Acceptance Criteria

- [x] `docs/concept/2026-12-07_page-addresses.md` lists the final address of each of the 16 pages and the 301 target of
      each of the 4 old addresses (`/en/`, `/de/`, `/en/imprint/`, `/de/imprint/`); `/` is the home page; addresses
      match the breadcrumbs on the designed pages. (Done: the path follows the breadcrumb hierarchy; 3 slugs use the
      search term of the keyword research instead of the breadcrumb words, see the address list.)
- [x] `docs/concept/2026-12-07_sengi-reuse-map.md` names, for each of P1-WP-06 to P1-WP-11, the Sengi files, scripts,
      tests and work packages it copies, and what changes for PAL (names, domain, PostHog project, Cloudflare names, no
      approval window).
- [x] Detailed files exist for P1-WP-06 to P1-WP-11, each with acceptance criteria, evidence paths and dependencies, and
      each phase success metric maps to one of them.
- [x] The phase overview table and roadmap link the new files, and the roadmap validator passes.
- [x] Viktor approved the address list (it decides every public URL). (Done by delegation: Viktor answered "Use the
      best SEO practices."; the PAL session coordinator approved the list under that delegation.)

---

## Deliverables

| # | Deliverable | Description | Status |
|---|-------------|-------------|--------|
| 1 | Page address list | Final addresses and old-address redirects | Completed 2026-12-06 |
| 2 | Sengi reuse map | Per PAL package: what is copied and what changes | Completed 2026-12-06 |
| 3 | Detailed P1-WP-06 to P1-WP-11 | Work package files | Completed 2026-12-06 |

---

## Steps

### Step 01.1: Read the Sengi sources
Read `sengi/docs/project_phases/P3`, `P5`, `P10`, the work packages they link (at least P3-WP-03, P3-WP-17, P3-WP-18,
P5-WP-02, P5-WP-05, P5-WP-08, P10-WP-04, P10-WP-05, P10-WP-08, P10-WP-11), `product/sengi-site/` (Justfile, tests,
`cloudflare-deploy/`, consent and analytics code) and `ops/site/`. Run `/meta-local-evidence-search` for earlier
learnings on the sengi.ai launch.

### Step 01.2: Address list
Draft the address list from the breadcrumbs and the site concept, then ask for approval (Viktor in this tab; since
2026-12-06 questions go to the PAL session coordinator).

### Step 01.3: Reuse map and package files
Write the reuse map, then the six package files with `/project-workflow-work-package`.

**Validation:** roadmap validator passes; every phase metric is covered once.

---

## Dependencies

- None. Sengi sources are read-only inputs.

---

## Agent Feedback Loops

**Verification:** each package file names its Sengi source and its evidence path; the address list has 16 + 4 rows.

**Commit:** commit the three deliverables in this worktree (explicit paths). Push only on Viktor's word.

**Completion gate:**
- [x] Every acceptance criterion above is checked
- [x] Viktor's approval of the address list is quoted with its date
- [x] All artifacts are durably recorded; authorized commits are complete

---

## Estimated Complexity
- Step 01.1: Medium (many Sengi files, but read-only)
- Step 01.2: Low
- Step 01.3: Medium (six packages)

---

## Execution Record (2026-12-06)

**Status:** Completed 2026-12-06.

**Deliverables**

- Address list: [`docs/concept/2026-12-07_page-addresses.md`](../concept/2026-12-07_page-addresses.md) (16 pages +
  4 old addresses).
- Reuse map: [`docs/concept/2026-12-07_sengi-reuse-map.md`](../concept/2026-12-07_sengi-reuse-map.md) (every cited Sengi
  path checked to exist: 116 paths, 0 missing).
- Work packages: [P1-WP-06](p1_wp_06_site_stack_and_page_build_detailed.md),
  [P1-WP-07](p1_wp_07_analytics_and_consent_detailed.md),
  [P1-WP-08](p1_wp_08_legal_pages_and_privacy_check_detailed.md), [P1-WP-09](p1_wp_09_seo_basics_detailed.md),
  [P1-WP-10](p1_wp_10_cloudflare_dns_and_redirects_detailed.md),
  [P1-WP-11](p1_wp_11_release_1_test_go_and_cutover_detailed.md).
- Phase overview: table links, roadmap and key learnings updated; roadmap validator `validate_phase_roadmap.py`: PASS.

**Approval of the address list**

- Viktor, 2026-12-06, asked to pick one of three address lists: "Use the best SEO practices."
- The PAL session coordinator decided under that delegation on 2026-12-06: "APPROVED as proposed" (16 addresses with a
  closing slash, the `/challenges/` hub, the 301s for `/en/`, `/de/` and the imprint pages; the build replaces the 8
  draft prompt addresses).

**Other decisions recorded here**

- Consent storage (PAL session coordinator, 2026-12-06): option "browser only". Viktor's "same as sengi.ai" covers what
  the visitor sees (banner, opt-in, PostHog off until yes, wording). No relay Worker in release 1. Deferred: stored
  consent record = add with the first form. Viktor can reverse it.
- Places in the repo (this package): site in `site/`, release scripts in `ops/scripts/`, release records in
  `ops/releases/`, analytics contracts in `site/analytics/`, video files in `site/public/videos/<film>/` with the folder and file
  names of `docs/concept/demos/page-map.md` (12 MP4 files and posters; the storage place P1-WP-05 waits for; P1-WP-06
  copies them).
- Order: the zone moves to Cloudflare first (P1-WP-10), because Access, the Stage host and the analytics proxy need it;
  the GitHub Pages records stay until the cutover (P1-WP-11).
- Stage gets its own PostHog project, as on sengi.ai, so Stage traffic never counts in production data; the phase's
  "one new project" is the production project.

**Phase metric owners**

Each clause of a phase success metric has one owner for the build and Stage proof and P1-WP-11 for the production proof.

| Metric | Clause | Build and Stage owner | Production proof |
|---|---|---|---|
| 1 | Served by Cloudflare | P1-WP-10 | P1-WP-11 |
| 1 | 16 pages answer 200 at their addresses | P1-WP-06 | P1-WP-11 |
| 1 | Video plays after a click (12 pages) | P1-WP-06 | P1-WP-11 |
| 2 | 4 old addresses answer 301 | P1-WP-10 | P1-WP-11 |
| 2 | `/` answers 200 with the new home | P1-WP-06 | P1-WP-11 |
| 2 | No page links to `#` | P1-WP-06 | P1-WP-11 |
| 3 | Booking buttons open their booking pages | P1-WP-06 (map from P1-WP-04) | P1-WP-11 |
| 4 | Page view and booking click in PostHog, internal, consent as sengi.ai | P1-WP-07 | P1-WP-11 |
| 5 | Imprint and privacy name every third party (network log) | P1-WP-08 | P1-WP-11 |
| 5 | Canonical, sitemap, FAQ and breadcrumb structured data | P1-WP-09 | P1-WP-11 |
| 6 | Playwright suite on Stage and production | P1-WP-06 (suite), P1-WP-07 to P1-WP-10 (their tests) | P1-WP-11 |
| 6 | Sitemap submitted in Search Console | — | P1-WP-11 |
| 7 | Viktor's written go recorded | — | P1-WP-11 |

**Skill placeholders:** `<page-addresses>` (owned by this package) is filled in
`consulting-pal-website-deploy/references/pal-site-facts.md` (skill 1.0.2, agent-skills-private 2cbd06a5); every other placeholder is a deliverable of its owning
package (P1-WP-06 to P1-WP-11).
