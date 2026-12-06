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

- [x] The final skill list is recorded in this file with a reason for each copied or skipped Sengi skill.
- [x] `consulting-pal-website-deploy` and `consulting-pal-website-live-verification` exist; the deploy skill releases
      Stage freely and production only after Viktor's written go, with no approval window and no key touch.
- [x] Every other copied skill exists with its PAL name and description.
- [x] A grep for `sengi`, `Sengi`, `sengi.ai`, `sengi-site`, `SENGI_` over the new skills returns only intended
      references (for example "built like sengi.ai"), each listed in this file.
- [x] Each new skill passes the repo's skill checks (frontmatter, version, links) and is installed per the repo's
      setup; the skills repo commit is pushed (repo rule: direct push to main allowed).
- [x] Skills that depend on facts set later (Cloudflare names, PostHog project, page addresses) mark them as
      placeholders that P1-WP-07, P1-WP-10 and P1-WP-01 fill, not invented values.

---

## Deliverables

| # | Deliverable | Description | Status |
|---|-------------|-------------|--------|
| 1 | Release skills | Deploy and live verification for the PAL website | Completed 2026-12-06 |
| 2 | Growth skills | Search visibility, directories, blog, testimonials (per final list) | Completed 2026-12-06 |
| 3 | Substitution table and leftover report | In this file | Completed 2026-12-06 |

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

## Results (2026-12-06)

**Status:** Completed 2026-12-06. Skills repo `vmalyi/agent-skills-private`: verbatim copy `c5761756`, adapted
skills 1.0.0 `c3f9e55f`, fixes 1.0.1 `aa4d8d8f` (pushed to main, installed with `setup.sh`). Validation: frontmatter parse and name match, every
relative link resolves, `blur_regions.py --help` runs, leftover grep below, and one independent dry read of the deploy
skill (16 findings; fixed in 1.0.0 and 1.0.1: script copy list, token separation, gate-text location, new Stage round
after a new SHA, preflight after a partial upload, DNS guard allowlist, mail byte check, no Stage founder gate,
placeholder owners). A self-review of the other three skills fixed the title-suffix rule (the PAL SEO pass uses none),
the `robots.txt` claim, the coordinator lane rule and the local-gate order.

**Open for P1-WP-15:** `personal-brand-article-writing/references/answer-pages.md`, which the blog skill uses for
drafting, still names sengi.ai paths and Sengi brand rules. The blog skill says to use it for the method only.
Growth skills: search visibility and blog only; directories and testimonials were skipped by Viktor.

### Final skill list

| Sengi skill | Decision | Reason |
|---|---|---|
| `sengi-ai-deploy` (website part) | Copied as `consulting-pal-website-deploy` 1.0.0 | Release 1 needs it (P1-WP-11). MCP product parts dropped. |
| `sengi-ai-live-verification` (website part) | Copied as `consulting-pal-website-live-verification` 1.0.0 | Release 1 needs it. Checks mapped to the Phase 1 success metrics 1 to 7. |
| `sengi-ai-search-visibility` | Copied as `consulting-pal-website-search-visibility` 1.0.0 | P1-WP-09, P1-WP-11, P1-WP-12, P1-WP-14 |
| `sengi-ai-blog-article-orchestrator` | Copied as `consulting-pal-website-blog-article` 1.0.0 | P1-WP-15. Stops after Gate 1 until the blog exists. |
| `sengi-ai-website-testimonial-publish` | Skipped | Viktor, 2026-12-06: "Skip the skill for now". Sengi reads consent from its product database; PAL has none. |
| `sengi-ai-directory-publish` | Skipped | Viktor, 2026-12-06: "Skip it". The Sengi skill only publishes to the MCP Registry and plugin directories; PAL has neither. P1-WP-14 decides PAL directories. |
| `sengi-ai-implementation-orchestrator` | Skipped (decided in this package) | Its content is Sengi-only: engine evals, data-boundary gate, MCP push preflight, Codex handovers. PAL build packages run through `project-workflow-execution` and the PAL deploy and verification skills. |

### Substitution table (Sengi → PAL)

| Sengi term | PAL term |
|---|---|
| `sengi.ai`, `staging.sengi.ai` | `practical-ai-leadership.com`, `<stage-host>` |
| Two Workers: `sengi-site-*` and `sengi-form-relay-*` | One Worker `<worker-stage>` / `<worker-prod>`; no form relay in release 1 |
| `product/sengi-site`, `ops/site` in the Sengi project | `<site-dir>`, `<release-scripts>` in the PAL repo |
| `ops/infra/cf-cli/cf.sh`, Stage token in `~/.config/sengi/operator.env` | `<cf-cli>`, `<cf-token-stage>` |
| Production token from the approval Worker (key touch or night window, `SENGI_APPROVAL_WINDOW`) | `<cf-token-prod>`, no approval Worker; production gate = Viktor's written go |
| `SENGI_*` release variables, `~/.config/sengi/site-releases/` | `<release-scripts>` variables, `<release-dir>` |
| The Sengi PostHog projects (Stage and production), the Sengi analytics proxy and the Sengi dashboard | `<posthog-project>` (new EU projects; the old PostHog project is never used) |
| Sengi link tagging (`just link`) | `<link-tagging>` |
| IndexNow key `fa3946…`, `just indexnow` | `<seo-files>` |
| Search Console property `https://sengi.ai/` | `<search-console>` |
| Form submission and mailbox proof | Booking-link, video-play and third-party network checks |
| Namecheap parking record replacement | GitHub Pages records in `<dns-baseline>`, removed only on Viktor's go |
| Blog-only release straight to production | Not copied; every blog change goes Stage, then production on the written go, until P1-WP-15 decides |
| "free longlist" link in LinkedIn articles | One next step Viktor picks at Gate 1 |

