# 14-day index check (2026-12-20)

Work package: P1-WP-14 (post-launch SEO and AI discovery). Todoist task 6j7fj978hF9w8Cfp. Session "pal - search -
14-day index check of the website". Release 1 went live on 2026-12-06. The sitemap has 32 URLs (16 English, 16
German). Earlier records: [`search-engine-check-2026-12-08.md`](../../ops/releases/release-1/search-engine-check-2026-12-08.md)
(8 Dec baseline and the 11 Dec re-check).

Own tabs in the automation Chrome through `sengi-bg-tab`, URL checked before every step, all own tabs closed by
15:51Z, and again after the Brave step at 15:54Z (checked in the relay's tab list). No password typed, no sign-in prompt. Times are UTC unless marked. Raw evidence (API answers, page text,
screenshots): `~/.config/pal-website/search-visibility/index-check-2026-12-20/`. DataForSEO spend: USD 0.08.

## Result

| Engine | 8 Dec | 11 Dec | 20 Dec | Action today |
|---|---|---|---|---|
| Google (URL Inspection) | 25 of 32 | 31 of 32 known | **32 of 32 indexed** | None needed |
| Bing (URL Inspection) | 2 of 32 | 2 of 32 | **7 of 32 indexed** (2 old-site copies, 5 new) | 27 URLs requested |
| Brave (public `site:`) | 2 results, old titles | not checked | **4 results**: 2 new pages, 2 old titles | `/` and `/imprint/` resubmitted (15:53Z) |
| Stage host, all three engines | Google 0, Yahoo 0, Bing not checkable | not checked | **0 on Google, Bing and Brave** | None |

No Stage hit, so nothing went to Viktor at once.

## Google

URL Inspection of all 32 sitemap URLs (15:34-15:36Z for the 8 URLs requested on 8 Dec, 15:47Z onwards for the other
25). Every live page answers "URL is on Google / Page is indexed". For each one, the Google-selected canonical is the
inspected URL. Last crawls are from 7 to 14 Dec, so every page was crawled after the release.

The 8 URLs requested on 8 Dec:

```
/challenges/team-ai-workflows/                                Indexed, last crawl 11 Dec 15:42
/de/recruiting-herausforderungen/talent-mapping-und-research/ Indexed, last crawl 10 Dec 06:50
/de/recruiting-herausforderungen/recruiting-crm-mit-ki/       Indexed, last crawl 13 Dec 23:49
/de/recruiting-herausforderungen/ki-schulung-fuer-recruiter/  Indexed, last crawl 9 Dec 18:27
/de/                                                          Indexed, last crawl 10 Dec 15:21
/imprint/                                                     Indexed, last crawl 14 Dec 14:25
/privacy/                                                     Indexed, last crawl 8 Dec 21:45
/en/  (old URL, 301 to /)                                     Not indexed: "Page with redirect" (correct)
```

The other 25 sitemap URLs are all indexed. The oldest last crawls are on 3 German challenge pages
(`ki-kompetenz-nachweisen` 7 Dec, `ats-integration-mit-ki` and `active-sourcing-mit-ki` 8 Dec). The 8 Dec count
(25 indexed, 6 not indexed) covered 31 pages and did not name the 32nd; today all 32 are indexed, so that gap is closed.

Pages report (last update 14 Dec): 54 indexed, 59 not indexed. The not-indexed rows are:

- Crawled - currently not indexed: 35. The examples are font files, `index.md` twins and `https://practical-ai-leadership.com//`.
- Alternative page with proper canonical tag: 17. The examples are `?lang=en` variants and `http://practical-ai-leadership.com/`.
- Page with redirect: 5. These are `www` (https and http), `/en/`, `/en/imprint/` and `/de/imprint/`.
- Not found (404): 2. One is a JavaScript fragment read as a URL, the other is a font file.

None of these is a sitemap page. The 54 indexed are more than the 32 sitemap pages. The DataForSEO `site:` search
(Germany, depth 100) lists 40 organic results: 28 sitemap pages and 12 hero-film pages (`/videos/...?embed=1`,
`/videos-de/...?embed=1`). The film pages answer `X-Robots-Tag: noindex, indexifembedded`. A `site:` count is only an
estimate, so URL Inspection is the count of record.

Sitemaps report: `https://practical-ai-leadership.com/sitemap.xml`, submitted 7 Dec, last read 17 Dec, Success, 32
pages. No request sent today; the indexing request quota was not used.

## Bing

URL Inspection of all 32 (15:36-15:43Z):

| State | Count | URLs |
|---|---|---|
| Indexed, new page | 5 | `/challenges/` pages `ai-application-screening` (crawl 12 Dec), `candidate-ai-fluency-assessment` (13 Dec), `proving-ai-fluency-to-clients` (12 Dec), `hard-to-fill-roles` (15 Dec), `win-clients-recruitment-agency` (10 Dec) |
| Indexed, old-site copy | 2 | `/` (crawl 29 Nov, no title, no H1), `/de/` (crawl 8 Nov) |
| Discovered but not crawled | 25 | the other 6 English challenge pages, `/challenges/`, `/about/`, `/imprint/`, `/privacy/`, and all 15 German pages except `/de/` |

