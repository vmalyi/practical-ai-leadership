# P1-WP-10: Cloudflare, DNS Move and Redirects — Detailed Plan

## Parent

[Phase 1 Overview](../project_phases/P1_phase_overview.md)

## Children

None currently.

---

## Overview

practical-ai-leadership.com has its nameservers at the registrar, serves the old site from GitHub Pages and carries
Google Workspace mail. A Stage subdomain, the analytics proxy and the Search Console DNS
record all need the zone on Cloudflare. So the nameserver move comes first, with the GitHub Pages records copied
unchanged; the old site stays live until the cutover in P1-WP-11.

Sengi's release tooling (`ops/site/scripts/`, the Cloudflare CLI wrapper, `cloudflare-deploy/`) is the model. The PAL
deploy skill (`consulting-pal-website-deploy`, P1-WP-02) lists what the port must keep and what it must remove: keep the
clean-tree, exact-SHA, Stage-PASS, written-go and one-token-per-environment guards and the attempt record; remove the
approval window, the key touch, the approval Worker, 1Password and the form relay. Sengi's site Stage is public with
`noindex`. PAL Stage was first built behind Cloudflare Access; Viktor removed that login on 2026-12-06 (see the Stage Access note below).

**Objective:** The zone runs on Cloudflare with every mail record intact; Stage deploys through the ported release
scripts to a Stage host with no login (kept out of search engines by `noindex` and `robots.txt`); the redirect map and the www rule are ready for the production cutover.

**Out of Scope:** the production deploy and cutover, and switching GitHub Pages off (P1-WP-11); site content.

Reuse source: [`2026-12-07_sengi-reuse-map.md`](../concept/2026-12-07_sengi-reuse-map.md), section P1-WP-10.

---

## Methods

| Sub-problem | Established method | Source | Why it fits |
|-------------|--------------------|--------|-------------|
| DNS move | Zone migration with a full record inventory and before/after diff | Cloudflare docs, "Change your nameservers (full setup)"; Sengi P3-WP-03 cutover | Mail and the old site keep working during the move |
| Stage protection | Originally an Access policy plus service token; removed 2026-12-06 by Viktor. Now the `noindex` header only; robots.txt equals production's | Sengi Stage is public with `noindex` | Stage answers without a login and stays out of search engines |
| Redirects | Static `_redirects` 301 rules; zone redirect rule www → apex | Cloudflare Workers static assets docs; sengi.ai `public/_redirects` | Same format Sengi tests locally |
| Release guards | Port of Sengi's guard chain (attempt record, preflight, identity record, Stage PASS manifest with SHA-256, gate texts) | sengi `ops/site/scripts/`; PAL deploy skill port checklist | Proven chain; only the approval part goes |

---

## Acceptance Criteria

- [x] `<dns-baseline>`: every DNS record of the domain is exported before the move and stored outside the public repo
      (path recorded); the mail records (MX, SPF, DKIM, DMARC, site-verification TXT) are listed by name.
- [x] Before the nameserver change: the registrar shows whether a DS record (DNSSEC) exists, and the plan handles it
      as the Cloudflare nameserver docs say; the imported GitHub Pages and mail records are set to DNS only (not
      proxied), checked against the Cloudflare and GitHub Pages docs.
- [x] The zone is on Cloudflare after Viktor's nameserver change at the registrar (founder step, asked through the PAL
      session coordinator). A before/after diff shows every record unchanged, including the GitHub Pages records.
- [x] Mail check after the move (outside inbound mail moved to P1-WP-11 Step 11.3 by the PAL session coordinator): a test mail to and from viktor@practical-ai-leadership.com arrives; the result is in the
      execution record.
- [x] Cloudflare managed `robots.txt` and bot-preference settings are checked so they do not add rules the site did not
      write.
- [x] A Stage Worker (`<worker-stage>`) serves the `site/` build on `<stage-host>` (proposed
      `staging.practical-ai-leadership.com`); `workersDev` and preview URLs are off.
- [x] (Changed 2026-12-06) `<stage-host>` has no Access login. Every answer carries `X-Robots-Tag: noindex, nofollow` and
      `robots.txt` equals production's (allows crawling, names the sitemap). History: Access first protected the host (`<stage-access>`); Viktor removed it.
