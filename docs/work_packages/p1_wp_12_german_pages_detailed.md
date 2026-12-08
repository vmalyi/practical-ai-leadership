# P1-WP-12: German Pages — Detailed Plan

## Parent

[Phase 1 Overview](../project_phases/P1_phase_overview.md)

---

## Overview

Release 1 (2026-12-06) is English only. `site/public/_redirects` sends `/de/` and `/de/imprint/` to the English pages.
A German version of all 16 release-1 pages was written and reviewed in a private review artifact (2026-12-06 and
2026-12-07): Viktor's comments on every page, an independent German grammar pass, a native-language review of the
German film texts, and a German SEO pass (DataForSEO, Google Germany, about USD 0.59 spent). The approved copy is kept
at `~/pal-german-preview-2026-12-06/de-plain/content/` (plain copy) and `de/content/` (with the SEO edits), and the
German films at `films-de/`.

Viktor, 2026-12-07: "the German ones look good. Could we also use the German URLs for the German version as well and
use the same mechanism for switching between languages as sengi.ai uses? It means that the German copy has been
approved."

Decisions from the PAL session coordinator, 2026-12-07:
- German slugs under `/de/`.
- Copy the sengi.ai mechanism (P10-WP-08, sengi website 1.19.0): `lib/locales.ts`, the language switch, the
  browser-language redirect with a remembered choice, canonical, hreflang, sitemap, `llms.txt`, `html lang` and the
  build checks.
- The language choice must not need consent. Store it as sengi.ai does.
- Ask Viktor "Personalberatungen" or "Personalvermittlungen" and do not block the build on it.
- Stage first, then "Stage ready" with links. The production go comes from Viktor through the coordinator. Analytics
  stay off until 2026-12-08.

**Objective:** The 16 German pages are live under `/de/` with German addresses. Every English page links to its
German page and back through an EN | DE switch. A visitor whose browser prefers German lands on the German page,
unless they chose English. Search engines see one canonical URL per language with reciprocal hreflang. A build check
fails when any of this breaks.

**Out of scope:** new German copy (the copy is approved; only the agency term may change); German blog or Resources
(P1-WP-13, P1-WP-15); other languages; analytics changes beyond keeping the visit's referrer through the redirect;
directory submissions; German LinkedIn posts beyond the ones the review artifact already shows.

---

## Earlier learnings

From sengi.ai P10-WP-08 and its independent review fixes (sengi commit `1f1c4dacf`), and the PAL search-visibility
skill (`references/languages.md`):
- One list drives every place: routes, switch, alternates, sitemap, `llms.txt`, `html lang` and the check. A page joins
  the list only together with its translation.
- One URL per language. Never `?lang` on a canonical URL. `?lang=en` is only a switch signal, not an address.
- A static export cannot set `<html lang>` per route. sengi.ai rewrites it after the build (`set-page-lang.mjs`).
- Footer and back links must load the page fully, so the redirect script runs.
- An English choice ends when the visitor opens a German page.
- The build check must also run through linked paths, not only through the page list.
- Browser tests on this Mac need `?lang=en` (or an English browser locale), because the system locale is German.
- The redirect hides the referring site. sengi.ai carries its host as `?from=` and reads it once (sengi P5-WP-08).

---

## Methods

