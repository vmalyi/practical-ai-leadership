# Search Console: sitemap and indexing requests (release 1, steps 3 and 6)

Session "pal - website - search and AI discovery", own tab in the automation Chrome, account viktor@practical-ai-leadership.com, property `sc-domain:practical-ai-leadership.com`. Production live since 21:51:44Z.

## Sitemap (step 3)

- Before: `https://practical-ai-leadership.com/sitemap.xml` submitted 5 Apr 2026, last read 2 Dec 2026, 4 pages (old GitHub Pages site).
- 2026-12-06 about 21:56Z: resubmitted the same URL. Google: "Sitemap submitted successfully". Table: submitted 6 Dec 2026, last read 6 Dec 2026, Success, 16 discovered pages.
- Live check before: `sitemap.xml` HTTP 200, 16 `<loc>` entries.

## Indexing requests (step 6)

URL Inspection, then Request indexing (`search_console_cdp.mjs` of the Sengi project, pinned tab). Times UTC.

```
/ Indexing requested 21:57Z
/challenges/ Indexing requested 21:57Z
/about/ RESULT: Indexing requested 21:58Z
/challenges/ai-application-screening/ RESULT: Indexing requested 21:59Z
/challenges/candidate-ai-fluency-assessment/ RESULT: Indexing requested 21:59Z
/challenges/proving-ai-fluency-to-clients/ RESULT: Indexing requested 22:00Z
/challenges/ats-integration-with-ai/ RESULT: Indexing requested 22:00Z
/challenges/recruitment-crm-and-ai/ RESULT: Indexing requested 22:00Z
/challenges/candidate-outreach/ RESULT: Indexing requested 22:00Z
/challenges/hard-to-fill-roles/ RESULT: Indexing requested 22:00Z
/challenges/hard-to-fill-roles-for-agencies/ RESULT: Indexing requested 22:01Z
/challenges/team-ai-workflows/ RESULT: Quota exceeded 22:01Z
```

Quota reached after 11 requests. Left for 2026-12-07 (Todoist task "PAL website: request indexing in Search Console for the 5 remaining pages"): `/challenges/team-ai-workflows/`, `/challenges/win-clients-recruitment-agency/`, `/challenges/ai-training-for-recruiters/`, and the old URLs `/en/` and `/de/` (301 to `/`), so Google sees the redirects.
