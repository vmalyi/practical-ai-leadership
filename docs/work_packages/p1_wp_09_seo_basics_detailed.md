# P1-WP-09: SEO Basics — Detailed Plan

## Parent

[Phase 1 Overview](../project_phases/P1_phase_overview.md)

## Children

None currently.

---

## Overview

The SEO pass ([`2026-12-06_seo-pass.md`](../concept/2026-12-06_seo-pass.md)) set titles, descriptions and one primary
term per page, and Viktor approved it. sengi.ai launched without a favicon, with a wrong canonical on some pages and
without structured data on others, and fixed this later (Sengi P10-WP-04). PAL ships these in release 1. The SEO pass
already wrote structured data into the approved wireframe pages in [`docs/concept/pages/site/`](../concept/pages/site/)
(13 pages with JSON-LD: `FAQPage`, `BreadcrumbList`, `ProfessionalService`, `Person`, `Organization`); the designed
pages in `docs/concept/design/` do not carry it. The build copies that markup and generates it from the page data;
Sengi has no FAQ markup to copy.

**Objective:** Every page has its approved title and description, a canonical URL, a social card and an entry in the
sitemap; home and the 11 challenge pages carry FAQ structured data; every page except home carries breadcrumb
structured data; both match the visible text.

**Out of Scope:** Search Console, Bing, IndexNow submission (P1-WP-11 and P1-WP-14); German alternates (P1-WP-12);
content changes.

Reuse source: [`2026-12-07_sengi-reuse-map.md`](../concept/2026-12-07_sengi-reuse-map.md), section P1-WP-09.

---

## Methods

| Sub-problem | Established method | Source | Why it fits |
|-------------|--------------------|--------|-------------|
| Canonical and sitemap | One canonical URL per page; XML sitemap | Google Search Central, "Canonicalization", "Build a sitemap"; sitemaps.org | Standard |
| Structured data | schema.org `FAQPage`, `BreadcrumbList`, `VideoObject`, `WebSite`, `Person` in JSON-LD | Google Search Central, structured data guidelines | Must match visible text |
| Generation | Single source of truth: JSON-LD built from the same data that renders the FAQ and breadcrumb | DRY principle (Hunt and Thomas, "The Pragmatic Programmer") | Text and markup cannot drift |
| Crawler rules | robots.txt with Content Signals, llms.txt | RFC 9309; sengi.ai `app/robots.ts` | Same rules as sengi.ai |

---

## Acceptance Criteria

- [x] Title and meta description of each page equal the approved values in the SEO pass; a test checks length limits
      and equality.
- [x] Each page has one canonical URL equal to its address in the address list, and Open Graph and Twitter tags with
      its own title, description and card image.
- [x] `sitemap.xml` lists exactly the 16 addresses; `robots.txt` names the sitemap and copies the sengi.ai bot rules;
      `llms.txt` describes PAL and lists the pages.
- [x] The JSON-LD of the wireframe pages in `docs/concept/pages/site/` is the starting point; home and the 11 challenge
      pages carry `FAQPage` JSON-LD built from the visible FAQ; every page except home
      carries `BreadcrumbList` JSON-LD equal to the visible breadcrumb; a test compares markup and visible text.
      VideoObject deferred, films are HTML animations (P1-WP-05, c19393b; PAL coordinator, 2026-12-06).
- [x] (moved to P1-WP-11 by URL, PAL coordinator 2026-12-06; Schema Markup Validator result in the execution record) The Rich Results Test in code mode (built HTML pasted, because Google cannot pass Access on Stage) shows no errors
      for home and 2 challenge pages; the result is saved in the execution record. P1-WP-11 repeats it by URL on
      production.
- [ ] Stage answers with `noindex` (header); production does not. Script done and tested; the live check runs at the
      first Stage deploy (P1-WP-10 build step, P1-WP-11).
- [x] A PAL favicon and a social card image exist; built pages declare the icon.
- [x] A new IndexNow key file exists (never the Sengi key), and `just indexnow` pings the sitemap URLs (run in P1-WP-11).
- [x] The PAL skill placeholder `<seo-files>` is filled and the skill version is bumped.

---

## Deliverables

| # | Deliverable | Description | Status |
|---|-------------|-------------|--------|
| 1 | Page metadata | Titles, descriptions, canonical, social tags | Done |
| 2 | SEO files | Sitemap, robots.txt, llms.txt, IndexNow key | Done |
| 3 | Structured data | FAQ, breadcrumb, site and person markup with tests (video deferred) | Done |
| 4 | Icon and card | Favicon and 16 social cards | Done |
| 5 | Skill facts | `<seo-files>` filled (consulting-pal-website-deploy 1.0.3) | Done |