- [x] The release scripts are ported to `ops/scripts/`; their tests run through real git in a linked worktree, as the
      monorepo rule asks. Each item of the port checklist in
      `consulting-pal-website-deploy/references/website-deployment.md` is checked on its own:
  - [x] no approval window, no key touch, no approval Worker, no 1Password or Touch ID path;
  - [x] production refuses to run without the written-go gate text and the Stage PASS manifest;
  - [x] no `SENGI_*` variable, Sengi Worker name, Sengi host, proxy, PostHog ID or `~/.config/sengi` path is left;
  - [x] the form relay, the MCP analytics-link prerequisite, the tutorial-voice check and the form-email step are
        removed, not stubbed;
  - [x] production refuses the Stage token and Stage refuses the production token;
  - [x] the PostHog release-settings freshness guard reads the PAL settings file, or is removed with a written reason;
  - [ ] the site version pin is kept and covered by `just check`, or removed with a written reason; (open: handed to
        P1-WP-06/P1-WP-11, see `ops/README.md`)
  - [x] the DNS guard accepts only the exact GitHub Pages records from `<dns-baseline>` as replaceable;
  - [ ] the release checks cover the phase success metrics. (open: P1-WP-11 sets the release check list; Stage PASS
        manifest of 443b711 covers redirects, headers, Access and page status; the Access part is obsolete since 2026-12-06)
- [x] The evidence chain is kept: each Stage deploy writes an attempt record, a Cloudflare preflight, a Cloudflare
      identity record and, after the checks, a PASS manifest with its SHA-256; gate texts live in
      `ops/releases/gates-<env>/` (`<release-dir>` is `ops/releases/`, set in P1-WP-01).
- [x] Each environment has its own Cloudflare token; the production run refuses the Stage token and the Stage run
      refuses the production token (`<cf-token-stage>`, `<cf-token-prod>`, `<cf-cli>`).
- [x] `site/public/_redirects` holds the 4 old addresses with and without the closing `/` (`<redirect-map>`, from the
      address list); a Playwright redirect test covers all 8 forms and `/` (200); it passes on Stage and runs again on
      production in P1-WP-11.
- [x] Stage responses come from Cloudflare (response headers checked and saved).
- [x] The www host decision is recorded (`<www-host>`: zone redirect rule www → apex, keeping path and query, as on
      sengi.ai) and the rule is prepared for the cutover.
- [x] The production Worker (`<worker-prod>`) config exists; it is not attached to the apex before P1-WP-11.
- [x] The PAL skill placeholders `<www-host>`, `<cf-account>`, `<worker-stage>`, `<worker-prod>`, `<stage-host>`,
      `<stage-access>`, `<cf-cli>`, `<cf-token-stage>`, `<cf-token-prod>`, `<dns-baseline>`, `<redirect-map>` and
      `<release-scripts>` are filled and the skill version is bumped.

---

## Deliverables

| # | Deliverable | Description | Status |
|---|-------------|-------------|--------|
| 1 | Zone on Cloudflare | Nameserver move with record diff and mail check | Done; outside inbound mail confirmed in P1-WP-11 Step 11.3 |
| 2 | Stage | Stage Worker and host (Access login added, then removed 2026-12-06) | Done (443b711, PASS manifest) |
| 3 | Release scripts | Ported guard chain, CLI wrapper, tokens per environment, tests | Done (2 checklist items open for P1-WP-11) |
| 4 | Redirects | `_redirects`, www rule prepared | Done |
| 5 | Skill facts | Placeholders above filled | Done (skill 1.1.1) |

---

## Steps

### Step 10.1: DNS inventory and zone move
Export all records; add the zone in the Cloudflare account; check the imported records against the export; ask for the
founder step; diff after the move; mail check.

### Step 10.2: Stage
Create the Stage Worker config from `cloudflare-deploy/`; attach `<stage-host>`. (An Access application and service token were added here first; Viktor removed the Access application on 2026-12-06, the service token stays unused.)

