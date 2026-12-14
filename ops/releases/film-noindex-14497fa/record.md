# Release: noindex, indexifembedded on the hero film pages (SHA 14497fab60049a3e496c57043aa0b0733b84ff5f)

- Problem: Search Console mail of 2026-12-14 (new reason "Not found (404)"). Google crawls the hero films at
  `/videos/*` and `/videos-de/*` as standalone pages and read a JavaScript fragment in 3 films as a relative link.
- Change: 15d6fc0 adds `X-Robots-Tag: noindex, indexifembedded` for `/videos/*` and `/videos-de/*` in
  `site/public/_headers` (test in `site/tests/seo.test.mjs`). No robots.txt disallow: Google must still fetch the films
  for the embeds. 14497fa refreshes the PostHog settings read of both projects (no value changed; the production
  guard refuses a read older than 24 hours). The film SVG string is not changed: the film sources belong to the film
  session. "Validate fix" in Search Console is not started: PAL coordinator decision of 2026-12-14 (the 2 URLs are not
  real pages).
- Class: website-integrated (SEO file). Full local gate, Stage, production.
- Go: Viktor, 2026-12-14, "Make the fix (Recommended)", in `ops/releases/gates-production/written-go.txt` (last section).
- Stage: first guarded try refused before any attempt (Lighthouse performance median 88 < 90). Second try deployed
  2026-12-14 07:56 UTC, Worker `pal-site-staging` version `0cc52dd4-6709-48ef-85e2-86c4b0866cf5`, attempt
  `deployment-attempts/staging/20261214T075600Z-83583/`. Command checks 10 of 10 PASS. Playwright, `--workers=2`:
  chrome 244 passed, 0 failed, 2 skipped; webkit 180 passed, 0 failed, 66 skipped; iphone 159 passed, 0 failed,
  87 skipped. Film pages answer with the film header (`stage/header-check.txt`, plus the Stage-wide
  `noindex, nofollow`); the application-screening challenge film plays (`stage/film-play-check.txt`).
- Stage PASS manifest: `stage-pass-manifest-14497fa.json`, SHA-256
  `f51184b0c4fa79c8fa4977a7fb239332961fcfadcae9ebf2ee8b464145e6337f`.
- Production: guarded tries 1 to 4 refused before any attempt (Lighthouse performance median 88 each time). Try 5
  deployed 2026-12-14 08:16 UTC (median 93), Worker `pal-site-production` version
  `fa7194c3-fa72-4b60-ad2c-0a15ad58b66d`, attempt `deployment-attempts/production/20261214T081638Z-91796/`. No DNS or
  other Cloudflare change; 8 DNS records (5 mail), mail inventory byte-identical before and after.
- Production checks: command checks 10 of 10 PASS (no `X-Robots-Tag` on the 16 pages). `curl -sI`: the 6 film pages of
  the 3 reported films (EN and DE) and `/videos/home-film/?embed=1` answer 200 with `x-robots-tag: noindex,
  indexifembedded`; `/` and `/challenges/ai-application-screening/` have no `x-robots-tag`
  (`production/header-check.txt`; the first read 35 s after the upload still got old edge copies on 2 pages). The
  challenge film plays (`#tm` 2.6 s to 5.6 s in 3 s, `production/film-play-check.txt`). Playwright, `--workers=2`:
  chrome 244 passed, 0 failed, 2 skipped; webkit 180 passed, 0 failed, 66 skipped; iphone 159 passed, 0 failed,
  87 skipped. Live version re-read at 08:31 UTC: still `fa7194c3`.
- IndexNow: not sent (no page changed).
- Finding, outside this release: the guard Lighthouse score is a coin flip. The home hero film box (`.hero-demo`) has a
  layout-shift race: CLS 0.149 in most runs (score 86 to 90), 0.024 in some (score 95 to 96). Today 6 of 8 guarded
  tries refused. The same happens on an untouched `origin/main` build. A fix needs its own commit, Stage round and go.
