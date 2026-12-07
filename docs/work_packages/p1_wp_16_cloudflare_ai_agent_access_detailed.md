# P1-WP-16: Cloudflare AI agent access — Detailed Plan

## Parent

[Phase 1 Overview](../project_phases/P1_phase_overview.md)

---

## Overview

Viktor, 2026-12-07, via the PAL session coordinator: "super important that we activate all possible settings on Cloudflare sites to make the website accessible for AI agents. We have a ton of them. If I were in your shoes, I would activate this mode and see what's available there, including the summaries of the website, so that they can read it. Like everything, LMs.txt, everything. Ideally, that it updates automatically. Okay?"

Later, Viktor, 09:10 UTC: "For now, please activate and use everything which is available in the free version. Skip everything which Pro version offers."

**Objective:** every free Cloudflare feature that helps AI agents read the site is on, and the content they get rebuilds itself on every release.

**Out of Scope:** Pro-plan features (Markdown for Agents, Cloudflare's converter); pay per crawl (closed beta); API catalog, OAuth, MCP server card, agent skills and WebMCP files (the site has no API).

## Methods

| Sub-problem | Established method | Source | Why it fits |
|---|---|---|---|
| Markdown for agents | HTTP content negotiation: the `Accept` request header picks the format; an edge URL rewrite serves the `index.md` file built with the page | RFC 9110, section 12 | Works on the free plan, needs no per-page setting, and a build step keeps every page current |
| Page discovery | `llms.txt` list of pages plus a `rel=alternate` link from each page to its Markdown version | llmstxt.org; RFC 8288 (web linking) | Agents find the Markdown without guessing addresses |
| Search over the site | Cloudflare AI Search: hybrid retrieval (vector plus keyword), results merged with reciprocal rank fusion (RRF) | Cloudflare AI Search documentation | Managed service on the free allowance; it re-crawls by itself |

## Inventory

| Feature | Free plan | State before (7 Dec 09:00 UTC) | Target | Updates itself |
|---|---|---|---|---|
| AI crawler policies (Bot Management: ai_training, ai_search, ai_user, ai_agents.*) | yes | all "disabled" = not blocked | no change | n/a |
| Block AI bots (ai_bots_protection, legacy) | yes | disabled | no change | n/a |
| Managed robots.txt / Bot Preference Sync | yes | off (is_robots_txt_managed false, bot_preference_sync_enabled false) | stay off: Cloudflare would only add block lines; our own robots.txt already carries Content-Signal search=yes, ai-input=yes, ai-train=yes | n/a |
| Bot Fight Mode | yes | off | stay off | n/a |
| Crawler protection (link maze) | yes | disabled | no change | n/a |
| Search for Agents (beta; AI Search index, /.well-known/search, agent:* meta tags) | yes, beta, free allowance (5M ingestion tokens, 1,000 queries a month); account on Workers Free, so no charge | off | on (7 Dec 10:48 UTC) | yes, re-crawl every 24 h, finds /de/ pages through sitemap and links |
| Crawler Hints | yes | off (flag crawlhints_enabled false) | on (7 Dec 10:49 UTC) | yes |
| Markdown for Agents | no (Pro; dashboard switch disabled, API editable:false) | off | skipped per Viktor; free substitute below | - |
| Markdown versions built by the site (substitute) | yes (site code + free Transform Rule) | none | index.md per page, list in llms.txt, rel=alternate link, Transform Rule Accept: text/markdown → `<path>index.md` | yes, built on every release |
| robots.txt AI crawler list | site code | 5 AI crawlers blocked (meta-externalagent, CCBot, Bytespider, ElevenlabsCrawler, Reflectionbot) | allowed; SEO-tool and ad scrapers stay blocked (decision PAL session coordinator, 7 Dec, option a) | - |
| llms.txt, llms-full.txt, sitemap, Link header, JSON-LD | already in the build (P1-WP-09, P1-WP-14) | live | no change | yes |
| Pay per crawl | closed beta | off | off | - |

## Acceptance Criteria

- [x] Bot settings read back, no change needed (API, 7 Dec 09:05 UTC).
- [x] Site code 6029043 on main (Markdown versions, robots); `just check` green (121 tests, golden master 0 failures, Lighthouse 97/100/100/100).
- [x] Search for Agents on (API `search_for_agents` = on, 10:48:05 UTC; 4 `agent:` meta tags on production).
- [x] `/.well-known/search` answers 200 `text/markdown` (14:07 UTC; at 10:57 UTC it was 503 "Search is still getting set up").
- [x] Crawler Hints on (flag `crawlhints_enabled` true, 10:49 UTC).
- [x] Transform Rule on the Stage host (deployed 10:56 UTC): `Accept: text/markdown` on `/`, `/about/`, `/de/` gets 200 `text/markdown`; without the header, HTML.
- [x] Transform Rule on the production host (14:12 UTC), after release 8bb8dc9 (13:56 UTC) put the `index.md` files on production.
- [x] Outside proof on production, 10:57 UTC: GPTBot, ClaudeBot, PerplexityBot, Google-Extended, meta-externalagent and CCBot get 200; `llms.txt`, `sitemap.xml` and `robots.txt` answer 200.
- [x] On production, `Accept: text/markdown` on `/`, `/about/` and `/de/` gets 200 `text/markdown`; without the header, HTML (14:14 UTC, 15 of 15 requests after a 2-minute spread time).
- [x] Agent-readiness scan (isitagentready.com), 14:15 UTC: level 3 "Agent-Readable" (baseline level 2 "Bot-Aware"). markdownNegotiation and searchForAgents now pass. The checks still failing are API, OAuth, MCP and agent-card files, out of scope because the site has no API.

## Deliverables

| # | Deliverable | Description | Status |
|---|-------------|-------------|--------|
| 1 | Markdown versions in the build | `site/scripts/markdown-twins.mjs` writes `index.md` per page; list in `llms.txt`; `rel=alternate` link; `/*.md` header rule | Done (6029043) |
| 2 | robots.txt change | AI crawlers allowed; SEO-tool and ad scrapers stay blocked | Done (6029043) |
| 3 | Search for Agents on | Dashboard step by hand | Done (index building) |
| 4 | Crawler Hints on | Dashboard step by hand | Done |
| 5 | Transform Rule | Dashboard step by hand, Stage first (spec below) | Done (Stage 10:56 UTC, production 14:12 UTC) |
| 6 | Proof record | Outside checks and the agent-readiness scan | Done |

## Transform Rule (by hand)

- Name: `Markdown for agents: Accept text/markdown to index.md`
- Expression: `any(http.request.headers["accept"][*] contains "text/markdown") and ends_with(http.request.uri.path, "/") and http.host eq "staging.practical-ai-leadership.com"`
- After Stage passes, change the host test to `http.host in {"staging.practical-ai-leadership.com" "practical-ai-leadership.com"}`.
- Action: rewrite path, dynamic, `concat(http.request.uri.path, "index.md")`. The query stays unchanged.

## Execution record (2026-12-07)

- Baseline scan 09:10 UTC: level 2. It passes robotsTxt, sitemap, linkHeaders, robotsTxtAiRules and contentSignals. The next level needs markdownNegotiation.
- 09:14:07 UTC: the API toggle `search_for_agents` on worked but created no AI Search instance. `/.well-known/search` answered 404 "no AI Search instance is configured to serve this hostname", while every page advertised it. Turned off again at 09:15:39 UTC.
- Our 3 tokens (pal-website-read, pal-website-staging, pal-website-production) lack AI Search, Crawler Hints (cache flags) and Transform Rules permissions (Cloudflare error 10000, "request is not authorized"). Viktor chose dashboard clicks over token changes, and "Rules itself once manually".
- First browser attempt stopped: the shared automation browser tab switched to another session's page between snapshot and click. Nothing changed on Cloudflare (API read-back).
- Every Cloudflare write is declared to the Sengi session coordinator first (shared login).
- 10:46 UTC: declared window 10:46 to 12:00 UTC for the 3 dashboard writes, in a new own tab, with a fresh snapshot and a URL check before every click.
- Billing page read first: account on Workers Free, zone on the Free plan. The Search for Agents dialog showed no price, only "subject to AI Search pricing and plan limits".
- 10:48 UTC: Search for Agents on through Overview, Quick Actions. The dialog created the instance `search-for-agents-f358ef7dde95dc19cc7017e0e19d30b2` in namespace `default`. This is the step the API toggle skips.
- 10:49 UTC: Crawler Hints on (Caching, Configuration).
- 10:56 UTC: URL Rewrite rule deployed with the Stage host only. The first Stage request after deploy still got HTML; all later ones got Markdown (rule spread time).
- 14:07 UTC: release 8bb8dc9 live; production `/index.md` and `/de/index.md` answer 200 `text/markdown`; `/.well-known/search` answers 200 `text/markdown`.
- 14:11 UTC: declared one rule edit to the Sengi session coordinator (window 14:11 to 14:45 UTC).
- 14:12 UTC: rule host test changed to `http.host in {"staging.practical-ai-leadership.com" "practical-ai-leadership.com"}` (dashboard, own tab, URL check before each click). For about 2 minutes some production requests still got HTML; from 14:14 UTC all got Markdown.
- 14:15 UTC: agent-readiness level 3 "Agent-Readable".

## Earlier learnings

Sengi (sengi.ai) never used the Cloudflare one-click AI features. It turned managed robots.txt and Bot Preference Sync off on 2026-11-01 because they wrote training blocks, and set Content-Signal in code (Sengi docs `search-visibility/robots-txt-2026-11-01.md` and `agent-readiness-2026-11-28.md`).
