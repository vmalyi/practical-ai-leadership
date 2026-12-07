# Production checks after go-live (P1-WP-14), 2026-12-06 about 21:55Z

## AI and search crawler access (HTTP status by user agent)

```
200 / curl/8
200 /challenges/ats-integration-with-ai/ curl/8
200 / Claude-User/1.0
200 /challenges/ats-integration-with-ai/ Claude-User/1.0
200 / ChatGPT-User/1.0
200 /challenges/ats-integration-with-ai/ ChatGPT-User/1.0
200 / GPTBot/1.2
200 /challenges/ats-integration-with-ai/ GPTBot/1.2
200 / ClaudeBot/1.0
200 /challenges/ats-integration-with-ai/ ClaudeBot/1.0
200 / PerplexityBot/1.0
200 /challenges/ats-integration-with-ai/ PerplexityBot/1.0
200 / OAI-SearchBot/1.0
200 /challenges/ats-integration-with-ai/ OAI-SearchBot/1.0
200 / Googlebot/2.1
200 /challenges/ats-integration-with-ai/ Googlebot/2.1
200 / bingbot/2.0
200 /challenges/ats-integration-with-ai/ bingbot/2.0
```

PAL Cloudflare zone (read-only, `cf.sh read bot-management get`): `fight_mode: false`, AI bot, crawler and training protection all `disabled`, `is_robots_txt_managed: false`. So nothing at the edge stops assistant fetchers or training crawlers, unlike another site of Viktor's before 2026-11-28.

## Discovery files

```
robots.txt 200 text/plain
sitemap.xml 200 application/xml
llms.txt 200 text/plain; charset=utf-8
llms-full.txt 200 text/plain; charset=utf-8
e7979171cbd747e0ccc3f616f9c081a4.txt 200 text/plain
```

`/` sends `Link: </llms.txt>; rel="describedby"; type="text/plain"`. `robots.txt` carries `Content-Signal: search=yes, ai-input=yes, ai-train=yes` and the sitemap line. `sitemap.xml` has 16 `<loc>`.

## Old GitHub Pages URLs

```
/en/ 301 -> https://practical-ai-leadership.com/
/de/ 301 -> https://practical-ai-leadership.com/
/en/imprint/ 301 -> https://practical-ai-leadership.com/imprint/
/de/imprint/ 301 -> https://practical-ai-leadership.com/imprint/
/en 301 -> https://practical-ai-leadership.com/
/de 301 -> https://practical-ai-leadership.com/
```

## Rich Results Test (by URL, production, Googlebot smartphone)

- `/`: 2 valid items: Organization, and Local businesses (from the ProfessionalService type) with 4 non-critical issues: missing "telephone", "priceRange", "address" and "image", all marked optional (read 23:09 Berlin). No page shows a phone, price or address, so they stay out. Crawled 6 Dec 2026 23:05:13 Berlin.
- `/challenges/ats-integration-with-ai/`: 1 valid item, Breadcrumbs.
- `/challenges/candidate-outreach/`: 1 valid item, Breadcrumbs.
- FAQPage markup is on these pages but is not listed: Google no longer shows FAQ rich results for a site like this one, so the test does not list it. No errors.
