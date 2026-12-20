Parent context: [README.md](README.md) · Project docs: [docs/README.md](docs/README.md) · Phases: [docs/project_phases/](docs/project_phases/)

# practical-ai-leadership.com agent guide

This repo holds the website of Practical AI Leadership (PAL) and its project docs. The site is a static Next.js export
built from the reference site's stack, with PAL content, design and release tooling.

## Repo rules

The monorepo rules in [the singularity root AGENTS.md](../../../../AGENTS.md) apply. In short:

- Work on `main` only. Do not create branches.
- Agent sessions commit in their own detached worktree under `.claude-worktrees/`, never in the shared checkout.
- Stage explicit paths. Never use `git add -A`.
- Never bypass git hooks.
- Push only when the owner of the work package says so.

## Where things live

| Path | What it is |
|---|---|
| `site/` | The site: `app/` pages, `components/`, `content/` (all approved copy), `lib/`, `analytics/`, `scripts/`, `tests/`, `public/`, `cloudflare-deploy/` |
| `ops/` | Release tooling and its tests (P1-WP-10): `scripts/`, `tests/`, `releases/`, `cf-cli/`, `STAGE-FIRST-DEPLOY.md`. See [ops/README.md](ops/README.md) |
| `docs/concept/` | Concept, page rules, `design/` (the approved HTML pages), `demos/` (the hero films), page addresses, reuse map |
| `docs/project_phases/`, `docs/work_packages/` | Phase overview and work packages (P1-WP-01 to P1-WP-11) |
| `wireframe-*.html`, `copy-recruiting-icp-v1.md` | Earlier wireframes and copy. Not part of the build |

Content files in `site/content/`:

- `pages.json`: the 16 pages, with design file, address and breadcrumb.
- `home.json`, `about.json`, `challenges-list.json`, `shared.json`: page copy and shared blocks.
- `challenges/*.json`: one file per challenge page.
- `imprint.html`, `privacy.html`: legal text, inserted as written.
- `booking-links.json`: one booking link per page.
- `video-map.json`: hero film per page.
- `seo.json`: titles and descriptions (P1-WP-09).
- `golden-master-allow.json`: the allowed differences from the design.

Pages are `site/app/**/page.tsx`. Shared blocks are in `site/components/`; each file starts with a comment that says
what it renders and where it is used. Analytics code and contracts are in `site/lib/analytics*.ts`, `site/analytics/`
and `site/components/analytics-*.tsx` (P1-WP-07). SEO code is in `site/lib/seo.ts`, `site/lib/structured-data*.ts`
and `site/app/sitemap.ts` (P1-WP-09).

## Site rules

- The HTML is useful without JavaScript. JavaScript only adds behaviour (carousel, tabs, menu, consented analytics).
- Analytics and session replay stay off until consent.
- Replay masks all element attributes and blocks elements with the class `ph-no-capture` (`site/lib/analytics.ts`). Contact details on the legal pages must be masked in replay. The `ph-mask` marker is not yet in `site/content/*.html`: it belongs to P1-WP-08 (legal). Do not claim it is done.
- Approved copy is never changed in the build. The golden master (`just golden-master`) compares each built page
  with its designed page in `docs/concept/design/`. Every intended difference needs an entry in
  `site/content/golden-master-allow.json` with a reason and an owner. Read its `_doc` field before you add one.
- No `#` links on built pages. Booking buttons use `site/content/booking-links.json`.
- The "ask your AI" prompts carry the final page addresses from `docs/concept/2026-12-07_page-addresses.md`.
- The Resources link stays hidden in release 1.
- The hero films are HTML films. Copy them byte for byte from `docs/concept/demos/` with `just videos-sync`. Do not
  edit `site/public/videos/`. Hero films autoplay in a lazy iframe. Only the 8 home demo tiles fire the
  `pal:video-play` DOM event, on click-to-open. The site reads the film's `#emb` and `#tm` elements, so every film must keep them.
- No reference-site names and no analytics tokens outside the allowed files. The repo-hygiene test
  (`site/tests/repo-hygiene.test.mjs`) enforces this.
- Nothing in `site/` imports a path outside `site/`.
- Public copy follows the Writing rules below. Use `/meta-clear-copy-writing` for new public text.

