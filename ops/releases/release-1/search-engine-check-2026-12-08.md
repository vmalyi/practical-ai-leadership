# Search engine check and indexing requests (2026-12-08)

Session "pal - website - search engines check and indexing", for P1-WP-14 and P1-WP-12. Viktor asked on 8 Dec to check
that Practical AI Leadership is registered on every search engine (Google, Bing, Yahoo, Brave and others) and that the
Google indexing requests are done. Own tabs in the automation Chrome through `sengi-bg-tab`, URL checked before every
step, tabs closed at 08:29Z. No password typed, no sign-in prompt. Times are UTC.

## Result per engine

| Engine | Registered | Pages known / indexed (before today's actions) | Action today |
|---|---|---|---|
| Google | Yes: Search Console, `sc-domain:practical-ai-leadership.com` | Sitemap read 7 Dec, 32 pages. URL Inspection 07:17-07:20Z: 25 of 32 indexed. Not indexed: `/imprint/`, `/privacy/`, `/challenges/team-ai-workflows/`, `/de/recruiting-herausforderungen/recruiting-crm-mit-ki/`, `/de/recruiting-herausforderungen/talent-mapping-und-research/`, `/de/recruiting-herausforderungen/ki-schulung-fuer-recruiter/`. `/de/` indexed, but last crawl 18 Nov 2026 (old site). Public `site:` (DataForSEO): 10 URLs, one old (`/en/imprint/`) | Request indexing for 8 URLs, all "Indexing requested" (below). The other 24 pages were already indexed with a crawl after their release, so they need no request |
| Bing | Yes: Bing Webmaster Tools (import from Search Console, 6 Dec) | Sitemap last read 6 Dec, 16 URLs. URL Inspection 07:22-07:42Z: 2 of 32 indexed (`/`, `/de/`, both an old version: Bing reports no title, no H1 for `/`; the live test passes). 30 "Discovered but not crawled" | Sitemap resubmitted 07:22Z (status Processing). Request indexing for all 32 URLs, each "URL submitted successfully" (quota 100 a day, 69 left) |
| Yahoo | Through Bing | Public `site:`: 4 results, all old site (`/`, `/de/` with old titles, `/en/imprint/`, `/de/imprint/`) | None needed: Yahoo search results come from Bing ([Yahoo help](https://uk.help.yahoo.com/kb/SLN35619.html)); site submission goes through Bing Webmaster Tools ([Yahoo help](https://help.yahoo.com/kb/SLN2217.html)) |
| DuckDuckGo | Through Bing (mostly) | Public `site:`: 4 results, all old site (`/en/`, `/en/imprint/`, `/de/imprint/`, `/de/` old) | None possible: no console. Links come "largely" from Bing plus DuckDuckBot ([DuckDuckGo help](https://duckduckgo.com/duckduckgo-help-pages/results/sources/)) |
| Ecosia | Through Bing and Google | Not verified: bot check | None possible: no console. Results from Bing, Google or EUSP by country and consent ([Ecosia help](https://support.ecosia.org/article/579-search-results-providers)) |
| Brave | Own index, no console | Public `site:`: 2 results, old titles (`/`, `/imprint`). 16 English pages submitted 6 Dec, German never | All 32 URLs submitted through `https://search.brave.com/submit-url`, each "Thank you for your submission" (08:17-08:29Z) |
| Yandex, Seznam, Naver | Through IndexNow | Not checked | None: IndexNow 200 for 32 URLs on 7 Dec covers them ([IndexNow FAQ](https://www.indexnow.org/faq), [Yandex](https://www.yandex.com/support/webmaster/en/indexing-options/index-now)) |
| Stage host | Must not be indexed | `site:staging.practical-ai-leadership.com`: Google 0, Yahoo 0; Bing not checkable (the API refuses `site:`) | None |

The handover's claim "Yahoo, DuckDuckGo and Ecosia use the Bing index" holds for Yahoo, holds mostly for DuckDuckGo
(own crawler too), and holds only in part for Ecosia (Bing or Google by country). Google, Brave, Yahoo, DuckDuckGo and
Ecosia are not IndexNow participants; Bing, Yandex, Seznam, Naver, Yep and Amazon are.

The Sengi package "Found by every search engine" (P10-WP-04) did Bing, IndexNow, Brave, a PerplexityBot check and a
favicon. PAL has all of them: `favicon.ico` answers 200, and `robots.txt` allows PerplexityBot and the other AI
crawlers.

## Google: indexing requests (08:12-08:16Z)

```
/challenges/team-ai-workflows/                               Discovered, not indexed  -> Indexing requested
/de/recruiting-herausforderungen/talent-mapping-und-research/ URL is unknown to Google -> Indexing requested
/de/recruiting-herausforderungen/recruiting-crm-mit-ki/       Discovered, not indexed  -> Indexing requested
/de/recruiting-herausforderungen/ki-schulung-fuer-recruiter/  Discovered, not indexed  -> Indexing requested
/de/                                                          indexed, crawl 18 Nov    -> Indexing requested
/imprint/                                                     Discovered, not indexed  -> Indexing requested
/privacy/                                                     URL is unknown to Google -> Indexing requested
/en/  (old URL, 301 to /)                                     Duplicate, Google chose another canonical -> Indexing requested
```

No "Quota exceeded". The two Todoist lists (5 English, 16 German) are closed by this: every page on them is indexed
with a crawl after its release, or was requested today.

Indexed with a crawl after the release (spot checks): `/` 7 Dec 08:31Z, `/challenges/win-clients-recruitment-agency/`
7 Dec 08:41Z, `/de/recruiting-herausforderungen/ki-kompetenz-nachweisen/` 7 Dec 20:49Z. The Page indexing report still
shows 4 Dec data (old site).

## Next check

The 14-day check (2026-12-20, P1-WP-14) re-runs: Google URL Inspection of the 8 requested URLs, Bing URL Inspection of
all 32, Brave and Yahoo `site:` searches, and `site:` for the Stage host.

## Re-check 2026-12-11

Session "pal - website - indexing re-check" (Todoist 6j833pMp2qrg5hGG), for P1-WP-14. Own tab in the automation Chrome
through `sengi-bg-tab`, URL checked before every step, tab closed at about 09:55Z. No password typed, no sign-in
prompt. Search Console opens for this property only under `/u/1/` (the `/u/0/` account has no access). Crawl times are
as the consoles show them.

### Google (URL Inspection, about 09:20-09:35Z)

```
/challenges/team-ai-workflows/                                Indexed, last crawl 8 Dec 09:17   -> no request
/de/recruiting-herausforderungen/talent-mapping-und-research/ Indexed, last crawl 10 Dec 06:50  -> no request
/de/recruiting-herausforderungen/recruiting-crm-mit-ki/       Indexed, last crawl 9 Dec 02:59   -> no request
/de/recruiting-herausforderungen/ki-schulung-fuer-recruiter/  Indexed, last crawl 9 Dec 18:27   -> no request
/de/                                                          Indexed, last crawl 10 Dec 15:21  -> no request
/imprint/                                                     Indexed, last crawl 9 Dec 14:11   -> no request
/privacy/                                                     Indexed, last crawl 8 Dec 21:45   -> no request
/en/  (old URL, 301 to /)                                     Not indexed: "Page with redirect", last crawl 9 Dec 11:21 -> no request
```

All 7 live pages of the 8 Dec request list are indexed with a crawl after their request. `/en/` is correctly out of
the index: Google follows the 301 to `/`, so a request has no effect. Google: 31 of 32 sitemap pages known indexed
(the 24 from 8 Dec plus these 7); 0 requests today; 0 left. No "Quota exceeded".

### Bing (URL Inspection, 09:44-09:49Z)

Sitemap: read 8 Dec, status Success, 32 URLs discovered.

```
/                                                                    Indexed, last crawl 29 Nov (old version: no title, no H1)  -> requested
/de/                                                                 Indexed, last crawl 8 Nov (old version)                    -> requested
the other 30 sitemap URLs                                            Discovered but not crawled                                 -> requested
```

All 32 requests answered "Success : URL submitted successfully. We will review the URL for indexation." Quota 100
before the first request, 68 after the last. No URL was "Indexed successfully" with a crawl after 8 Dec, so none was
skipped. Bing: 2 of 32 indexed (both old versions), 32 requested, 0 left.

### Next check

Unchanged: the 14-day check on 2026-12-20 (Todoist 6j7fj978hF9w8Cfp). Bing has not crawled one page in 3 days after
the 8 Dec requests; if Bing still shows "Discovered but not crawled" on 20 Dec, look for a crawl block in Bing's
Site Scan or Crawl Control before more requests.
