# P1-WP-02: PAL Website Skills From the Sengi Website Skills — Detailed Plan

## Parent

[Phase 1 Overview](../project_phases/P1_phase_overview.md)

## Children

None currently.

---

## Overview

Viktor (2026-12-06): "Sengi has a ton of skills for the Sengi website. Please copy those skills … specifically for the
PAL website … everything needs to be swapped for the PAL website." Sengi's website skills in
`/Users/viktormalyi/projects/agent-skills-private/skills/`:

| Sengi skill | PAL skill (proposed) | Needed for |
|---|---|---|
| `sengi-ai-deploy` (website part only) | `consulting-pal-website-deploy` | Release 1 (P1-WP-11) |
| `sengi-ai-live-verification` (website part only) | `consulting-pal-website-live-verification` | Release 1 (P1-WP-11) |
| `sengi-ai-search-visibility` | `consulting-pal-website-search-visibility` | P1-WP-09, P1-WP-14 |
| `sengi-ai-blog-article-orchestrator` | `consulting-pal-website-blog-article` | P1-WP-15 |
| `sengi-ai-website-testimonial-publish` | `consulting-pal-website-testimonial-publish` | after release 1 |
| `sengi-ai-directory-publish` | `consulting-pal-website-directory-publish` | P1-WP-14 |
| `sengi-ai-implementation-orchestrator` (package end to end) | decide in Step 02.1 | all build packages |

**Objective:** PAL website skills exist in the skills repo, copied from the Sengi skills, with every Sengi name, domain,
path, account and gate swapped for PAL, and no Sengi-only machinery left (MCP product, Stage D1, approval Worker, key
touch).

**Out of Scope:** Changing the Sengi skills; skills for the MCP product side of Sengi; running any deploy.

---

## Methods

| Sub-problem | Established method | Source | Why it fits |
|-------------|--------------------|--------|-------------|
| Copy and adapt | Clone-and-own with a substitution table, then review the diff | Dubinsky et al., "An Exploratory Study of Cloning in Industrial Software Product Lines", CSMR 2013 | The PAL skills must diverge (no key gate); a shared base would couple two businesses |
| Leftover detection | Pattern search for every Sengi identifier (grep over a term list) | Standard static check | Proves no `sengi`, `sengi.ai`, Sengi paths or accounts remain unless intended |
| Skill quality | The repo's skill-development rules and checks | `skill-development` skill, repo AGENTS.md | Same validation as every other skill in the repo |

---

## Acceptance Criteria

- [ ] The final skill list is recorded in this file with a reason for each copied or skipped Sengi skill.
- [ ] `consulting-pal-website-deploy` and `consulting-pal-website-live-verification` exist; the deploy skill releases
      Stage freely and production only after Viktor's written go, with no approval window and no key touch.
- [ ] Every other copied skill exists with its PAL name and description.
- [ ] A grep for `sengi`, `Sengi`, `sengi.ai`, `sengi-site`, `SENGI_` over the new skills returns only intended
      references (for example "built like sengi.ai"), each listed in this file.
- [ ] Each new skill passes the repo's skill checks (frontmatter, version, links) and is installed per the repo's
      setup; the skills repo commit is pushed (repo rule: direct push to main allowed).
- [ ] Skills that depend on facts set later (Cloudflare names, PostHog project, page addresses) mark them as
      placeholders that P1-WP-07, P1-WP-10 and P1-WP-01 fill, not invented values.

---

## Deliverables

| # | Deliverable | Description | Status |
|---|-------------|-------------|--------|
| 1 | Release skills | Deploy and live verification for the PAL website | Pending |
| 2 | Growth skills | Search visibility, directories, blog, testimonials (per final list) | Pending |
| 3 | Substitution table and leftover report | In this file | Pending |

---

## Steps

### Step 02.1: Final list and substitution table
Read each Sengi skill and its references. Fix the list; write the table (Sengi term → PAL term) including domain,
repo path, Cloudflare names, PostHog project, email sender, approval gate, Search Console property.

### Step 02.2: Copy the release skills first
Create the deploy and live-verification skills with `/skill-development`; drop the MCP product parts.

### Step 02.3: Copy the growth skills
Same method for the remaining skills.

**Validation:** leftover grep; repo skill checks; one dry read-through of each skill's main flow.

---

## Dependencies

- None to start. Placeholders get filled when P1-WP-01, P1-WP-07 and P1-WP-10 finish.

---

## Agent Feedback Loops

**Verification:** leftover grep is clean; repo checks pass.

**Commit:** skills repo: commit and push to main (allowed by its rules, no Co-Authored-By). This repo: commit the updated
work package file.

**Completion gate:**
- [ ] Every acceptance criterion above is checked
- [ ] Placeholders are listed with the package that fills them
- [ ] All artifacts are durably recorded; authorized commits are complete

---

## Estimated Complexity
- Step 02.1: Medium
- Step 02.2: Medium (deploy logic must lose the approval gate cleanly)
- Step 02.3: Medium
