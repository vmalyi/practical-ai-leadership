# P1-WP-18: HTTPS redirect and sitemap lastmod — Detailed Plan

## Parent

[Phase 1 Overview](../project_phases/P1_phase_overview.md)

## Children

None currently.

---

## Overview

The 14-day index check on 2026-12-20 ([record](../search-visibility/index-check-2026-12-20.md), P1-WP-14) found
Google 32 of 32 indexed but Bing only 7 of 32. It found no crawl block. Two site-side facts may slow Bing:

- `http://practical-ai-leadership.com/` answers 200 with no redirect, so every page has a second, plain-HTTP copy. Bing
  indexed `http://practical-ai-leadership.com/challenges/ai-application-screening`, and Search Console lists
  `http://practical-ai-leadership.com/` as an alternate page. The zone setting `always_use_https` reads `off`
  (read-only check, 2026-12-20).
- The sitemap has no `<lastmod>`. Bing has not read it since 2026-12-08, so it gets no signal that pages changed.

Coordinator decision, 2026-12-20: build both as one new work package in the index-check session. Declare the Cloudflare
write first. Run Stage per `consulting-pal-website-deploy`. Production waits for Viktor's written go. After both are
live, resubmit the sitemap in Bing and run `just indexnow`.

**Objective:** Every plain-HTTP request on the zone gets a 301 to the same URL on HTTPS. Every one of the 32 sitemap
entries carries a `<lastmod>` equal to the day that page's content last changed on production.

**Out of Scope:** HSTS, page copy, robots.txt (the `Content-Signal` line that Bing's tester marks stays: it is a P1-WP-16
choice), Bing crawl settings, new indexing requests beyond the sitemap resubmit and IndexNow.

---

## Methods