---

## Decisions (PAL coordinator, 2026-12-06)

- Imprint and privacy: titles "Imprint" and "Privacy Policy" (the designed titles) with short descriptions; marked
  `coordinator-default` in `site/content/seo.json`.
- Social cards: one card per page (16), rendered by `site/scripts/render-og-image.mjs`.
- Breadcrumb structured data on all 15 pages except home.
- VideoObject deferred, films are HTML animations: release 1 has no video file to mark up.
- Organization, not ProfessionalService: Google reads ProfessionalService as LocalBusiness, which requires an address;
  PAL has no walk-in office and a home address must not go into structured data. The service is a `makesOffer`
  Service with `serviceType` and `audience`.
- The Rich Results Test runs by URL on production in P1-WP-11 as the gate (code mode needs a Google sign-in).

## Execution record (2026-12-06)

Commits on origin/main: 8c064e9 (metadata helper, sitemap, robots, llms.txt, icons, cards, IndexNow key, Stage
`noindex` script), f5f2c99 (JSON-LD builders), dba621c (no VideoObject), 181cca7 (pages wired, built-page tests on),
and the commit that adds this record (schema fix). Skill: agent-skills-private c1f5680f.

Checks in `site/` after the last rebase: `just check` exit 0 (format, lint, types, build, `npm test` 104 pass / 0 fail /
1 skip for the P1-WP-08 privacy-claims file, `seo-copy`, audit, verify, route check, 16 pages checked, Lighthouse
median SEO 100, accessibility 100, performance 97).

Structured-data validation (built HTML pasted, 2026-12-06 ~17:45Z):

| Tool | Page | Result |
|---|---|---|
| Schema Markup Validator (validator.schema.org), code mode | home | WebSite, FAQPage detected; 0 errors; 2 warnings (`serviceType` and `audience` are not properties of ProfessionalService). Fixed afterwards: both now sit on a `Service` in `makesOffer`, and the type is `Organization` |
| Schema Markup Validator, code mode | candidate-outreach | BreadcrumbList, FAQPage; 0 errors, 0 warnings ([screenshot](evidence/p1_wp_09/2026-12-06_schema-validator_candidate-outreach.png)) |
| Rich Results Test, code mode | all | Not run: the code mode answered "Something went wrong. Log in and try again" for a signed-out browser, and the only signed-in browser holds a private Google account. A re-run of the validator after the fix met a reCAPTCHA |

Home screenshot before the fix: [evidence](evidence/p1_wp_09/2026-12-06_schema-validator_home.png). Open: the Rich
Results Test runs by URL on production in P1-WP-11 (already planned there), which also covers the home markup after
the fix.

For the release package (P1-WP-11):

- Search Console: the apex already has a `google-site-verification` TXT record (P1-WP-10 DNS inventory, copied to the
  Cloudflare zone). Add a Domain property `practical-ai-leadership.com` with the account that owns that token (check
  first; if it is not viktor@practical-ai-leadership.com, add a new TXT in the Cloudflare zone). Submit
  `https://practical-ai-leadership.com/sitemap.xml`.
- IndexNow: `just indexnow` in `site/` after the production read-back (key file
  `/e7979171cbd747e0ccc3f616f9c081a4.txt`).
- Rich Results Test by URL on production for home and 2 challenge pages; save the result in the release record.
- Stage: `curl -sI <stage-host>/ | grep -i x-robots-tag` shows `noindex, nofollow`; production shows none.

## Steps

### Step 09.1: Metadata and files
Port `lib/seo.ts`, sitemap, robots and llms.txt; set the 16 titles and descriptions.

### Step 09.2: Structured data
Build JSON-LD from the FAQ and breadcrumb data of each page; add the tests.

**Validation:** `just check` green; Rich Results Test (code mode) clean.

---

## Dependencies

- P1-WP-01 address list (done); P1-WP-06 pages; P1-WP-05 video files for `VideoObject`; P1-WP-10 Stage for the
  `noindex` check.

---

## Agent Feedback Loops

**Verification:** the markup test compares JSON-LD and visible text on all 16 pages.

**Commit:** metadata and files; structured data; push only in a granted lane.

**Completion gate:**
- [ ] Every acceptance criterion above is checked
- [ ] Rich Results output saved in the execution record
- [ ] All artifacts are committed; any authorized push is complete

---

## Estimated Complexity
- Step 09.1: Low
- Step 09.2: Medium