| Sub-problem | Established method | Source | Why it fits |
|---|---|---|---|
| Tell search engines which page is which language | `hreflang` alternates per Google's spec: each page lists itself and every translation, links are reciprocal, URLs are absolute, `x-default` points to the English page, and each language page has a self-referencing canonical | Google Search Central, "Tell Google about localized versions of your page"; sitemaps with `xhtml:link` alternates | The site has two languages with one-to-one page pairs. Known limit: Google treats hreflang as a hint, not a directive. |
| Choose the language for a first visit | Language-tag matching on the browser's preference list: RFC 9110 §12.5.4 (`Accept-Language`) and RFC 4647 §3.4 "Lookup" (primary subtag) | RFC 9110, RFC 4647 | A static export has no server-side negotiation. The browser exposes the same ordered list as `navigator.languages`, and the inline script applies the lookup to it: the first entry whose primary subtag is `en` or `de` wins. `de-AT`, `de-CH` match `de`. |
| Keep the visitor's choice | Client-side state in `sessionStorage`, one key, value `en`, for the visit only | sengi.ai `LANGUAGE_CHOICE_KEY`; ePrivacy Directive Art. 5(3) and German TDDDG § 25(2) no. 2 (storage strictly needed for a service the user asked for) | The visitor asked for English by clicking EN. The entry holds no identifier, leaves no trace after the tab closes, and is never sent to a server. This is the same storage sengi.ai uses without consent. |
| Map English and German addresses | A bijective lookup table (two-column dictionary) in `content/pages.json`, with a build-time check that it is one-to-one | Standard data-structure practice | PAL uses German slugs, so sengi's prefix rule `/de` + path does not work. The table keeps one source and lets every place derive both directions. |
| Prove the setup holds | Build-time invariant checks with negative tests (each failure is provoked once in a test) | sengi.ai `scripts/verify-languages.mjs` and `tests/languages.test.mjs` | Same failure classes as sengi.ai; proven there since website 1.19.0. |

**The one change from sengi.ai:** sengi.ai builds the German URL as `/de` + the English path. PAL has German slugs, so
`localized()`, `switchTargets()`, `alternatesFor()` and the redirect script read the German address from the page
table. Each English page gets only its own German target in its inline script, so the whole table does not ship on
every page.

---

## German addresses

The slugs come from the German target phrase of each page (SEO pass, 2026-12-06). Viktor, 2026-12-07 (relayed by the coordinator): "Please make them name not only \"Herausforderung,\" but \"Recruiting-Herausforderung.\"" The other addresses stand. German nav and breadcrumb labels use "Recruiting-Herausforderungen". No slug carries the agency term
("Personalberatungen" or "Personalvermittlungen"), so that decision cannot force an address change.

| Page | English address | German address |
|---|---|---|
| Home | `/` | `/de/` |
| Challenges list | `/challenges/` | `/de/recruiting-herausforderungen/` |
| About | `/about/` | `/de/ueber-mich/` |
| Imprint | `/imprint/` | `/de/impressum/` |
| Privacy | `/privacy/` | `/de/datenschutz/` |
| Application screening | `/challenges/ai-application-screening/` | `/de/recruiting-herausforderungen/bewerbungsbetrug-erkennen/` |
| Candidate AI fluency (in-house) | `/challenges/candidate-ai-fluency-assessment/` | `/de/recruiting-herausforderungen/ki-kompetenz-von-bewerbern-pruefen/` |
| Proving AI fluency (agencies) | `/challenges/proving-ai-fluency-to-clients/` | `/de/recruiting-herausforderungen/ki-kompetenz-nachweisen/` |
| ATS integration (in-house) | `/challenges/ats-integration-with-ai/` | `/de/recruiting-herausforderungen/ats-integration-mit-ki/` |
| Recruitment CRM (agencies) | `/challenges/recruitment-crm-and-ai/` | `/de/recruiting-herausforderungen/recruiting-crm-mit-ki/` |
| Candidate outreach | `/challenges/candidate-outreach/` | `/de/recruiting-herausforderungen/active-sourcing-mit-ki/` |
| Hard-to-fill roles (in-house) | `/challenges/hard-to-fill-roles/` | `/de/recruiting-herausforderungen/schwer-zu-besetzende-stellen/` |
| Hard-to-fill roles (agencies) | `/challenges/hard-to-fill-roles-for-agencies/` | `/de/recruiting-herausforderungen/talent-mapping-und-research/` |
| Team AI workflows | `/challenges/team-ai-workflows/` | `/de/recruiting-herausforderungen/ki-skills-im-team/` |
| Win clients (agencies) | `/challenges/win-clients-recruitment-agency/` | `/de/recruiting-herausforderungen/neukunden-gewinnen/` |
| AI training for recruiters | `/challenges/ai-training-for-recruiters/` | `/de/recruiting-herausforderungen/ki-schulung-fuer-recruiter/` |

