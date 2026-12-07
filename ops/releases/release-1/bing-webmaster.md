# Bing Webmaster Tools (release 1, step 5)

- 2026-12-06 before go-live (between 20:55Z and 21:51Z), session "pal - website - search and AI discovery", own tab in the automation Chrome.
- Signed in to Bing Webmaster Tools with Google as viktor@practical-ai-leadership.com (the account already held
  another site of Viktor's). Add a site, Import from Google Search Console, Google consent (Bing already had read
  access from that earlier import), site list showed `https://practical-ai-leadership.com/` (role Administrator, 0 sitemaps), Import.
- Result: the site opens in Bing Webmaster Tools (`/webmasters/sitemaps?siteUrl=https://practical-ai-leadership.com/`).
  No sitemap was known yet. The sitemap is submitted after production goes live (see below), so Bing does not read
  the old GitHub Pages sitemap.

## After production went live

- 2026-12-06 about 22:02Z: Sitemaps, Submit sitemap, `https://practical-ai-leadership.com/sitemap.xml`. Bing:
  "Success: https://practical-ai-leadership.com/sitemap.xml is successfully submitted for processing." Status
  "Processing", 1 known sitemap.
- URL submission: the release session's IndexNow ping (21:53:49Z, HTTP 202, 16 URLs) covers Bing. The Bing menu for
  this new site shows no "URL Submission" item.
