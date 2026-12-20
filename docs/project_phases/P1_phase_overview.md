# Phase 1: Website

## Problem
The new practical-ai-leadership.com is designed and approved, but it exists only as a review artifact. The 16 designed
pages sit as static HTML and CSS in [`docs/concept/design/`](../concept/design/): home (`index.html`), the challenges
list, about, imprint, privacy and 11 challenge pages. The silent hero films (8 challenge films and 1 home film) are being
finished in [`docs/concept/demos/`](../concept/demos/) as HTML animations, still without MP4 files. The live domain
still serves the old "Built-In AI for SMEs" Next.js site (English and German) from GitHub Pages, and the workflow
[`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml) publishes every push to `main` to that domain.
There is no analytics project for the new site, no booking target for its buttons, no Stage environment and no release
process. Only two PAL website skills exist (page writing and page rules; hero videos); deploy and verification skills are missing.
Sengi solved all of these for sengi.ai (Sengi Phase 3 Website, Phase 5 Analytics, Phase 10 SEO, `product/sengi-site/`,
`ops/site/` and the `sengi-ai-*` website skills). This phase reuses that proven setup and takes the new site live.

## Success Metric
Release 1 (English) passes when all of these hold on production, each with committed evidence in P1-WP-11:
1. practical-ai-leadership.com is served by Cloudflare, not by GitHub Pages. All 16 pages from the final address list
   (P1-WP-01) answer HTTP 200. On the home page and the 11 challenge pages, the hero video starts after a click on its
   play control and its `currentTime` advances in a real browser.
2. The 4 old addresses (`/en/`, `/de/`, `/en/imprint/`, `/de/imprint/`) answer with a 301 to the target in the
   redirect map (P1-WP-10); `/` answers 200 with the new home page. No page links to `#`.
3. Every booking button opens its Google Calendar booking page: each challenge page the "Viktor Malyi - Discovery call - <area>"
   page for its area (8 areas, 11 pages), the home page and the challenges list a general discovery page (map in P1-WP-04).
4. The new PostHog EU project records a production page view and a booking-button click from a real browser, marked
   as internal test traffic, with the same consent behaviour as sengi.ai.
5. The imprint and the privacy page name every third party the site loads (checked against the network log of each
   page), and every page has its canonical URL and a sitemap entry; the home page and the 11 challenge pages carry FAQ
   structured data and every page except home carries breadcrumb structured data, each matching the visible text.
6. The Playwright suite passes on Stage and on production. It covers at least: every page answers 200, no `#` links,
   booking links, video play, the old-address redirects, the consent banner and the analytics events. The sitemap is
   submitted in Google Search Console.
7. Viktor's written go for the production release is recorded in P1-WP-11.

## Parent
Founder request, 2026-12-06: after the design review, the FAQ pass and the hero videos, Viktor asked to build the
website end to end "exactly the same as in Sengi, just for a different project". Decisions taken in that session:
- The phase lives in this repo (vmalyi/practical-ai-leadership), next to the code.
- Copy the `sengi-site` stack: Next.js static export, Playwright tests, Justfile, Cloudflare deploy scripts.
- Stage first, then production. (Stage was first planned behind Cloudflare Access; Viktor removed that login on 2026-12-06, see Key Learnings.) A production deploy needs Viktor's written go, no key touch: the
  PAL copies drop Sengi's approval window (`SENGI_APPROVAL_WINDOW` in `ops/site/scripts/deploy_environment.sh`).
- A new, clean PostHog project in the EU cloud. Consent and privacy wording as on sengi.ai.
- Old addresses get a 301 to the closest new page.
- Buttons go to Google Calendar booking pages in the practical-ai-leadership workspace, prefixed "PAL".
- P1-WP-01 plans and cuts the work from Sengi's work packages; the Sengi website skills are copied as PAL skills first.
- German pages, the Resources section, post-launch SEO and a blog are later work packages in this phase.
- Larger work packages run in separate sessions started through the session coordinator.

Inputs: approved pages [`docs/concept/design/`](../concept/design/), page rules
[`docs/concept/2026-12-04_page-rules.md`](../concept/2026-12-04_page-rules.md), site concept
[`docs/concept/2026-12-02_site-concept.md`](../concept/2026-12-02_site-concept.md), SEO pass
[`docs/concept/2026-12-06_seo-pass.md`](../concept/2026-12-06_seo-pass.md), video brief
[`docs/concept/demos/BRIEF.md`](../concept/demos/BRIEF.md), the skills `consulting-pal-website-development` and
`consulting-pal-website-hero-videos-creation`, and the Sengi sources in
`singularity/projects/ai-consultancy/ai-consulting-projects/sengi/`: `docs/project_phases/` P3, P5 and P10,
`docs/work_packages/p3_wp_03_*`, `product/sengi-site/` and `ops/site/`.

---

## Current Status
**Status:** In Progress
**Defined:** 2026-12-06
**Started:** 2026-12-06
**Last Updated:** 2026-12-06

---

## Phase Roadmap

```text
[HISTORY]
  +-- [P1-WP-08: Legal pages and privacy check - Completed]
  +-- [P1-WP-10: Cloudflare, DNS move and redirects - Completed]
  +-- [Earlier: 5 work packages completed]
  |
  v
[CURRENT STATE]
  +-- Phase 1 is defined; the 16 designed pages are approved; Stage runs without a login (noindex header only, as on the reference Stage); legal pages are final.
  |
  v
[IMMEDIATE NEXT]
  +-- [P1-WP-06: Site stack and page build - Completed 2026-12-06]
        Details: Done; the release (P1-WP-11) builds from `site/`.
  |
  v
[LATER]
  +-- [P1-WP-07: Analytics and consent - In Progress]
        Depends on: P1-WP-06 build and P1-WP-10 Stage with release scripts.
  +-- [P1-WP-09: SEO basics - Not Started]
        Depends on: P1-WP-06 build, P1-WP-05 video files and P1-WP-10 Stage.
  +-- [P1-WP-11: Release 1 test, go and cutover - In Progress, production live]
        Depends on: P1-WP-02 deploy and verification skills, P1-WP-04 to P1-WP-10.

[ACTIVE]
  +-- [P1-WP-12: German pages - Complete]
        2026-12-07: 16 German pages live on production (8bb8dc9); Google indexing requests follow in a Todoist task (quota).
  +-- [P1-WP-16: Cloudflare AI agent access - Complete]
        2026-12-07: free Cloudflare AI settings on; Markdown by Accept header; agent-readiness level 3.
  +-- [P1-WP-17: Copyright year follows the current year - Complete]
        2026-12-19: build year in the HTML, current year set in the browser; production live from 8ea939e, live check PASS.
  +-- [P1-WP-18: HTTPS redirect and sitemap lastmod - Complete]
        2026-12-20: production live from 92a7aae; Always Use HTTPS on; IndexNow 200; Bing sitemap resubmitted.

[DEFERRED]
  +-- [P1-WP-13: Resources section - Deferred]
        Starts when: release 1 is live.
  +-- [P1-WP-14: Post-launch SEO and AI discovery - In Progress (submissions done 2026-12-06; engines checked 2026-12-08; 14-day check done 2026-12-20; 30-day check open)]
        Starts when: release 1 is live and indexed.
  +-- [P1-WP-15: Blog - Deferred]
        Starts when: release 1 is live.
```

---

## Planned Work Packages

| ID | Description | Status |
|----|-------------|--------|
| [P1-WP-01](../work_packages/p1_wp_01_plan_cut_and_final_page_addresses_detailed.md) | Plan and cut: read Sengi P3 (Website), P5 (Analytics), P10 (SEO), P3-WP-03, `sengi-site` and `ops/site`; set the final address of every page; write the detailed work packages P1-WP-06 to P1-WP-11 with acceptance criteria and evidence paths | Completed 2026-12-06 |
| [P1-WP-02](../work_packages/p1_wp_02_pal_website_skills_from_sengi_skills_detailed.md) | PAL website skills: copy the Sengi website skills into `consulting-pal-website-*` skills with every Sengi name, domain, path and account swapped for PAL. Deploy (written go, no approval window) and live verification first; search visibility and blog after them; testimonials and directories skipped by Viktor (final list in the WP) | Completed 2026-12-06 |
| [P1-WP-03](../work_packages/p1_wp_03_stop_the_old_auto_deploy_detailed.md) | Stop the old auto-deploy: disable `.github/workflows/deploy.yml` so pushes to `main` no longer publish; the last GitHub Pages build stays live until the cutover; drop the key of the old PostHog project from the workflow | Completed 2026-12-06 |
| [P1-WP-04](../work_packages/p1_wp_04_google_calendar_booking_pages_detailed.md) | Google Calendar booking pages in the practical-ai-leadership workspace: 8 "Viktor Malyi - Discovery call - <challenge area>", a general discovery page, "Viktor Malyi - Next steps", "Viktor Malyi - Working together"; the button-to-page map for P1-WP-06 | Completed (2026-12-06): links in `docs/concept/2026-12-07_booking-links.md` |
| [P1-WP-05](../work_packages/p1_wp_05_hero_video_files_and_page_map_detailed.md) | Hero video files and page map: MP4 and poster for the 8 challenge films and the home film (from the video session, skill `consulting-pal-website-hero-videos-creation`), size budget, storage place in the repo, and the map of which film plays on each of the 12 video pages; the film count grows if the in-house pages get their own cuts. Delivered as HTML animations in iframes, not MP4 (Viktor, 6 Dec) | Completed |
| [P1-WP-06](../work_packages/p1_wp_06_site_stack_and_page_build_detailed.md) | Site stack and page build: `sengi-site` stack (Next.js static export, Playwright, Justfile); all 16 approved pages as components at their final addresses; hero videos in their slots; booking links; ask-your-AI prompts with real page addresses; Resources link hidden; AGENTS.md rewritten for the new site | Completed 2026-12-06: `site/`, 16 pages, HTML films, local suite (execution record in the WP) |
| [P1-WP-07](../work_packages/p1_wp_07_analytics_and_consent_detailed.md) | Analytics and consent: new PostHog EU projects "PAL website" and "PAL website Stage", Sengi event set (page views, button and booking clicks, ask-your-AI clicks, video plays), internal-traffic marking, consent behaviour as on sengi.ai, choice kept in the browser | In Progress (production analytics on since 2026-12-08) |
| [P1-WP-08](../work_packages/p1_wp_08_legal_pages_and_privacy_check_detailed.md) | Legal pages and privacy check: imprint and privacy page name every third party the site loads (PostHog, fonts, video, booking links), checked against each page's network log; small-business status wording as on sengi.ai | Completed 2026-12-06: Stage and production runs of the network-log test in P1-WP-11 |
| [P1-WP-09](../work_packages/p1_wp_09_seo_basics_detailed.md) | SEO basics: titles and descriptions from the SEO pass, canonical URLs, sitemap, robots.txt, llms.txt, FAQ structured data on pages with an FAQ and breadcrumb structured data on every page except home, both matching the visible text, social preview images | Not Started |
| [P1-WP-10](../work_packages/p1_wp_10_cloudflare_dns_and_redirects_detailed.md) | Cloudflare: Stage site (no login since 2026-12-06); production on practical-ai-leadership.com; nameserver move from the registrar as a founder step, with every MX and TXT record (Google mail, site verification) copied first and a mail check after the move; redirect map for the 4 old addresses (`/` excluded); release scripts ported with the Sengi guard chain; GitHub Pages is switched off in P1-WP-11 after the cutover | Completed 2026-12-06 |
| [P1-WP-11](../work_packages/p1_wp_11_release_1_test_go_and_cutover_detailed.md) | Release 1: Playwright suite on Stage, Viktor's written go, production deploy and cutover, live verification, Search Console property and sitemap, release evidence | In Progress: production live 2026-12-06 21:51:44 UTC (SHA b307f33); analytics round and Search Console open |
| [P1-WP-12](../work_packages/p1_wp_12_german_pages_detailed.md) | German pages (release 2): 16 pages under `/de/` with German addresses, the sengi.ai language mechanism (switch, browser-language redirect, hreflang, sitemap, build check); replaces the `/de/` redirects | Complete (2026-12-07); indexing requests done 2026-12-08 (Google, Bing, Brave) |
| P1-WP-13 | Resources section with lead magnets | Deferred |
| [P1-WP-14](../work_packages/p1_wp_14_post_launch_seo_and_ai_discovery_detailed.md) | Post-launch SEO and AI discovery: llms-full.txt, metadata audit, Search Console, Bing, Brave, AI-answer baseline (no directories, Viktor 2026-12-06) | In Progress: done 2026-12-06; every engine checked and indexing requests done 2026-12-08; 14-day check done 2026-12-20; 30-day check open |
| P1-WP-15 | Blog, following the sengi.ai blog | Deferred |
| [P1-WP-16](../work_packages/p1_wp_16_cloudflare_ai_agent_access_detailed.md) | Cloudflare AI agent access: every free Cloudflare feature that helps AI agents read the site is on (Search for Agents, Crawler Hints, Markdown versions through a free Transform Rule), and the content rebuilds on every release. Pro features skipped (Viktor, 2026-12-07) | Done 2026-12-07: all free settings on; Markdown by Accept header on Stage and production; site search answers; agent-readiness level 3 (from 2) |
| [P1-WP-17](../work_packages/p1_wp_17_copyright_year_follows_current_year_detailed.md) | Copyright year follows the current year: the footer and imprint show the build year in the HTML, and the browser sets the current year, so 1 January needs no deploy (Viktor, 2026-12-19) | Complete 2026-12-19: production live from 8ea939e, live check PASS |
| [P1-WP-18](../work_packages/p1_wp_18_https_redirect_and_sitemap_lastmod_detailed.md) | HTTPS redirect and sitemap lastmod: Cloudflare Always Use HTTPS (301 from every plain-HTTP URL) and a `<lastmod>` per sitemap entry from explicit dates in `pages.json`; then Bing sitemap resubmit and IndexNow (coordinator, 2026-12-20) | Complete 2026-12-20: production live from 92a7aae, Always Use HTTPS on, IndexNow 200, Bing sitemap resubmitted |

---

## Consultations

| ID | Topic | Status | Key Insight |
|----|-------|--------|-------------|
| None | No consultations yet | N/A | N/A |

---

## Key Learnings
- 2026-12-06 (phase review): `deploy.yml` publishes every push to `main` to the live domain, so the old auto-deploy
  must stop (P1-WP-03) before new site code is pushed.
- 2026-12-06 (phase review): the domain's nameservers are at the registrar and Google mail runs on the domain, so the
  Cloudflare move needs a founder step and a copy of every mail record first.

- 2026-12-06 (P1-WP-01): page addresses set by the PAL session coordinator under Viktor's delegation ("Use the best SEO
  practices."); list in [`2026-12-07_page-addresses.md`](../concept/2026-12-07_page-addresses.md). The build replaces 8
  draft addresses in the ask-your-AI prompts.
- 2026-12-06 (P1-WP-01): consent choice stays in the visitor's browser (PAL session coordinator decision; release 1 has
  no forms, so no relay Worker). Deferred: stored consent record = add with the first form (P1-WP-13).