Redirects after the change: `/de` → `/de/` (trailing slash), `/de/imprint/` and `/de/imprint` → `/de/impressum/`. The
`/en/` redirects stay.

---

## Agency term in one place

The open choice is the audience label for agencies in German copy: "Personalberatungen" (recommended: the live search
results and the ICP name retained and executive search firms) or "Personalvermittlungen".
- One constant, `AGENCY_TERM_DE` (plural, with its singular and genitive forms), in `lib/locales.ts`. German copy uses
  a `{agencies}` placeholder where the label names the audience. The build fails on a leftover placeholder.
- Fixed text that is not the audience label stays literal. Example: the title "Research für Personalberatungen" uses
  the measured search phrase "Research Personalberatung" on purpose.
- After a change of the constant, the German OG images are rendered again (`scripts/render-og-image.mjs`).
- The German films are checked for the term too. A film text is not changed by the constant; a hit there is listed for
  a manual change.

---

## Acceptance Criteria

- [x] `content/pages.json` holds the German address of all 16 pages; a unit test proves the table is one-to-one and
      every German address starts with `/de/`.
- [x] The 16 German pages are built under `out/de/` from the approved copy, with German titles, descriptions,
      breadcrumbs, JSON-LD, header, footer, consent banner and skip link; no English UI string remains on a German page
      (test against the 40-string inventory from the review build).
- [x] Every page (both languages) has a self canonical, `hreflang` `en`, `de` and `x-default` (English) as absolute
      URLs, `og:locale` `en_US` or `de_DE`, and `<html lang>` that matches its language.
- [x] The sitemap lists all 32 URLs, each with both alternates and `x-default`; `llms.txt` and `llms-full.txt` list the
      German pages.
- [x] Each page shows an EN | DE switch in the header that leads to the paired page; EN carries `?lang=en`.
- [x] A browser with German first is sent from an English page to its German page before paint; query and hash carry
      over, the referring host rides along as `?from=`, and the analytics visit start reads `from` as the referrer and
      removes it from the address.
- [x] After the visitor clicks EN, English pages stay English for the visit; opening a German page ends that choice.
- [x] The language choice is stored only in `sessionStorage` (one key, value `en`); no cookie, no consent needed. The
      privacy page names it in one sentence, in English and German, and `check-privacy-claims.mjs` passes.
- [x] German films play on German pages; `videos-sync.mjs` does not overwrite them.
- [x] `scripts/verify-languages.mjs` runs in the build and fails on: an alternate whose canonical is elsewhere, a wrong
      `html lang`, alternates that are not reciprocal, a missing or non-English `x-default`, a sitemap entry without
      alternates, an alternate to a noindex page, and a German page or switch link that is not in the table. Each
      failure is proven by a negative test.
- [x] The agency term is one constant as described above; changing it is a one-line change plus an OG render.
- [x] English pages are unchanged apart from the switch, the alternates and the `?from=` handling (golden master
      diff reviewed).
- [x] The local suite passes: `fmt-check`, `lint`, `typecheck`, `test`, the browser checks in Chrome, WebKit and iPhone
      with an English locale, and the same switch and redirect tests with a German locale.
- [x] Stage: a fresh `curl` shows `/de/` 200 (no 301), all 16 German URLs 200, `/de/imprint/` 301 to `/de/impressum/`;
      a German-locale and an English-locale browser run pass; a switch round trip on a challenge page lands on the
      paired slug. Evidence under `ops/releases/<release>/stage/`.
- [x] Production after Viktor's written go (relayed by the coordinator): the same checks on production, then the
      indexing steps of the search-visibility skill (`references/indexing.md`): sitemap re-read, IndexNow, Search
      Console requests for the German pages.
      Done 2026-12-07: production 8bb8dc9 live, checks, IndexNow (HTTP 200, 32 URLs) and the sitemap resubmit in
      `ops/releases/german-pages/record.md`. The Google indexing requests hit the daily quota; the 16 German URLs
      are carried in the Todoist task "PAL website: request indexing in Search Console for the 16 German pages"
      (due 2026-12-08), as the indexing reference prescribes for leftovers.