Bing crawled 5 pages after the requests of 8 and 11 Dec, so its crawler can reach the site. Not one German page has
been crawled since the release.

Crawl-block check, as the 11 Dec note asked:

- Site Scan: "No scans initiated". No scan existed, and none was started.
- Crawl Control: "Default", a flat rate for all 24 hours. Not changed.
- Block URLs: "No pages found".
- robots.txt Tester: Bingbot on `/` is "Allowed". It marks one error on line 3, the `Content-Signal:` line, as an
  unknown directive. It does not block crawling.
- Live URL test (`/challenges/`): "URL can be indexed by Bing". No SEO issues.
- Notifications: no crawl alert. The home page shows 2 warnings, about too many pages with identical titles and identical meta descriptions.
- From outside: every page tested answers 200 with no `X-Robots-Tag` and no Cloudflare challenge, also with a bingbot user agent. Each page's canonical is its own production URL. `robots.txt` allows bingbot.

Other facts:

- Sitemaps page: the sitemap was last submitted and read on 8 Dec, status Success, 32 URLs. Bing has not read it in
  12 days. The tiles show "Known sitemaps 2" and "Total URLs discovered 64", but the table lists 1 sitemap.
- The sitemap has no `<lastmod>`.
- IndexNow: 32 URLs on 8 Dec, none since.
- Public Bing search `site:practical-ai-leadership.com` (bing.com, 15:49Z): "10 results". It shows old-site pages
  (`/` "Built-In AI for SMEs", `/de/`, `/en/imprint/`, `/de/imprint/`) and 4 new challenge pages. One of them is the
  plain-HTTP URL `http://practical-ai-leadership.com/challenges/ai-application-screening`.
- Plain HTTP (`http://practical-ai-leadership.com/`) answers 200 with no redirect to HTTPS. `www` redirects (301) to the apex.

Request today (15:49Z): all 25 uncrawled URLs plus the two old copies (`/`, `/de/`), 27 in one batch. Bing answered
"Success: 27 URLs submitted Succesfully"; quota 100 before, 73 after.

**Cause (probable):** no crawl block was found. Bing crawls the site slowly: a new site with few links gets a low
crawl priority, and Bing has not read the sitemap since 8 Dec. Three site-side facts may slow it more. They are not
proven causes:

1. Plain HTTP serves every page as a second copy. Bing already has one `http://` URL in its index, and its warning
   about identical titles and descriptions fits a duplicate site.
2. The sitemap gives no `<lastmod>`, so Bing has no change signal to read it again.
3. The `Content-Signal` line is the only error in Bing's robots.txt tester.

## Brave

Public search `site:practical-ai-leadership.com` (search.brave.com, 4 results):

```
https://practical-ai-leadership.com/                                             "Make AI Coding Tools Actually Work | Viktor Malyi" (old title)
https://practical-ai-leadership.com/imprint/                                     "Make AI Coding Tools Actually Work | Viktor Malyi" (old title)
https://practical-ai-leadership.com/de/recruiting-herausforderungen/ki-schulung-fuer-recruiter/  "KI-Schulung für Recruiter an ihren eigenen Aufgaben"
https://practical-ai-leadership.com/challenges/hard-to-fill-roles/               "Source Hard-to-Fill Roles In-House, Without Agency Fees"
```

On 8 Dec Brave showed 2 results, both with old titles. All 32 URLs were submitted through the form on 8 Dec. Brave
added 2 new pages, but it still holds the old titles for `/` and `/imprint/`.

## Stage host

`site:staging.practical-ai-leadership.com`:

- Google (DataForSEO, 0 organic results). The only item is an ad for Search Console.
- Bing (bing.com: "There are no results for site:staging.practical-ai-leadership.com").
- Brave ("No results found").

The Yahoo endpoint ignored `site:` today: its production query returned unrelated sites. Its Stage "0" is no
evidence, so bing.com was checked directly instead. Stage still answers `X-Robots-Tag: noindex, nofollow`. Its
`robots.txt` and canonical tags are the production ones (by design, see the indexing rules).

## Next steps

Coordinator decision (2026-12-20): steps 1 to 3 are one new package, [P1-WP-18](../work_packages/p1_wp_18_https_redirect_and_sitemap_lastmod_detailed.md). Step 4 is done.

1. Redirect plain HTTP to HTTPS (Cloudflare "Always Use HTTPS" on the zone, or a redirect rule). This is a
   Cloudflare write, so declare it to the Sengi coordinator first.
2. Add `<lastmod>` to the sitemap (`site/app/sitemap.ts`, the release date of each page). It ships through Stage
   and production.
3. After 1 and 2 are live, resubmit the sitemap in Bing and run `just indexnow` for all URLs.
4. Brave: done at 15:53Z. `/` and `/imprint/` were submitted again, and each answered "Thank you for your submission".
5. Bing re-check on 2027-01-03 (Todoist): URL Inspection of the 25 URLs. If the German pages are still not crawled,
   start a Bing Site Scan.