## Commands

Run them in `site/`. Run `just --list` for the full list.

| Command | What it does |
|---|---|
| `just dev-ready` | `npm ci`, then installs the Playwright Chrome and WebKit browsers |
| `just check-fast` | `fmt-check`, `lint`, `typecheck` |
| `just check` | The full gate, in this order: `fmt-check`, `lint`, `typecheck`, `build`, `test`, `seo-copy`, `audit`, `verify`, `route-check`, `golden-master`, `page-check`, `lighthouse` |
| `just browser-check` | Playwright specs in `site/tests/browser/` on three projects: chrome, webkit, iphone |
| `just serve` | Serves `site/out/` on port 8788. Set `PAL_SITE_PORT` when another worktree uses that port |
| `just fmt` | Formats the code |
| `just videos-sync` | Copies the 9 hero films to `site/public/videos/` |
| `just analytics-browser-check` | Browser tests on a local analytics build (banner, consent proof). Not part of `check`. It rebuilds without analytics at the end |
| `just config-check` | Checks the Cloudflare config in `site/cloudflare-deploy/` |

`just build` must run before the checks that read `site/out/`, so a fresh worktree needs the build first.
The release tooling in `ops/` has its own checks: run `just check` in `ops/` (shell lint and tests).

## SEO (P1-WP-09)

- Titles and descriptions: `site/content/seo.json` only; pages call `pageMetadata("<pages.json id>")` from `site/lib/seo.ts` (canonical, Open Graph, X card, `/og/<id>.png`). `just seo-copy` checks them against `docs/concept/2026-12-06_seo-pass.md`; change both together.
- Structured data: `<PageJsonLd id/>` (`site/components/page-json-ld.tsx`) at the end of `<main>`, built from the same FAQ data and pages.json breadcrumb that render the page; `npm test` compares markup and visible text on the built pages. No VideoObject while films are HTML animations.
- Sitemap and robots: `site/app/sitemap.ts` (from pages.json), `site/app/robots.ts`; `site/public/llms.txt` lists every page — update it when a page is added.
- Sitemap dates: `lastModified` / `lastModifiedDe` in `site/content/pages.json` are the day the page's copy last changed on production. Set the date to the release day when you change that page's copy; layout, footer and film changes do not move it. `site/app/sitemap.ts` writes them as `<lastmod>`; a test checks them (P1-WP-18).
- Social cards and icons: `node scripts/render-og-image.mjs` in `site/` after a page headline changes.
- Stage noindex: `node scripts/prepare_environment_headers.mjs staging|production` after `next build` (deploy build step). IndexNow after a production release: `just indexnow`.

## Release

Stage and production deploys go only through the `consulting-pal-website-deploy` skill. Production needs the written
go from Viktor (P1-WP-11). The Justfile recipes `deploy-staging` and `deploy-production` are guarded and refuse to run
without the deploy inputs. Do not call them by hand. After a production release, `just indexnow` pings IndexNow.

## Before a change

1. Read the work package in `docs/work_packages/` and the page rules in `docs/concept/2026-12-04_page-rules.md`.
2. Run `just dev-ready` in `site/` if `node_modules` is missing.
3. Find the content file or component first. Change copy only when the owner of the copy approved it.

## After a change

1. Run `just check-fast` in `site/`.
2. Run `just check`. Run `just browser-check` when the change touches layout, consent or navigation.
3. If `golden-master` fails on a deliberate difference, add an allow entry with reason and owner. Otherwise fix the build.
4. Update the work package record in `docs/work_packages/` when the scope or the result changes.
5. Commit with explicit paths in your own worktree. Do not push without the go.


## Writing rules — inherits from root

Public-facing docs in this project follow the **Writing rules** section in
the singularity root [`AGENTS.md`](../../../../AGENTS.md): no cryptic shorthand
codes (`F1`, `B1`, `A1`, `F2`, `READY_F1`, etc.) in prose — use
self-documenting names. Default to `/meta-clear-copy-writing` for any new
public-facing doc. Self-check before commit: grep for `\bF1\b|\bB1\b|\bA1\b|\bF2\b`
outside framework-scoring contexts; rewrite hits in prose with the
descriptive name.