| Sub-problem | Established method | Source | Why it fits |
|-------------|--------------------|--------|-------------|
| One URL per page (HTTP vs HTTPS) | Permanent redirect (301) from the HTTP scheme to HTTPS at the edge, Cloudflare "Always Use HTTPS" | [RFC 9110 §15.4.2](https://www.rfc-editor.org/rfc/rfc9110#name-301-moved-permanently); [Cloudflare: Always Use HTTPS](https://developers.cloudflare.com/ssl/edge-certificates/additional-options/always-use-https/); [Google: redirects and search](https://developers.google.com/search/docs/crawling-indexing/301-redirects) | A permanent redirect tells crawlers to merge the HTTP copy into the HTTPS URL. The Cloudflare setting keeps path and query, needs no rule, and is undone by one switch. Limit: it is zone-wide, so the Stage host and production change together (see Step 18.2). |
| Change signal in the sitemap | `<lastmod>` in W3C Datetime (`YYYY-MM-DD`), set to the date of the last significant content change | [sitemaps.org protocol](https://www.sitemaps.org/protocol.html); [Google: build a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap); [Bing Webmaster blog: the importance of lastmod](https://blogs.bing.com/webmaster/february-2023/The-Importance-of-Setting-the-lastmod-Tag-in-Your-Sitemap) | Google and Bing use `lastmod` only when it is accurate. A build-time date would stamp all 32 URLs at every deploy, so the dates are explicit values in content. Footer-only or layout-only changes are not significant (Google's guidance), so they do not move the date. |

Sengi's sitemap (`product/sengi-site/app/sitemap.ts`) has no `lastmod`, so there is no Sengi method to copy.

---

## Acceptance Criteria

- [x] `site/content/pages.json` has `lastModified` and `lastModifiedDe` (`YYYY-MM-DD`) for each of the 16 pages, and
      `site/app/sitemap.ts` writes them as `lastModified`.
- [x] The built `site/out/sitemap.xml` has 32 `<url>` entries, each with a `<lastmod>` equal to its page's date. The
      hreflang alternates are unchanged.
- [x] A test in `site/tests/` fails when a page lacks a date, a date is not a valid `YYYY-MM-DD`, a date lies in the
      future, or a date is before 2026-12-06 (release 1).
- [x] `just check` passes in `site/`.
- [x] The rule "when a page's copy changes, set its `lastModified` / `lastModifiedDe` to the release day" is in
      `AGENTS.md` (SEO section) and in the skill `consulting-pal-website-search-visibility`.
- [x] Stage: `https://staging.practical-ai-leadership.com/sitemap.xml` shows the 32 dates; the Stage release record exists.
- [x] Production, after Viktor's written go (relayed by the coordinator, his words recorded here): the same sitemap
      check on `https://practical-ai-leadership.com/sitemap.xml`.
- [x] Production, after the declaration to the Sengi coordinator and the same go: `always_use_https` reads `on`;
      `curl -sI` on `http://practical-ai-leadership.com/challenges/candidate-outreach/?x=1`,
      `http://www.practical-ai-leadership.com/` and `http://staging.practical-ai-leadership.com/` each gives a 301 to the
      HTTPS URL with the same path and query, then 200 (www then 301s to the apex as before).
- [x] After both are live: the sitemap is resubmitted in Bing Webmaster Tools (status recorded), and `just indexnow`
      answers 200 or 202 for all 32 URLs.

---

## Deliverables

| # | Deliverable | Description | Status |
|---|-------------|-------------|--------|
| 1 | Sitemap dates | `pages.json` dates, `sitemap.ts`, test, `AGENTS.md` and skill rule | Done |
| 2 | Stage release | Stage deploy of the commit, sitemap check, release record | Done |
| 3 | Production release | Production deploy of the same SHA after the go, sitemap check | Done |
| 4 | HTTPS redirect | `always_use_https` on, declared first; curl proof; rollback named | Done |
| 5 | Submissions | Bing sitemap resubmit, IndexNow for all URLs | Done |

---

## Steps

### Step 18.1: Sitemap dates

**Current state:** `site/app/sitemap.ts` writes `url` and `alternates` only. The last content change of every page went
live on 2026-12-07 (production 8bb8dc9: the German pages, and the English pages with the About change of the same day).
Later releases changed no page copy: the hero-film header (2026-12-14, film pages only), the hero font fix (2026-12-14,
layout) and the copyright year (2026-12-19, footer).

**Implementation:**
1. Add `lastModified` and `lastModifiedDe` to each page in `site/content/pages.json`. Both are `2026-12-07` for all 16 pages.
2. Add both fields to `SitePage` in `site/lib/locales.ts`; `sitemap.ts` sets `lastModified` from the field for the entry's language.
3. Add the test. Update `AGENTS.md` (SEO section) and the skill.

**Files to modify:**

| File | Change |
|------|--------|
| `site/content/pages.json` | two date fields per page |
| `site/lib/locales.ts` | the two fields in `SitePage` |
| `site/app/sitemap.ts` | `lastModified` per entry |
| `site/tests/*.test.mjs` | date checks on the built sitemap |
| `AGENTS.md` | maintenance rule |

**Validation:** `just check` in `site/`; read `site/out/sitemap.xml`.

### Step 18.2: Releases and the HTTPS switch

**Implementation:**
1. Stage through `consulting-pal-website-deploy` in the lane the coordinator grants.
2. Production of the same SHA after Viktor's written go.
3. HTTPS switch, at the production step, because the setting is zone-wide and has no Stage-only form. Declare it to
   the Sengi coordinator first (`node ops/infra/approval/client.mjs declare <file.json>` from the Sengi project root).
   Then write `always_use_https = on` with the production token through `ops/cf-cli/cf.sh operator production`. If the
   token lacks the right (Cloudflare error 10000), switch it in the dashboard (SSL/TLS, Edge Certificates) in an own tab
   of the automation Chrome. Rollback: the same setting `off`.
4. Bing sitemap resubmit and `just indexnow`.

**Validation:** the curl and read-back checks in the acceptance criteria.

---

## Dependencies

- P1-WP-14 index check record (done, 6b64572).
- Stage lane from the coordinator; Viktor's written production go; the Sengi coordinator told of the declaration.

---

## Agent Feedback Loops

**Verification:** `just check`; built sitemap read; Stage and production sitemap reads; curl redirect proof; setting read-back.

**Commit:** one commit for Step 18.1 in the own worktree; release records as their own commits. Push only after the coordinator's go.

**Completion gate:**
- [x] Every acceptance criterion above is checked
- [x] The release records and the redirect proof are committed and pushed after the go
- [x] The phase overview row says Complete

---

## Execution record (2026-12-20)

- 7501c16: dates in `pages.json` (all 2026-12-07), `sitemap.ts`, `site/tests/sitemap-lastmod.test.mjs`, `AGENTS.md`
  rule. The test fails without a date or with a date that does not match the build (proven, then restored).
  92a7aae: fresh PostHog settings read (no change). `just check` green.
- Go: Viktor, 2026-12-20 about 17:00 CET, typed in the PAL coordinator tab, answering "May they go to production when
  Stage passes?": "Yes, after Stage passes (Recommended)". Relayed word for word by the PAL coordinator; gate text in
  `ops/releases/gates-production/written-go.txt`.
- Stage and production of 92a7aae, the HTTPS switch, IndexNow and the Bing resubmit:
  [release record](../../ops/releases/sitemap-lastmod-92a7aae/record.md).
- The declaration went by message, not by `client.mjs declare`: the approval client takes only Access, tokens, D1,
  Workers and Secrets Store changes (`CHANGE_PRODUCTS`), and a zone setting is none of these (coordinator decision,
  2026-12-20).
- The PAL production token has the right to edit zone settings, so no dashboard click was needed.
- Open for the Bing re-check (Todoist 6jCrh9VF3xpcpjWp, 2027-01-03): Bing's tiles say 2 known sitemaps and 64 URLs,
  but the table lists 1 sitemap with 32.

---

## Estimated Complexity
- Step 18.1: Low (data and one test).
- Step 18.2: Low to Medium (a zone-wide Cloudflare switch with no Stage step).
