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

- [ ] `docs/concept/2026-12-07_page-addresses.md` lists the final address of each of the 16 pages and the 301 target of
      each of the 4 old addresses (`/en/`, `/de/`, `/en/imprint/`, `/de/imprint/`); `/` is the home page; addresses
      match the breadcrumbs on the designed pages.
- [ ] `docs/concept/2026-12-07_sengi-reuse-map.md` names, for each of P1-WP-06 to P1-WP-11, the Sengi files, scripts,
      tests and work packages it copies, and what changes for PAL (names, domain, PostHog project, Cloudflare names, no
      approval window).
- [ ] Detailed files exist for P1-WP-06 to P1-WP-11, each with acceptance criteria, evidence paths and dependencies, and
      each phase success metric maps to one of them.
- [ ] The phase overview table and roadmap link the new files, and the roadmap validator passes.
- [ ] Viktor approved the address list (it decides every public URL).

---

## Deliverables

| # | Deliverable | Description | Status |
|---|-------------|-------------|--------|
| 1 | Page address list | Final addresses and old-address redirects | Pending |
| 2 | Sengi reuse map | Per PAL package: what is copied and what changes | Pending |
| 3 | Detailed P1-WP-06 to P1-WP-11 | Work package files | Pending |

---

## Steps

### Step 01.1: Read the Sengi sources
Read `sengi/docs/project_phases/P3`, `P5`, `P10`, the work packages they link (at least P3-WP-03, P3-WP-17, P3-WP-18,
P5-WP-02, P5-WP-05, P5-WP-08, P10-WP-04, P10-WP-05, P10-WP-08, P10-WP-11), `product/sengi-site/` (Justfile, tests,
`cloudflare-deploy/`, consent and analytics code) and `ops/site/`. Run `/meta-local-evidence-search` for earlier
learnings on the sengi.ai launch.

### Step 01.2: Address list
Draft the address list from the breadcrumbs and the site concept, then ask Viktor (through the coordinator) to approve it.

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
- [ ] Every acceptance criterion above is checked
- [ ] Viktor's approval of the address list is quoted with its date
- [ ] All artifacts are durably recorded; authorized commits are complete

---

## Estimated Complexity
- Step 01.1: Medium (many Sengi files, but read-only)
- Step 01.2: Low
- Step 01.3: Medium (six packages)
