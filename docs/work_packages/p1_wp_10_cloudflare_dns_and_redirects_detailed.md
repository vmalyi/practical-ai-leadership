# P1-WP-10: Cloudflare, DNS Move and Redirects — Detailed Plan

## Parent

[Phase 1 Overview](../project_phases/P1_phase_overview.md)

## Children

None currently.

---

## Overview

practical-ai-leadership.com has its nameservers at the registrar, serves the old site from GitHub Pages and carries
Google Workspace mail. Stage behind Cloudflare Access, a Stage subdomain, the analytics proxy and the Search Console DNS
record all need the zone on Cloudflare. So the nameserver move comes first, with the GitHub Pages records copied
unchanged; the old site stays live until the cutover in P1-WP-11.

Sengi's release tooling (`ops/site/scripts/`, the Cloudflare CLI wrapper, `cloudflare-deploy/`) is the model. The PAL
deploy skill (`consulting-pal-website-deploy`, P1-WP-02) lists what the port must keep and what it must remove: keep the
clean-tree, exact-SHA, Stage-PASS, written-go and one-token-per-environment guards and the attempt record; remove the
approval window, the key touch, the approval Worker, 1Password and the form relay. Sengi's site Stage is public with
`noindex`; Access on Stage is new for PAL.

**Objective:** The zone runs on Cloudflare with every mail record intact; Stage deploys through the ported release
scripts to an Access-protected Stage host; the redirect map and the www rule are ready for the production cutover.

**Out of Scope:** the production deploy and cutover, and switching GitHub Pages off (P1-WP-11); site content.

Reuse source: [`2026-12-07_sengi-reuse-map.md`](../concept/2026-12-07_sengi-reuse-map.md), section P1-WP-10.

---

## Methods

| Sub-problem | Established method | Source | Why it fits |
|-------------|--------------------|--------|-------------|
| DNS move | Zone migration with a full record inventory and before/after diff | Cloudflare docs, "Change your nameservers (full setup)"; Sengi P3-WP-03 cutover | Mail and the old site keep working during the move |
| Stage protection | Zero-trust access policy plus service token for automation | Cloudflare Access docs, "Service tokens" | Viktor signs in; tests pass with a token |
| Redirects | Static `_redirects` 301 rules; zone redirect rule www → apex | Cloudflare Workers static assets docs; sengi.ai `public/_redirects` | Same format Sengi tests locally |
| Release guards | Port of Sengi's guard chain (attempt record, preflight, identity record, Stage PASS manifest with SHA-256, gate texts) | sengi `ops/site/scripts/`; PAL deploy skill port checklist | Proven chain; only the approval part goes |

---

## Acceptance Criteria

- [ ] `<dns-baseline>`: every DNS record of the domain is exported before the move and stored outside the public repo
      (path recorded); the mail records (MX, SPF, DKIM, DMARC, site-verification TXT) are listed by name.
- [ ] The zone is on Cloudflare after Viktor's nameserver change at the registrar (founder step, asked through the PAL
      session coordinator). A before/after diff shows every record unchanged, including the GitHub Pages records.
- [ ] Mail check after the move: a test mail to and from viktor@practical-ai-leadership.com arrives; the result is in the
      execution record.
- [ ] Cloudflare managed `robots.txt` and bot-preference settings are checked so they do not add rules the site did not
      write.
- [ ] A Stage Worker (`<worker-stage>`) serves the `site/` build on `<stage-host>` (proposed
      `staging.practical-ai-leadership.com`); `workersDev` and preview URLs are off.
- [ ] Cloudflare Access protects `<stage-host>`: an unauthenticated request gets the Access login; Viktor's account and a
      service token pass. Test tools send the token headers only to the Stage origin (`<stage-access>`).
- [ ] The release scripts are ported to `ops/scripts/` and meet every item of the port checklist in
      `consulting-pal-website-deploy/references/website-deployment.md`; their tests run through real git in a linked
      worktree, as the monorepo rule asks.
- [ ] Each environment has its own Cloudflare token; the production run refuses the Stage token and the Stage run
      refuses the production token (`<cf-token-stage>`, `<cf-token-prod>`, `<cf-cli>`).
- [ ] `site/public/_redirects` holds the 4 old addresses with and without the closing `/` (`<redirect-map>`, from the
      address list); on Stage each answers 301 to its target.
- [ ] The www host decision is recorded (`<www-host>`: zone redirect rule www → apex, keeping path and query, as on
      sengi.ai) and the rule is prepared for the cutover.
- [ ] The production Worker (`<worker-prod>`) config exists; it is not attached to the apex before P1-WP-11.
- [ ] The PAL skill placeholders `<www-host>`, `<cf-account>`, `<worker-stage>`, `<worker-prod>`, `<stage-host>`,
      `<stage-access>`, `<cf-cli>`, `<cf-token-stage>`, `<cf-token-prod>`, `<dns-baseline>`, `<redirect-map>` and
      `<release-scripts>` are filled and the skill version is bumped.

---

## Deliverables

| # | Deliverable | Description | Status |
|---|-------------|-------------|--------|
| 1 | Zone on Cloudflare | Nameserver move with record diff and mail check | Pending |
| 2 | Stage | Stage Worker, host and Access with service token | Pending |
| 3 | Release scripts | Ported guard chain, CLI wrapper, tokens per environment, tests | Pending |
| 4 | Redirects | `_redirects`, www rule prepared | Pending |
| 5 | Skill facts | Placeholders above filled | Pending |

---

## Steps

### Step 10.1: DNS inventory and zone move
Export all records; add the zone in the Cloudflare account; check the imported records against the export; ask for the
founder step; diff after the move; mail check.

### Step 10.2: Stage and Access
Create the Stage Worker config from `cloudflare-deploy/`; attach `<stage-host>`; add the Access application and service
token.

### Step 10.3: Release scripts
Port the Sengi scripts with the port checklist; write their tests; run a Stage deploy of the current `site/` build
through the PAL deploy skill.

### Step 10.4: Redirects
Write `_redirects`; test locally with `serve_static.py` and on Stage; prepare the www rule.

**Validation:** Stage deploy completes with an attempt record and a Stage PASS manifest; Access and redirects proven by
the live-verification skill on Stage.

---

## Dependencies

- P1-WP-06: a `site/` build to deploy (Step 10.3 only; Steps 10.1 and 10.2 can start at once).
- P1-WP-02: the PAL deploy and live-verification skills (done).
- Founder step: nameserver change at the registrar.

---

## Agent Feedback Loops

### Dependency Gate
DNS export saved before any zone change. Founder step confirmed by the PAL session coordinator with Viktor's words.

### Verification Checkpoints
- Record diff before/after the move: no change.
- Mail check passes within 1 hour of the move.
- Stage: unauthenticated request blocked; service token passes; 4 redirects answer 301.

### Iteration Protocol
N/A — binary pass/fail verification.

### Commit Milestones
Cloudflare config and scripts; redirects; execution record. Stage deploys only in a lane the PAL session coordinator
grants.

### Completion Gate
- [ ] Every acceptance criterion above is checked
- [ ] No mail record changed (diff saved)
- [ ] All artifacts are committed; any authorized push is complete

### Escalation Protocol
- A record differs after the move, or mail fails: stop, restore the record from the export, tell the PAL session
  coordinator at once.
- Cloudflare error 100117 on a custom domain: remove only the exact blocking record named in the export, as in Sengi
  P3-WP-03.

---

## Estimated Complexity
- Step 10.1: Medium (founder step, mail risk)
- Step 10.2: Low
- Step 10.3: High (guard chain port and tests)
- Step 10.4: Low
