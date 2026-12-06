# Release 1: search visibility steps (prepared, not run)

Run these steps only after the production read-back has passed. Nothing here was run when this file was written.
Evidence files go in `ops/releases/release-1/` (sanitized, no tokens). Owners: **agent** = the release session;
**Viktor** = the founder in his own browser (the agent does not open Search Console or Bing).

## Facts that decide the steps

- A TXT `google-site-verification=hNnKIkGe8rcaH097jCLxla29lozF_MhfYgKCPaSRLWA` already exists on the apex
  (`~/.config/pal-website/dns-baseline/2026-12-06/registrar-probe.tsv` line 6, and `cloudflare-records-api.txt` line 7).
  It is a protected record (`ops/scripts/dns-guard.mjs`, `isProtectedMailRecord`: every MX and TXT).
- Sengi's record `docs/search-visibility/indexing-2026-11.md` lines 328-329 (2026-11-10) used the Domain property
  `sc-domain:practical-ai-leadership.com` for a URL Inspection. So a Domain property very probably exists and is
  verified for `viktor@practical-ai-leadership.com`. Step 1 confirms it. No DNS write is needed if it does.
- The IndexNow key file and the ping command are already in the repo and on `origin/main` (commit `8c064e9`,
  P1-WP-09): `site/public/e7979171cbd747e0ccc3f616f9c081a4.txt` and `site/scripts/indexnow.mjs` (run as
  `just indexnow [path ...]` in `site/`, `site/Justfile` line 66). No build-time change is needed.
- Sengi did Bing as an import from Search Console (`docs/search-visibility/indexing-2026-11.md` line 103;
  `sengi-ai-search-visibility/references/indexing.md` line 33).

## Steps

1. **Check the Search Console property exists. Owner: Viktor (browser).**
   Open Search Console as `viktor@practical-ai-leadership.com`. Look for the Domain property
   `practical-ai-leadership.com` (type: Domain, verified by DNS TXT).
   - If it is there and verified: go to step 3.
   - If it is missing: go to step 2.
   Evidence: Viktor's one-line answer, saved by the agent in `ops/releases/release-1/search-console-property.md`
   (property name, type, "verified yes/no", date).

2. **Only if the property is missing: add it. Owner: Viktor (browser); agent only reads.**
   Add property, type Domain, `practical-ai-leadership.com`. Google shows a TXT value. Expected: the same
   `google-site-verification=hNnK...LWA` value that is already in DNS, so "Verify" works at once.
   If Google shows a different value: stop. A new TXT is a DNS write and needs Viktor's go and a Cloudflare write
   declared to the PAL session coordinator. Do not remove or change the old TXT.
   Evidence: add the outcome to `ops/releases/release-1/search-console-property.md`.

3. **Submit the sitemap. Owner: Viktor (browser).**
   Search Console, Sitemaps, enter `sitemap.xml` (full URL `https://practical-ai-leadership.com/sitemap.xml`),
   Submit. Expected status "Success" and 16 discovered URLs (`site/app/sitemap.ts` lists the 16 addresses of
   `site/content/pages.json`). Before this, the agent checks `curl -s https://practical-ai-leadership.com/sitemap.xml`
   returns 200 with 16 `<loc>` entries.
   Evidence: agent saves the curl check as `ops/releases/release-1/sitemap-live-check.txt`; Viktor's status
   (or screenshot description) goes in `search-console-sitemap.md`.

4. **Ping IndexNow. Owner: agent.** After the read-back, in `site/`:
   `just indexnow` (no paths = all 16 sitemap URLs: `/`, `/challenges/`, `/about/`, `/imprint/`, `/privacy/` and the
   11 pages under `/challenges/`). It reads the live sitemap and posts to `https://api.indexnow.org/indexnow` with
   `keyLocation` `https://practical-ai-leadership.com/e7979171cbd747e0ccc3f616f9c081a4.txt`.
   Before the ping, check `curl -s https://practical-ai-leadership.com/e7979171cbd747e0ccc3f616f9c081a4.txt` returns
   the key text and HTTP 200 (the key file is in the build; this proves it is live).
   HTTP 200 or 202 passes; the script exits 1 otherwise. Never run it on Stage.
   Evidence: `ops/releases/release-1/indexnow.txt` (key-file check status, ping output line, date).

5. **Add the site to Bing Webmaster Tools. Owner: Viktor (browser).**
   Sign in at Bing Webmaster Tools with Google as `viktor@practical-ai-leadership.com`, choose Import from Google
   Search Console, pick `practical-ai-leadership.com`, grant read-only access. The imported sitemap should show
   "Success" (Sengi: shown within minutes; reports take up to days). Do this after step 3 so the sitemap comes with it.
   Evidence: `ops/releases/release-1/bing-webmaster.md` (import done, sitemap status, date).

6. **Request indexing in Google for the key pages. Owner: Viktor (browser), agent supplies the list.**
   URL Inspection, then "Request indexing". Quota is about 10 to 12 a day per property. Order: `/`, `/challenges/`,
   `/about/`, then the 11 challenge pages. Leftovers go to the next day (one Todoist task with the URL list).
   Redirected old addresses (`/en/`, `/de/`) are not requested.
   Evidence: `ops/releases/release-1/search-console-indexing-requests.md` (URL, answer, date).

7. **Brave re-fetch form (optional, from the skill). Owner: Viktor (browser).**
   `https://search.brave.com/submit-url`, one URL at a time. Evidence: `brave-submissions.md`.

8. **Follow-up checks. Owner: agent, as dated Todoist tasks.** After 14 days: `site:` search on Bing and Brave plus
   `site:staging.practical-ai-leadership.com` (Stage must never be indexed). After 30 days: AI-answer check.
   Evidence: task text names the file `ops/releases/release-1/followup-checks.md`.

## Must be in the release build

Nothing. The IndexNow key file (`site/public/e7979171cbd747e0ccc3f616f9c081a4.txt`, content equals the key),
`site/lib/indexnow.ts` and `site/scripts/indexnow.mjs` are on `origin/main` since `8c064e9`. The sitemap line in
`robots.txt` (`site/app/robots.ts` line 65) is also in. A Search Console HTML-file or meta-tag verification is not
needed because the Domain property uses the existing DNS TXT.

## Guards

- `ops/scripts/dns-guard.mjs`: refuses deletion or replacement of any MX or TXT. It does not block adding a record,
  and step 2 never deletes. No conflict with the existing TXT.
- Cloudflare snapshot (`ops/README.md` lines 73-76): the mail inventory (every MX and TXT, `_dmarc`, DKIM) must be
  byte-identical before and after the deploy. A new TXT added before the post-deploy snapshot would fail that check,
  and any later snapshot would differ from the baseline. Only step 2's fallback could cause this; it is not expected.
  If it happens, add the TXT after the post-deploy snapshot and record the new baseline.
- Stage never pings IndexNow and never gets a Search Console property.
