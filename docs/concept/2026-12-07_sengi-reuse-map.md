# Sengi reuse map for the PAL website

What each PAL work package P1-WP-06 to P1-WP-11 copies from the sengi.ai website, and what changes. Written in
P1-WP-01 on 2026-12-06 from one reading pass over the Sengi sources.

Viktor's rule for Phase 1: build the site "exactly the same as in Sengi, just for a different project". So the
default is **COPY** or **ADAPT** (copy, then change names, domain, accounts). **SKIP** is used only for Sengi parts that
PAL release 1 does not have (blog, German, tutorials, lead-magnet tools, terms pages, product sign-up). **NEW** marks
the few parts that Sengi does not have and PAL needs; each says why.

Method: software reuse inventory (Krueger, "Software Reuse", ACM Computing Surveys 24(2), 1992): one row per Sengi
asset with an adapt-or-replace decision. Every Sengi path below was checked to exist on 2026-12-06 (116 paths).

## Where things go in the PAL repo

| Placeholder in the PAL skills | PAL value set here | Sengi model |
|---|---|---|
| `<site-dir>` | `site/` (the old Next.js app in the repo root is removed in P1-WP-06) | `product/sengi-site/` |
| Release scripts and checks | `ops/scripts/`, `ops/tests/` | `ops/site/scripts/`, `ops/site/tests/` |
| `<release-dir>` | `ops/releases/` (committed release records; raw run output stays outside the repo) | `ops/site/evidence/` |
| Analytics contracts | `site/analytics/` (inside the site, so no import leaves `site/`) | `ops/analytics/` |
| Video files (P1-WP-05) | `site/public/videos/` with the folder and file names of `docs/concept/demos/page-map.md` (for example `site/public/videos/home-film/home-film.mp4` and `home-film-poster.jpg`) | none (Sengi has no MP4 hero) |
| `<page-addresses>` | [`2026-12-07_page-addresses.md`](2026-12-07_page-addresses.md) | |

Sources: Sengi root `projects/ai-consultancy/ai-consulting-projects/sengi/` in the singularity monorepo. Paths below are
relative to it. `site/…` paths are PAL paths.

This repo is public. Sengi account IDs, PostHog project IDs, tokens and secret paths are not written here; P1-WP-07
and P1-WP-10 record the PAL values where the PAL skills read them.

## P1-WP-06 Site stack and page build