### Script and reference disposition

| Sengi file | Decision |
|---|---|
| `sengi-ai-deploy/references/website-deployment.md`, `release-impact.md` | Adapted |
| `sengi-ai-deploy/references/mcp-deployment.md`, `deploy-verification.md`, `self-service-signup-release.md`, `scripts/check_deploy_log.sh` | Cut (MCP product) |
| `sengi-ai-deploy/scripts/website-release/` (`site_release.sh`, `matrix.mjs`, `cf_snapshot.py`, `assemble.mjs`) | Deferred: the PAL release scripts live in the PAL repo (P1-WP-10, P1-WP-11); the deploy skill holds a port checklist for them |
| `sengi-ai-live-verification/references/website-verification.md` | Adapted |
| Other `sengi-ai-live-verification` references, tests and assets | Cut (MCP product) |
| `sengi-ai-search-visibility` references (4) | Adapted |
| `sengi-ai-blog-article-orchestrator` `internal-links.md`, `linkedin-version.md`, `screenshots.md`, `scripts/blur_regions.py` | Adapted (script copied unchanged) |
| `series-mode.md`, `comparison-articles.md`, `competitor-facts-files.md` | Cut: Sengi product comparisons; add back when the PAL blog needs a series or a comparison |

### Placeholders for later packages

One list in `consulting-pal-website-deploy/references/pal-site-facts.md`; the other skills link to it.

| Filled by | Placeholders |
|---|---|
| P1-WP-01 | `<page-addresses>` |
| P1-WP-04 | `<booking-map>` |
| P1-WP-05 | `<video-map>` |
| P1-WP-06 | `<site-dir>`, `<site-checks>` |
| P1-WP-07 | `<posthog-project>`, `<link-tagging>` |
| P1-WP-08 | `<third-parties>` |
| P1-WP-09 | `<seo-files>` |
| P1-WP-10 | `<www-host>`, `<cf-account>`, `<worker-stage>`, `<worker-prod>`, `<stage-host>`, `<stage-access>`, `<cf-cli>`, `<cf-token-stage>`, `<cf-token-prod>`, `<dns-baseline>`, `<redirect-map>`, `<release-scripts>` (with P1-WP-11) |
| P1-WP-11 | `<release-dir>`, `<search-console>` |
| P1-WP-12 | `<locales>` |
| P1-WP-14 | `<bing-brave>`, `<ai-answer-check>` |
| P1-WP-15 | `<blog-paths>` |

P1-WP-10 and P1-WP-11 must meet the port checklist in `consulting-pal-website-deploy/references/website-deployment.md`
("Port checklist for the PAL release scripts"): no approval-window or key-touch code, written-go and Stage-PASS gates
kept, no form relay, no Sengi values. The skills also assume the PAL copy keeps Sengi's evidence chain: attempt
record, preflight, Cloudflare identity record, Stage `PASS` manifest with its SHA-256, and gate texts in
`<release-dir>/gates-<env>/<gate id>.txt`.

### Leftover report

Grep over the 4 new skills for `sengi`, `Sengi`, `sengi.ai`, `sengi-site`, `SENGI_`, the Sengi PostHog IDs,
`hedgehog`, the IndexNow key, `~/.config/sengi`, Sengi package IDs, `relay`, `MCP`, `D1`, `longlist`, `recruiter`.
Every hit is intended and in one of these groups:

1. **Model pointer:** "the model is `sengi-ai-…`", "as on sengi.ai", "proven on sengi.ai" (all 4 skills).
2. **Exclusion in the description:** "Not for sengi.ai (use `sengi-ai-…`)" (all 4 skills).
3. **Guard:** "never use a Sengi credential, token, PostHog project…" (deploy `SKILL.md`; facts file; verification
   step 4; measurement).
4. **Port checklist:** names the Sengi tooling to copy (`ops/site/scripts/`, the Sengi skill's `scripts/website-release/`)
   and the Sengi items the copy must remove or re-point (`SENGI_APPROVAL_*`, `cf_token.sh`, `sengi-site*`, `hedgehog.*`,
   `~/.config/sengi`, form relay, MCP analytics-link, the 24-hour settings guard, `verify_config.py` version pin)
   (`website-deployment.md`).
5. **Provenance of Viktor's rules** set first for sengi.ai (dates, LinkedIn, links, screenshots, languages).
6. **Reused Sengi tool:** `ops/search-visibility/search_console_cdp.mjs` and `prompt_check.py` in the Sengi project
   (indexing, measurement).
7. **"no form relay"** statements (facts file, deploy, website runbook) and "the PostHog MCP" (the PostHog connector).

---

## Dependencies

- None to start. Placeholders get filled when P1-WP-01, P1-WP-07 and P1-WP-10 finish.

---

## Agent Feedback Loops

**Verification:** leftover grep is clean; repo checks pass.

**Commit:** skills repo: commit and push to main (allowed by its rules, no Co-Authored-By). This repo: commit the updated
work package file.

**Completion gate:**
- [x] Every acceptance criterion above is checked
- [x] Placeholders are listed with the package that fills them
- [x] All artifacts are durably recorded; authorized commits are complete

---

## Estimated Complexity
- Step 02.1: Medium
- Step 02.2: Medium (deploy logic must lose the approval gate cleanly)
- Step 02.3: Medium
