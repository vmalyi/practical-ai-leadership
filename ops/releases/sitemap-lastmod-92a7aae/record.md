# Release: HTTPS redirect and sitemap lastmod (P1-WP-18, 92a7aae)

- Change: 7501c16. Every page in `site/content/pages.json` has `lastModified` and `lastModifiedDe` (2026-12-07, the last
  production release that changed page copy). `site/app/sitemap.ts` writes them as `<lastmod>`. The test
  `site/tests/sitemap-lastmod.test.mjs` checks them. 92a7aae adds a fresh PostHog settings read (16:00 UTC, no setting
  changed). The zone setting `always_use_https` went from `off` to `on` after the production read-back.
- Go: Viktor, 2026-12-20 about 17:00 CET, "Yes, after Stage passes (Recommended)", relayed word for word by the PAL
  coordinator. Recorded in `ops/releases/gates-production/written-go.txt` (last section). It covers the production
  deploy, the zone setting switch, and the Bing sitemap resubmit and IndexNow. The PAL coordinator held all other
  pushes to main from the push of 92a7aae to this record.
- Class: website-integrated (SEO file). Local `just check` was green before the push (176 tests, Lighthouse median 95).
- Stage (92a7aae): guarded deploy 2026-12-20 16:02 UTC (guard Lighthouse median 95), Worker `pal-site-staging` version
  `050a3201-d2e7-42fb-b830-cc4f12542fe7`, attempt `deployment-attempts/staging/20261220T160218Z-54156/`.
  - Mail inventory: identical.
  - Command checks: 10 of 10 PASS.
  - Sitemap (`stage/curl-sitemap-check.txt`): 32 URLs, 32 `<lastmod>2026-12-07</lastmod>`, `x-robots-tag: noindex, nofollow`.
  - Playwright, `--workers=2`: chrome 250 passed, webkit 186 passed, iphone 165 passed, 0 failed (`stage/`).
  - Manifest: `stage-pass-manifest-92a7aae.json`, SHA-256 `6ff4750b03f0091df6d8ea8970652e68e1e837c15b8c9fab5f3bd10dfce54eae`.
- Production (92a7aae): guarded deploy 16:18 UTC (guard Lighthouse 95, 95, 95), Worker `pal-site-production` version
  `3161b84e-3518-4eb2-b24f-9fae930889fe`, attempt `deployment-attempts/production/20261220T161837Z-84589/`.
  - DNS and mail: no DNS change; 8 DNS records (5 mail); the mail inventory is byte-identical before and after.
  - Command checks: 10 of 10 PASS.
  - Sitemap (`production/curl-sitemap-check.txt`): 32 URLs, 32 `<lastmod>2026-12-07</lastmod>`, and `/` has no `x-robots-tag`.
  - Playwright, `--workers=2`: chrome 250 passed, 0 failed, 2 skipped; webkit 186 passed, 0 failed, 66 skipped; iphone 165 passed, 0 failed, 87 skipped (`production/`).
- HTTPS switch (`production/always-use-https-switch.txt`, `production/curl-https-redirect.txt`): declared by message to
  the Sengi coordinator through the PAL coordinator, window 16:25 to 16:55 UTC. The approval client takes no zone
  settings (`CHANGE_PRODUCTS` in the Sengi `ops/infra/approval/src/index.mjs`).
  - 16:25:07 UTC: API write with the PAL production token (`cf.sh operator production zones settings edit
    always_use_https --body '{"value":"on"}'`). Read-back `on`.
  - 16:25:34 UTC redirect proof: plain HTTP on the apex (with path and query), `www` and the Stage host each answer 301
    to the same URL on HTTPS, then 200. `http://…/en/` answers 301 to HTTPS, then the old-address 301 to `/`.
  - Rollback: the same setting back to `off`.
- IndexNow (`production/indexnow.txt`): 16:25:40 UTC, HTTP 200 for 32 URLs.
- Bing (`production/bing-sitemap-resubmit.md`): 16:26 UTC, "Re-submit" of the sitemap answered "Success:
  https://practical-ai-leadership.com/sitemap.xml is successfully submitted for processing." The row then read: last
  submit 12/20/2026, status Processing, 32 URLs. The tiles still say 2 known sitemaps and 64 URLs, and the table lists 1.
- Analytics: not re-proved. The change does not touch analytics or consent, and the consent and analytics specs in the
  Playwright suite passed on Stage and production.
- Live version re-read at 16:33 UTC: `3161b84e-3518-4eb2-b24f-9fae930889fe` at 100%. Verdict: PASS.