| Sengi asset | Decision | What changes for PAL |
|---|---|---|
| `product/sengi-site/package.json` | ADAPT | Name `pal-site`; same pinned Next, React, posthog-js, Playwright, ESLint, Prettier, TypeScript, Lighthouse versions; `prebuild` without the terms and agent-discovery checks; `postbuild` without language scripts |
| `product/sengi-site/next.config.ts` | ADAPT | Keep `output: "export"`, `trailingSlash: true`, `images.unoptimized`; drop `turbopack.root` (it exists only for the two `ops/analytics` imports, which move into `site/analytics/`) |
| `tsconfig.json`, `eslint.config.mjs`, `.prettierignore`, `.gitignore`, `postcss.config.mjs` | COPY | Drop Sengi-only ignores (`launch-handoff`, tutorials, data files) |
| `scripts/postcss-strip-remote-font.cjs` | COPY | Keeps Google Fonts calls out of the build (fewer third parties for P1-WP-08) |
| `Justfile` | ADAPT | Keep `fmt`, `lint`, `typecheck`, `test`, `audit`, `build`, `verify`, `route-check`, `check-fast`, `check`, `browser-check`, `lighthouse`, `serve`, `deploy-staging`, `deploy-production`, `indexnow`. Drop terms, testimonials and language targets. Run `build` before `test` (Sengi's order fails in a fresh worktree: P10 follow-up of 2026-12-06) |
| `app/layout.tsx`, `not-found.tsx`, `globals.css`, `tokens.css` | ADAPT | PAL metadata, fonts (Archivo files from the designed pages), PAL design tokens from `docs/concept/design/css/`; keep skip link and the consent loader at the end of `<body>` |
| `components/brand.tsx` (header, footer) | ADAPT | PAL header and footer from the designed pages; footer "Analytics settings" button kept |
| `components/booking-link.tsx` | ADAPT | Booking URLs from P1-WP-04; keeps allowed UTM tags; emits the booking click event |
| `components/tracked-link.tsx`, `landing-cta-link.tsx` | ADAPT | PAL event names |
| `components/hero-demo*.tsx` | SKIP | Sengi's hero is a coded animation. NEW for PAL: `<video muted playsinline preload="metadata" poster>` with a play control, files from P1-WP-05 |
| Sengi content (blog, tutorials, lead magnets, onboarding, setup, terms, `app/de/**`, testimonials) | SKIP | Not in release 1 |
| `playwright.config.ts` | ADAPT | Same static web server and Chrome flag; projects Chrome, WebKit, iPhone; drop the Edge runtime helper |
| `scripts/serve_static.py` | COPY | Honours `_redirects`, so local tests see the 301s; rename the port variable |
| `tests/browser/site.spec.ts` | ADAPT | Keep the patterns: widths 320/390/768/1280/1440 with no overflow, keyboard, no-JS content, booking link keeps UTM, consent banner; new content assertions for the 16 pages |
| Node contract tests (`tests/*.test.mjs`: contracts, link-tags, privacy-claims, traffic-type, deploy-wrapper) | ADAPT | Repoint to `site/analytics/`; drop blog, tutorial, terms, German, onboarding tests |
| `scripts/verify_site.py`, `scripts/verify_routes.py` | ADAPT | 16 routes, 4 old addresses with 301, a real 404; no external host in built HTML except the allowed list |
| `scripts/lighthouse-median.mjs` | COPY | Re-check the performance threshold for pages with an MP4 |
| `scripts/verify_config.py` | ADAPT | PAL version pin, Worker names, hosts |
| `AGENTS.md`, `README.md` | ADAPT | Keep the rules: HTML is useful without JavaScript; analytics and replay off until consent; mask legal contact details |

## P1-WP-07 Analytics and consent

| Sengi asset | Decision | What changes for PAL |
|---|---|---|
| `product/sengi-site/lib/analytics.ts` | ADAPT | New project token and host; `url_allowlist` for the PAL hosts; PAL event list; remove sign-up identity and attribution code. Keep the init flags (opt-out by default, no IP, identified-only persons, sanitizer `before_send`, replay masking, `capture_pageview: "history_change"`) |
| `lib/analytics-config.ts` | ADAPT | `PAL_` / `NEXT_PUBLIC_PAL_` variable names; expected hosts = production and Stage; EU UI host kept. The form-relay host check goes or stays with the consent decision below |
| `lib/analytics-events.ts`, `instrumentation-client.ts` | COPY | Rename `sengi:` window events; trim the event union to PAL events |
| `ops/analytics/browser-event-schemas.json` | ADAPT | Moves to `site/analytics/browser-event-schemas.json` with PAL events only: page view, booking click, call-to-action click, ask-your-AI click, video play, analytics settings opened |
| `ops/analytics/acquisition-value-registry.json`, `lib/analytics-registry.ts` | ADAPT | Moves to `site/analytics/`; route keys = the 16 PAL pages; UTM and referrer-host allow-list |
| `lib/analytics-consent-state.ts`, `components/analytics-consent*.tsx`, `analytics-settings-button.tsx`, `analytics-consent-copy.ts` | ADAPT | Same banner, same Accept / Reject behaviour, same footer "Analytics settings"; copy says practical-ai-leadership.com; English only; storage key renamed |
| Consent record in `product/sengi-form-relay/` (consent and attribution endpoints, a Cloudflare database and a queue) | SKIP | Decided 2026-12-06 by the PAL session coordinator: the choice stays in the visitor's browser. The visitor sees the same banner, opt-in and wording as on sengi.ai; PostHog stays off until Accept. Release 1 has no forms, so a relay Worker and database would only add a service to run. The analytics config loses its form-relay host check. A stored consent record is added with the first form (P1-WP-13). Viktor can reverse this |
| `tests/traffic-type.test.mjs` | COPY | Only `$pageview` carries `$raw_user_agent` (PostHog needs it to tell real traffic from automation) |
| `ops/analytics` project-binding and settings validators | ADAPT | Short PAL check in the build: the token starts with `phc_` and the project ID matches the environment; a release-settings snapshot for retention, as the PAL deploy skill expects |
| Two PostHog projects (production and Stage) | ADAPT | Sengi keeps Stage events in their own project. PAL does the same, so Stage traffic never counts in production data |
| PostHog managed proxy (first-party analytics host) | ADAPT | Same pattern on a PAL subdomain; needs the zone on Cloudflare (P1-WP-10). The privacy page names the host that is really used |
| Internal-traffic marking | ADAPT | Sengi marks the automation browser's PostHog person as internal/test and filters the cohort. PAL does the same in the new project |
| Sengi dashboards, server events, product adoption | SKIP | Product analytics of Sengi |

## P1-WP-08 Legal pages and privacy check

| Sengi asset | Decision | What changes for PAL |
|---|---|---|
| `product/sengi-site/app/imprint/page.tsx` | ADAPT | Same sections (§ 5 DDG, contact, § 18 (2) MStV, dispute line); PAL text from `docs/concept/design/imprint.html`; contact masked in replay |
| `app/privacy/page.tsx` | ADAPT | Keep the sections for controller, delivery and security (Cloudflare), optional analytics and replay (PostHog EU, Art. 6(1)(a) GDPR and § 25 TDDDG), retention and withdrawal, rights. Add Google Calendar booking and the video files. Remove sign-up, billing, candidates, free tools, testimonials and the Sengi cookies. Text from `docs/concept/design/privacy.html` |
| `scripts/check-privacy-claims.mjs`, `tests/privacy-claims.test.mjs` | ADAPT | Claims file moves into `site/`; about 10 claims (retention numbers, storage keys, consent wording) tied to code constants |
| `lib/terms.ts`, `app/terms/**`, `app/service-providers/**`, legal publication scripts | SKIP | No business terms in release 1; providers become one privacy section |
| Network-log check | NEW | Sengi checked "no PostHog request before a choice" by hand. PAL metric 5 needs a repeatable proof: a Playwright test loads all 16 pages with no choice, after Reject and after Accept, and lists every request host |

## P1-WP-09 SEO basics

| Sengi asset | Decision | What changes for PAL |
|---|---|---|
| `product/sengi-site/lib/seo.ts` | COPY | Origin `https://practical-ai-leadership.com`; per-page social cards |
| `app/sitemap.ts`, `app/robots.ts` | ADAPT | 16 URLs; same bot rules and Content Signals as sengi.ai (founder decision of 2026-11-28 for sengi.ai; PAL copies it) |
| `scripts/prepare_environment_headers.mjs` | COPY | `noindex` header on Stage, as a second guard beside Access |
| `public/llms.txt`, `scripts/llms-full.mjs` | ADAPT | PAL text and page list |
| JSON-LD (`components/home-page.tsx`, `components/lead-magnets/crumbs.tsx`, `components/tutorial-page.tsx`) | ADAPT | Home: WebSite and Person (or ProfessionalService); every page except home: BreadcrumbList; challenge pages: VideoObject. FAQPage on home and the 11 challenge pages is NEW (Sengi has no FAQ markup); its text comes from the visible FAQ |
| `scripts/render-og-image.mjs`, `public/opengraph-image.*`, favicon | ADAPT | PAL card and icon (Sengi launched without a favicon and fixed it later: P10-WP-04) |
| `lib/indexnow.ts`, `scripts/indexnow.mjs`, key file | ADAPT | New PAL key; never the Sengi key |
| Title and description length test | ADAPT | Over all 16 pages, values from `docs/concept/2026-12-06_seo-pass.md` |
| Language machinery, agent discovery, SEO baseline snapshot | SKIP | English only; no MCP server |

## P1-WP-10 Cloudflare, DNS and redirects

| Sengi asset | Decision | What changes for PAL |
|---|---|---|
| `product/sengi-site/cloudflare-deploy/` (`cloudflare.config.ts`, `wrangler.config.ts`, `package.json`) | ADAPT | Worker names `pal-site-staging` and `pal-site-production`; domains `staging.practical-ai-leadership.com` and the apex; PAL account; same `workersDev: false`, `previewUrls: false`, trailing-slash and 404 handling |
| `scripts/deploy.sh`, `scripts/build_environment.sh` | ADAPT | Same skeleton (unset stray `NEXT_PUBLIC_*`, per-environment hosts and PostHog project, post-build checks, EXIT trap that deletes `.cloudflare/output` with the public token); drop Sengi validators and form endpoints |
| `public/_redirects`, `public/_headers` | ADAPT | The 4 old addresses, each with and without the closing `/`; `llms.txt` content type |
| `ops/site/scripts/deploy_environment.sh` and its guards (`validate-deploy-inputs.mjs`, `record_cloudflare_identity.mjs`, `check-release-cleanliness.mjs`, attempt ledger) | ADAPT | Port as the PAL deploy skill's checklist says: keep the clean-tree, exact-SHA, Stage-PASS, written-go and token-per-environment guards and the attempt record; remove `SENGI_APPROVAL_*`, the approval Worker and the 1Password token path; remove the form-relay deploy |
| Cloudflare CLI wrapper (`ops/infra/cf-cli/`) | ADAPT | PAL wrapper with read and operator modes and one token per environment; no 1Password and no approval Worker |
| www redirect rule and its probe (`ops/site/quality/cloudflare-www-redirect-verification.json`) | ADAPT | Same zone redirect rule www → apex, keep path and query |
| DNS cutover notes (P3-WP-03 "Production DNS cutover") | ADAPT | Export every record first; protect MX, SPF, DKIM, DMARC and verification TXT; remove only the old apex records that block the custom domain |
| Cloudflare Access on Stage | NEW | Sengi's site Stage is public with `noindex`. The PAL phase decided Access; tests and checks pass with a service token sent only to the Stage origin |

## P1-WP-11 Release

| Sengi asset | Decision | What changes for PAL |
|---|---|---|
| Release procedure (P3-WP-03 "Current operational contract", `ops/site/README.md`) | ADAPT | Stage first; production only for the exact SHA that passed Stage; evidence redone after every deploy; written go instead of the key touch |
| `ops/site/scripts/verify-remote-http.mjs`, `verify_environment.sh` | ADAPT | PAL routes, redirects, canonical, robots, sitemap, `noindex` on Stage only, www and http redirects |
| Evidence scripts (`finalize_release_evidence.mjs`, `validate_release_evidence.mjs`, manifest schemas) | ADAPT | Port as the PAL deploy skill expects (Stage PASS manifest with SHA-256, gate texts in `ops/releases/gates-<env>/`); drop the form-mail, tutorial-voice and MCP gates |
| Sengi skill helpers `scripts/website-release/` (`site_release.sh`, `cf_snapshot.py`, `matrix.mjs`, `assemble.mjs`) | ADAPT | PAL copies, named in the PAL deploy skill |
| Search Console verification record (`ops/analytics/search-console-verification.json`) | ADAPT | PAL property for the apex, sitemap submitted, URL inspection of home and 2 challenge pages |
| `scripts/indexnow.mjs` | ADAPT | Ping after the production read-back |
| Blog-only release, testimonial gate, local integration with mock mail | SKIP | No blog, testimonials gate or forms in release 1 |

## Couplings that break a plain copy

- Two imports leave the Sengi site folder: `lib/analytics.ts` and `lib/analytics-registry.ts` read JSON from
  `ops/analytics/`; nine tests read the same file. PAL keeps these files in `site/analytics/`.
- The privacy and terms code reads `docs/concept/legal` through `lib/terms.ts`; `prebuild` runs the terms and
  agent-discovery checks. PAL removes both.
- `build_environment.sh` calls eight `ops/analytics` and `ops/site` validators; `deploy.sh` logs into
  `ops/site/evidence`; `verify_config.py` reads the Sengi Cloudflare config and pins the Sengi version.
- `deploy_environment.sh` sources the Sengi Cloudflare token loader (1Password and approval Worker) and deploys the
  form relay before the site.
- Names to rename everywhere: every `SENGI_*` and `NEXT_PUBLIC_SENGI_*` variable, the storage key
  `sengi_analytics_choice_v1`, the window events `sengi:analytics-settings` and `sengi:analytics-event`, Worker names,
  hosts, the IndexNow key and the PostHog project values.

## Earlier learnings from sengi.ai

Each line names its source. The local session search (2026-12-06) found strong matches only for live verification and
analytics; for DNS, redirects and SEO it found no session evidence above 0.45 similarity, so those lines come from the
Sengi work packages.

1. Live checks run in a real browser as the live-verification skill says, never by hand-picked tool calls (founder
   correction, sessions of 2026-08-17 and 2026-08-19).
2. PostHog drops events from headless browsers; a consent proof needs a plain Chrome (P3-WP-18 release findings).
3. A request header set for a whole browser context broke the consent call; send the Stage Access headers only to the
   Stage origin and test the banner with them (P3-WP-18 release findings).
4. PostHog reads `$raw_user_agent` to tell real visits from automation; without it all page views counted as
   automation (`product/sengi-site/tests/traffic-type.test.mjs`).
5. Every allow-list sanitizer needs a test against the pinned SDK; an SDK update silently dropped `$identify`
   (P3-WP-18).
6. Opening a tagged link in a consented browser makes real page views; prove links by path and tests (session of
   2026-11-15).
7. The apex custom domain fails with Cloudflare error 100117 while an old parking record exists; remove only that
   record and keep every mail record (P3-WP-03 "Production DNS cutover").
8. After a failed or partial production deploy, read the live site before any retry; record the attempt as partial
   (P3-WP-03).
9. Production deploys only the exact SHA that passed Stage; a push between Stage and production forces a new Stage
   round (sengi.ai website release practice, 2026-11).
10. A public sentence can be pinned in the remote checks as well as in the site; grep the whole tree before a text
    change (sengi.ai release of 2026-12-05).
11. Pages need favicon, canonical and structured data from day one; Sengi fixed all three after launch (P10-WP-04).
12. Cloudflare managed `robots.txt` can add rules the site did not write; check the zone setting (P10-WP-11).
13. A page that search engines have not indexed cannot be cited by AI assistants: submit the sitemap, ping IndexNow
    (P10-WP-04, P10-WP-11).
14. The cf deploy output folder holds the public PostHog token; delete it in an EXIT trap so the secret scan stays
    green (`product/sengi-site/scripts/deploy.sh`).
15. Release checks for PostHog retention and Search Console were part of the sengi.ai launch (session of 2026-09-01).
