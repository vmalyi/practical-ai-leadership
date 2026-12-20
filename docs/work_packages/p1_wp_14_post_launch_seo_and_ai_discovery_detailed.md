# P1-WP-14: Post-launch SEO and AI Discovery — Detailed Plan

## Parent

[Phase 1 Overview](../project_phases/P1_phase_overview.md)

---

## Overview

Run on the release night of 2026-12-06, not after indexing as first planned. Viktor (relayed by the PAL session
coordinator, about 20:55Z): "I'm surprised that SEO hasn't been done yet. It must be done immediately, including
submitting all the pages to Everything, including GEO, including pages for agents and all this stuff." Later the same
evening: "Super important that SEO settings and all this metadata on webpages is also optimized. ... It needs to be
done overnight as well." On directories: "I'm not sure we should be submitting the website to directories. ... it's a
consulting website." Budget: "it's certainly fine to do SEO search for up to $25 instead of $5."

**Objective:** practical-ai-leadership.com is readable by search engines and AI assistants on its first night, every
page is submitted to Google, Bing and Brave, the page metadata is checked against search data, and a baseline of AI
answers exists to measure against.

**Out of scope:** directory listings (Viktor, 2026-12-06), answer pages with new copy (page copy comes only from the
interview with Viktor), the blog (P1-WP-15), German pages (P1-WP-12).

## Methods

| Sub-problem | Method | Source |
|---|---|---|
| Full text for assistants | `llms-full.txt` generated from the built HTML | llmstxt.org; sengi.ai P10-WP-11 |
| Assistant discovery | HTTP `Link` header, RFC 8288 | sengi.ai agent-readiness scan, 2026-11-28 |
| Term choice | Measured demand per market (Google and AI volume, difficulty), SERP intent read | `meta-seo-optimization` skill; DataForSEO |
| Submission | Search Console sitemap and URL Inspection, Bing import from Search Console, IndexNow, Brave form | `consulting-pal-website-search-visibility` |
| AI answers | Fixed question set on ChatGPT with web search and Google AI Overview | Sengi `prompt_check.py` |

## Acceptance Criteria

- [x] `llms-full.txt` (16 pages) and a `Link` header from `/` to `llms.txt` are live; tests cover them (4893054).
- [x] AI assistant and crawler fetchers get HTTP 200 on production; no Cloudflare edge block (read-only check).
- [x] On-page audit of all 16 pages for US, UK, DE and NL; fixes shipped (79ea2de); the data supports no change to the
      14 approved titles and metas.
- [x] Search Console sitemap read with 16 pages; indexing requested for 11 pages (quota); the rest on 2026-12-07.
- [x] Bing Webmaster Tools set up (import from Search Console) and sitemap submitted; IndexNow 202 (release session).
- [x] All 16 pages submitted to Brave.
- [x] Rich Results Test on production for home and 2 challenge pages: valid, no errors.
- [x] AI-answer baseline recorded (cce6cb5).
- [x] Remaining indexing requests: done 2026-12-08 (8 Google requests, see the follow-up below).
- [x] 14-day index check (2026-12-20): Google 32 of 32, Bing 7 of 32, Brave 4 results, Stage 0 on all three.
- [ ] 30-day AI-answer check (2027-01-06); Bing re-check (2027-01-03).

## Execution record (2026-12-06)

- 4893054: `site/scripts/llms-full.mjs` (postbuild), `_headers` Link header and `llms-full.txt` content type, tests.
- 79ea2de: founder photo alt (13 pages), 5 film iframe titles (2 were shared and used a reference-site term),
  imprint and privacy metas over 120 characters, Organization also `ProfessionalService` with description, email and
  logo, Person with image and description. No `sameAs`: no profile link is shown on the pages yet.
- Audit data: DE and NL demand for these topics is 5 to 10% of US and English phrases lead in both ("ai in
  recruitment": US 4,400, UK 880, DE 260, NL 210 a month). Largest local phrase: "ki im recruiting", DE 210. Raw
  exports, the proposal and the audit script: `~/.config/pal-website/search-visibility/seo-audit-2026-12-06/`.
- cce6cb5: AI-answer baseline, [ai-answer-check-2026-12-06-baseline.md](../search-visibility/ai-answer-check-2026-12-06-baseline.md).
- Release evidence: `ops/releases/release-1/search-console-property.md`, `search-console-indexing-requests.md`,
  `search-console-sitemap.md`, `sitemap-live-check.txt`, `bing-webmaster.md`, `brave-submissions.md`,
  `production-search-checks.md`.
- Spend: DataForSEO USD 0.47 (baseline 0.15, audit 0.32) of the USD 25 limit.

## Follow-up (2026-12-08): every search engine checked

Viktor asked to check registration on every search engine and the Google indexing results. Record:
[`ops/releases/release-1/search-engine-check-2026-12-08.md`](../../ops/releases/release-1/search-engine-check-2026-12-08.md).

- Google: 25 of 32 pages indexed before today. Indexing requested for the 7 others plus the old `/en/` (8 requests, no
  quota stop). The Todoist tasks for the 5 English and 16 German pages are closed.
- Bing: registered, but only 2 of 32 URLs indexed (old versions); 30 "Discovered but not crawled". Sitemap
  resubmitted (it held 16 URLs from 6 Dec); Request indexing for all 32 URLs (Bing quota 100 a day).
- Yahoo answers from Bing; DuckDuckGo mostly from Bing; Ecosia from Bing or Google by country. None has a console, so
  Bing and Google cover them. Their public `site:` results still show the old site.
- Brave: all 32 URLs submitted (German pages for the first time); its `site:` results still show old titles.
- Yandex, Seznam, Naver: through IndexNow (32 URLs, 7 Dec).
- Stage host: no hit on Google or Yahoo.

## Not done

- The AI-answer baseline covered ChatGPT (with web search) and Google AI Overview, before go-live. Claude, Perplexity
  and Brave answers were not checked; add them to the 30-day check.
- The contact email is now in the Organization JSON-LD on home and About (it is on the imprint page).

## Open for Viktor (not blocking)

- Show his LinkedIn (`https://www.linkedin.com/in/viktormalyi`), X (`https://x.com/victormalyy`) and
  `https://vmalyi.com/about/` as links on About, then add them as `sameAs` in the structured data. AI answers know him
  through these profiles as the sengi.ai founder and read "Practical AI Leadership" as a general phrase; the links tie
  the site to him.

## Follow-up (2026-12-20): 14-day index check

Record: [`index-check-2026-12-20.md`](../search-visibility/index-check-2026-12-20.md).

- Google: 32 of 32 sitemap pages indexed (URL Inspection of all 32), 0 requests.
- Bing: 7 of 32 indexed (5 new pages, 2 old-site copies), 25 "Discovered but not crawled". No crawl block found.
  27 URLs requested. Proposed site changes (to the coordinator): HTTP to HTTPS redirect, `<lastmod>` in the sitemap.
- Brave: 4 results (2 new pages, 2 old titles). Stage host: 0 results on Google, Bing and Brave.
- Spend: DataForSEO USD 0.08.