---

## Deliverables

| # | Deliverable | Description | Status |
|---|---|---|---|
| 1 | German content | Approved German copy imported into `site/content/de/` (first build commit) | Pending |
| 2 | Language core | `lib/locales.ts` with the page table helpers, the redirect script and `AGENCY_TERM_DE` | Pending |
| 3 | German routes | `app/de/...` routes with German slugs, locale through components, German OG images and films | Pending |
| 4 | Switch and redirect | EN \| DE switch in the header; inline redirect script on English pages; `?from=` handling | Pending |
| 5 | Search signals | Canonical, hreflang, sitemap alternates, `llms.txt`, `llms-full.txt`, `og:locale`, `html lang` postbuild | Pending |
| 6 | Build check | `scripts/verify-languages.mjs` in the build with negative tests | Pending |
| 7 | Redirects and privacy | `_redirects` updated; privacy sentence in both languages | Pending |
| 8 | Release | Stage evidence, then production evidence after the go | Pending |

---

## Dependencies

- Release 1 live (P1-WP-11): met, production live since 2026-12-06.
- The release lane: granted by the PAL session coordinator for this package.
- Viktor's agency-term answer: not blocking; the default is the term in the approved copy until he answers.
- Production go: Viktor's written go, relayed by the coordinator.

---

## Agent Feedback Loops

### Dependency Gate

Worktree at the current `origin/main`. The approved German copy exists at `~/pal-german-preview-2026-12-06/`.

### Verification Checkpoints

1. Content import: the German JSON parses and `types.ts` checks pass.
2. Language core: unit tests for the table, `alternatesFor`, `switchTargets` and the redirect script (run in a VM
   context with stubbed `navigator.languages`, `location` and `sessionStorage`).
3. Build: `npm run build` writes 32 pages; `verify-languages.mjs` passes; its negative tests fail as expected.
4. Browser: Playwright with `locale: "en-US"` for the existing suite, plus a German-locale project for the redirect.
5. Stage and production as in the acceptance criteria.

### Iteration Protocol

N/A — binary pass/fail checks.

### Commit Milestones

1. This work package and the phase table.
2. German content import.
3. Language core, routes, switch, redirect, search signals and build check (one commit per working, tested step).
4. Stage evidence.
5. Production evidence.

### Completion Gate

Work is NOT complete until:
- [x] Every acceptance criterion above is checked
- [x] Stage and production evidence are committed
- [x] The phase overview shows the final status

### Escalation Protocol

- A failing check after two attempts with different approaches goes to the coordinator with both attempts.
- Any Cloudflare change outside `_redirects` is declared to the coordinator first.
- Questions for Viktor go to him in the session tab only for the agency term; all other questions go to the coordinator.

---

## Estimated Complexity

Medium: the mechanism exists on sengi.ai; the new parts are the slug table and moving the German UI strings from the
review patches into locale-aware components.

## Completion

Status 2026-12-07: production live (SHA 8bb8dc9, version `9cc4b751-a752-48e3-bec2-3c3cbade6670`). Go: Viktor,
"Sentence approved, go for production" (this session's tab) and "go to production" (coordinator's tab, about 13:45 UTC).
Evidence: `ops/releases/german-pages/` (Stage rounds 1 to 4, production checks, IndexNow). Added on the way: the German
film fit audit (`just films-fit`), the content and page parity tests. Open: Search Console requests for the 16 German
pages.
Complete 2026-12-07; the Google indexing requests run from the Todoist task after the quota resets.
Indexing done 2026-12-08: 13 of 16 German pages were already indexed; Google requests for the other 3 and `/de/`, Bing
and Brave for all 16 (`ops/releases/german-pages/record.md`, section "Search engines").

Record completion with a commit `feat(P1-WP-12): ...` and the release evidence paths.