### Step 10.3: Release scripts
Port the Sengi scripts with the port checklist; write their tests; run a Stage deploy of the current `site/` build
through the PAL deploy skill.

### Step 10.4: Redirects
Write `_redirects`; test locally with `serve_static.py` and on Stage; prepare the www rule.

**Validation:** Stage deploy completes with an attempt record and a Stage PASS manifest for the checks that exist at
this point (the release manifest is made in P1-WP-11); headers, `robots.txt` and redirects proven by the live-verification skill on
Stage.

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
- Stage: answers without a login; `noindex` header (robots.txt equals production's); 4 redirects answer 301.

### Iteration Protocol
N/A — binary pass/fail verification.

### Commit Milestones
Cloudflare config and scripts; redirects; execution record. Stage deploys only in a lane the PAL session coordinator
grants.

### Completion Gate
- [ ] Every acceptance criterion above is checked
- [x] No mail record changed (diff saved)
- [x] All artifacts are committed; any authorized push is complete

### Escalation Protocol
- A record differs after the move, or mail fails: stop, restore the record from the export, tell the PAL session
  coordinator at once.
- Cloudflare error 100117 on a custom domain: remove only the exact blocking record named in the export, as in Sengi
  P3-WP-03.

---

## Execution Record

### 2026-12-06 (session "pal - website - Cloudflare, DNS and redirects")

**DNS baseline (`<dns-baseline>`).** Saved before any zone change in `~/.config/pal-website/dns-baseline/2026-12-06/`
(outside the public repo): `registrar-probe.tsv` (sorted name, type, value from `ops/scripts/dns_probe.sh` against
`dns1.registrar-servers.com`), `registrar-ns-answers.txt` (with TTLs), `whois.txt`. Registrar: Namecheap (BasicDNS,
`dns1/dns2.registrar-servers.com`). No DS record at the `.com` parent, so DNSSEC is off and needs no step.
Records (7):

| Name | Type | Value | Role |
|---|---|---|---|
| apex | A | 185.199.108.153, 185.199.109.153, 185.199.110.153 | GitHub Pages (3 of the 4 GitHub IPs) |
| `www` | CNAME | `vmalyi.github.io` | GitHub Pages |
| apex | MX | `1 smtp.google.com` | Google Workspace mail |
| apex | TXT | `google-site-verification=hNnK…LWA` | Google site verification |
| `_dmarc` | TXT | `v=DMARC1; p=none;` | DMARC |

Absent today (finding, not changed by the move; logged as a follow-up by the PAL session coordinator): no SPF TXT, no
DKIM at `google._domainkey`. The Namecheap record page was not read (Namecheap not signed in); the probe covers a fixed
list of 50 names plus a wildcard probe.

**Account and zone (`<cf-account>`).** Decision by the PAL session coordinator under Viktor's delegation ("create a new
project, a clean one ... The same for Cloudflare."): a second account "PAL website" in the same Cloudflare login,
`abfdbd6b13e6169830b74261d0cdb6e9`; zone `practical-ai-leadership.com` `f358ef7dde95dc19cc7017e0e19d30b2`, Free
plan, assigned nameservers `imani.ns.cloudflare.com` and `johnathan.ns.cloudflare.com`. The other Cloudflare account was
not written. IDs in `ops/resource-identifiers.env`.

**Tokens (`<cf-token-stage>`, `<cf-token-prod>`).** Three user tokens, each scoped to the PAL account and the PAL zone
only, one file each (mode 600, never in the repo, no 1Password): `~/.config/pal-website/cloudflare-read.env`
(`pal-website-read`), `cloudflare-staging.env` (`pal-website-staging`), `cloudflare-production.env`
(`pal-website-production`). Token IDs in `ops/resource-identifiers.env`; all three verified active.

**Record import and pre-move diff.** `ops/scripts/dns_import_baseline.sh` created the 7 records, all DNS only (not
proxied). `dns_probe.sh` against both Cloudflare nameservers matches the registrar baseline on every name, type and
value; the only extra row is Cloudflare's automatic `_domainconnect` TXT, which Cloudflare serves on every zone and which
has no mail effect. Email Routing and suggested SPF/DMARC records were not accepted.

**Managed robots.txt and bot settings.** At zone setup AI crawlers stayed "Allow" and "Bot Preference Sync" (managed
robots.txt) was turned off. API read: `is_robots_txt_managed: false`, `bot_preference_sync_enabled: false`,
`ai_bots_protection: disabled`, `crawler_protection: disabled`. Cloudflare adds no robots.txt rules.

**www (`<www-host>`).** Decision: zone redirect rule www → apex, 301, keeping path and query, as on the reference site.
The rule exists (ruleset `3594730b5c5649e59d627a0e8ffcdaa9`, rule `5733bf790f984406827b1ea0424e9e1c`, made with
`ops/scripts/www_redirect_rule.sh apply`). It is inert until the cutover, because `www` stays a DNS-only CNAME to
GitHub Pages; P1-WP-11 makes `www` proxied after the GitHub Pages records go.

**Release scripts (`<release-scripts>`, `<cf-cli>`).** Ported to `ops/` (commit `7e9ab4e`): guard chain in
`ops/scripts/`, CLI wrapper `ops/cf-cli/cf.sh` (`read`, `operator staging|production`), Worker config
`site/cloudflare-deploy/` (`pal-site-staging`, `pal-site-production`, `workersDev` and preview URLs off). 66 tests run
through real git in a linked worktree. Port checklist with each item's state: `ops/README.md`. Decision (approved by the
PAL session coordinator): the PostHog settings guard only warns on Stage while P1-WP-07 has no settings file; production
refuses.