- 2026-12-06 (release 1): Viktor removed the Cloudflare Access login from Stage. His words: "By the way, I absolutely don't understand why I need to log in with Cloudflare to the staging version of the site. We don't need any login there. Just remove it. Sangi staging doesn't have such a requirement." Stage stays out of search engines with the `X-Robots-Tag: noindex, nofollow` header only, as on the reference Stage; robots.txt is the same file as on production (it allows crawling and names the sitemap): a disallow would hide the noindex header from crawlers, and a per-environment file could leak to production (PAL session coordinator, 2026-12-06).
- 2026-12-06 (P1-WP-01): the zone must be on Cloudflare before Stage (Access, Stage host, analytics proxy), so the
  nameserver move is the first step of P1-WP-10; the GitHub Pages records stay until the cutover in P1-WP-11.
---

## Files Reference
| Component | File |
|-----------|------|
| Phase overview | [`docs/project_phases/P1_phase_overview.md`](../project_phases/P1_phase_overview.md) |
| Approved designed pages | [`docs/concept/design/`](../concept/design/) |
| Hero video brief | [`docs/concept/demos/BRIEF.md`](../concept/demos/BRIEF.md) |
| P1-WP-01 | [`docs/work_packages/p1_wp_01_plan_cut_and_final_page_addresses_detailed.md`](../work_packages/p1_wp_01_plan_cut_and_final_page_addresses_detailed.md) |
| P1-WP-02 | [`docs/work_packages/p1_wp_02_pal_website_skills_from_sengi_skills_detailed.md`](../work_packages/p1_wp_02_pal_website_skills_from_sengi_skills_detailed.md) |
| P1-WP-03 | [`docs/work_packages/p1_wp_03_stop_the_old_auto_deploy_detailed.md`](../work_packages/p1_wp_03_stop_the_old_auto_deploy_detailed.md) |
| P1-WP-04 | [`docs/work_packages/p1_wp_04_google_calendar_booking_pages_detailed.md`](../work_packages/p1_wp_04_google_calendar_booking_pages_detailed.md) |
| P1-WP-05 | [`docs/work_packages/p1_wp_05_hero_video_files_and_page_map_detailed.md`](../work_packages/p1_wp_05_hero_video_files_and_page_map_detailed.md) |
| P1-WP-06 | [`docs/work_packages/p1_wp_06_site_stack_and_page_build_detailed.md`](../work_packages/p1_wp_06_site_stack_and_page_build_detailed.md) |
| P1-WP-07 | [`docs/work_packages/p1_wp_07_analytics_and_consent_detailed.md`](../work_packages/p1_wp_07_analytics_and_consent_detailed.md) |
| P1-WP-08 | [`docs/work_packages/p1_wp_08_legal_pages_and_privacy_check_detailed.md`](../work_packages/p1_wp_08_legal_pages_and_privacy_check_detailed.md) |
| P1-WP-09 | [`docs/work_packages/p1_wp_09_seo_basics_detailed.md`](../work_packages/p1_wp_09_seo_basics_detailed.md) |
| P1-WP-10 | [`docs/work_packages/p1_wp_10_cloudflare_dns_and_redirects_detailed.md`](../work_packages/p1_wp_10_cloudflare_dns_and_redirects_detailed.md) |
| P1-WP-11 | [`docs/work_packages/p1_wp_11_release_1_test_go_and_cutover_detailed.md`](../work_packages/p1_wp_11_release_1_test_go_and_cutover_detailed.md) |
| P1-WP-12 | [`docs/work_packages/p1_wp_12_german_pages_detailed.md`](../work_packages/p1_wp_12_german_pages_detailed.md) |
| P1-WP-16 | [`docs/work_packages/p1_wp_16_cloudflare_ai_agent_access_detailed.md`](../work_packages/p1_wp_16_cloudflare_ai_agent_access_detailed.md) |
| P1-WP-17 | [`docs/work_packages/p1_wp_17_copyright_year_follows_current_year_detailed.md`](../work_packages/p1_wp_17_copyright_year_follows_current_year_detailed.md) |
| Page addresses | [`docs/concept/2026-12-07_page-addresses.md`](../concept/2026-12-07_page-addresses.md) |
| Sengi reuse map | [`docs/concept/2026-12-07_sengi-reuse-map.md`](../concept/2026-12-07_sengi-reuse-map.md) |