**Redirects (`<redirect-map>`).** `site/public/_redirects` (from P1-WP-06) holds `/en/` → `/`, `/de/` → `/`,
`/en/imprint/` → `/imprint/`, `/de/imprint/` → `/imprint/`, each also without the closing `/`, all 301.
`site/tests/browser/redirects.spec.ts` checks the 8 forms and `/` (200); 11 of 11 pass locally; it runs against Stage
with `PAL_SITE_URL` (no Access variables needed since 2026-12-06).

**Nameserver move (founder step done 2026-12-06).** Viktor signed in to Namecheap in the automation browser and finished
the Zero Trust Free checkout himself. Before the change the Namecheap record page was read: the same 7 records as the
baseline (Custom MX `1 smtp.google.com`, 6 host records incl. `_dmarc`), saved as `namecheap-advanced-dns.txt` in the
baseline folder. Nameservers set to Custom DNS `imani.ns.cloudflare.com`, `johnathan.ns.cloudflare.com` at 18:53Z;
the `.com` registry showed them at once. Zone active at 18:58:35Z. Diff after the move (both Cloudflare nameservers,
`cloudflare-after-move-*.tsv`): identical except Cloudflare's `_domainconnect` TXT. Public resolvers 1.1.1.1, 8.8.8.8 and
9.9.9.9 return the same MX, TXT, DMARC and the 3 GitHub A records; the old site still serves from GitHub Pages.

**Mail check.** A test mail to viktor@practical-ai-leadership.com arrived in the inbox (sent from the same Google
Workspace mailbox, default sender viktor@sengi.ai, so it stayed inside Google). A mail from outside Google after the move
was not seen before this package closed; the MX record is byte-identical. Decision by the PAL session coordinator: no
question to Viktor; P1-WP-11 confirms one outside inbound mail in Gmail before the production cutover (Step 11.3).

**Stage Access (`<stage-access>`). Update 2026-12-06: Viktor removed the Stage login (his words: "By the way, I absolutely don't understand why I need to log in with Cloudflare to the staging version of the site. We don't need any login there. Just remove it. Sangi staging doesn't have such a requirement."). Stage now has no Access application; it stays out of search engines through `X-Robots-Tag: noindex, nofollow` only; robots.txt is the same file as on production (it allows crawling and names the sitemap): a disallow would hide the noindex header from crawlers, and a per-environment file could leak to production. The service token `pal-site-stage-checks` is kept unused. History:** Zero Trust team domain `silent-sun-bc84.cloudflareaccess.com`; login method "Sign
in with Cloudflare" (no one-time PIN configured). Service token `pal-site-stage-checks`
(`09429be3-316b-4a69-be07-97d4fbf857f1`, created 19:49 Berlin, 3 minutes before its declared time; the PAL session
coordinator informed the Sengi coordinator). Access application `pal-site-staging`
(`f9936d89-80ba-42a1-a585-d6f25f4c8b82`, 20:03 Berlin) with policies "allow viktor" (email
viktor@practical-ai-leadership.com) and "service token" (non-identity).

**First Stage deploy (lane granted by the PAL session coordinator).** Commit `443b711` from a clean detached worktree
through `ops/scripts/deploy_environment.sh staging`: site checks passed (Lighthouse median performance 95, accessibility,
SEO 100), upload of `pal-site-staging` version `3e775a8b-8223-47a6-b17a-8ea5ed5195af` on the Custom Domain
`staging.practical-ai-leadership.com`; preflight, post-deploy snapshot and identity record in `ops/releases/`. Checks:
unauthenticated request → 302 to the Access login; service token → 200 with `server: cloudflare`, `cf-ray` and
`x-robots-tag: noindex, nofollow`; all 16 pages 200 and an unknown path 404; redirect test 11 of 11 on Stage.
Viktor's account passes too: in the automation browser (signed in to Cloudflare as viktor@practical-ai-leadership.com)
"Sign in with Cloudflare" opened the Stage home page (title "AI in Recruitment: AI Consulting for TA Teams and
Agencies"), 2026-12-06 ~20:20 Berlin.
Stage PASS manifest `ops/releases/stage-pass-manifest.json`, SHA-256
`20b5c76753157809c996af903211aee05ff4809a0f65206fea10e192d03c7fd0`.

### Follow-up 2026-12-06: SPF and DKIM (session "pal - website - mail SPF and DKIM")

Viktor's request: "please, can we do the domain switch and everything else related to it, like SPF and DKIM?" This
closes the "no SPF, no DKIM" finding above.

**Senders.** Only Google Workspace sends mail as practical-ai-leadership.com. The PAL docs and the site name no other
mail service, and the booking pages send from Google. sengi.ai, in the same Workspace, uses the same SPF value.

**DKIM key.** Google Admin console > Apps > Google Workspace > Gmail > Authenticate email, domain
practical-ai-leadership.com: no key existed. A new key was generated: 2048 bit, selector `google`. Admin asked for
Viktor's security key and password once; Viktor signed in himself.

**DNS write.** Declared to the Sengi session coordinator for 21:55Z and made at 21:55:04Z with the production token,
after the release session reported the cutover read-back PASS (21:53Z). Two new TXT records, DNS only, TTL auto:

| Name | Type | Value | Cloudflare record id |
|---|---|---|---|
| apex | TXT | `v=spf1 include:_spf.google.com ~all` | `dc3d1bdbd092a6320f2ce266dd022127` |
| `google._domainkey` | TXT | `v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAwT+…QIDAQAB` (the key Google Admin shows) | `58a616fbdc39cff1d727a94467fe4126` |

No other record changed: MX, the Google site-verification TXT and `_dmarc` (`v=DMARC1; p=none;`) are as before, and
`www` was not touched. DMARC stays at `p=none`.

**Start authentication.** Pressed after the write; Google Admin shows "STATUS: Authenticating email with DKIM."

**Read-back.** SPF answered on 1.1.1.1 and 8.8.8.8 right after the write. At 22:27Z both resolvers return the SPF record and a DKIM record identical to the Google Admin value (408 characters without spaces), with MX `1 smtp.google.com` and `_dmarc` unchanged. The first DKIM read at 21:55Z came before the record was served and left a 30-minute negative cache on the resolvers, so the DKIM read-back waited for it.

**Not done tonight.** The end-to-end test mail (headers with spf=pass, dkim=pass, dmarc=pass). A mail inside the
same Workspace gets no real check, and a mail to an outside checker is an external message. Decision by the PAL session
coordinator: one morning question to Viktor (public checker or his private Gmail).

---

## Estimated Complexity
- Step 10.1: Medium (founder step, mail risk)
- Step 10.2: Low
- Step 10.3: High (guard chain port and tests)
- Step 10.4: Low
