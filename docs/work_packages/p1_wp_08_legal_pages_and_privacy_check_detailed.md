# P1-WP-08: Legal Pages and Privacy Check — Detailed Plan

## Parent

[Phase 1 Overview](../project_phases/P1_phase_overview.md)

## Children

None currently.

---

## Overview

The imprint and the privacy page are designed and approved ([`imprint.html`](../concept/design/imprint.html),
[`privacy.html`](../concept/design/privacy.html)) in the sengi.ai legal-minimum style. The phase metric asks that both
name every third party the site loads, checked against the network log of each page. Sengi checked "no PostHog request
before a choice" by hand and has no repeatable network-log check; PAL adds one.

Decision of 2026-12-06 (PAL session coordinator): consent stays in the browser (P1-WP-07). Only the section "Browser
storage and cookies" is rewritten for that; the rest keeps the legal minimum.

The approved privacy text describes cookie-free PostHog with nothing stored on the device and names Attio (used for
forms). The consent decision in P1-WP-07 (open conflict, see there) and the network log decide which sentences change;
every change to approved text is shown old → new to the PAL session coordinator.

**Objective:** Every third-party host that any of the 16 pages contacts is named on the privacy page (and on the imprint
where the law asks), proven by a repeatable network-log test.

**Out of Scope:** business terms; a stored consent record; German legal pages (P1-WP-12).

**Deferred:** Stored consent record: add with the first form (P1-WP-13).

Reuse source: [`2026-12-07_sengi-reuse-map.md`](../concept/2026-12-07_sengi-reuse-map.md), section P1-WP-08.

---

## Methods

| Sub-problem | Established method | Source | Why it fits |
|-------------|--------------------|--------|-------------|
| Third-party inventory | Network request log per page (HAR-style capture) in three consent states | W3C HAR practice; Playwright `page.on("request")` | Gives a complete, repeatable host list |
| Text-to-code link | Claim registry: each privacy claim tied to a code constant, test fails on drift | sengi `scripts/check-privacy-claims.mjs` | Proven on sengi.ai |
| Disclosure content | GDPR Art. 13 information duties; § 5 DDG; § 18 (2) MStV | Statutes | Legal minimum, as on sengi.ai |

---

## Acceptance Criteria

- [x] A Playwright test loads each of the 16 pages with no choice, after Reject and after Accept, and writes the list of
      request hosts; the only hosts are the site host, the analytics host after Accept, and the hosts the privacy page
      names. Booking pages (Google Calendar) load only after a click. Done locally, 64/64 (four states); the Stage
      and production runs belong to P1-WP-11.
- [x] The privacy page names every host in that list with purpose and legal basis: Cloudflare (delivery, security),
      PostHog EU (analytics and replay after Accept), Google (Calendar booking after a click; Search Console), and any
      other host the log shows. Search Console not named (PAL session coordinator decision, see the record).
- [x] The section "Browser storage and cookies" describes the browser-only consent choice (storage key, expiry,
      withdrawal through "Analytics settings"); no sentence mentions a consent cookie or a stored consent record.
      The key name is left out of the short text (coordinator); claim `consent-key` ties it to the code.
- [x] The deferred note "Stored consent record: add with the first form (P1-WP-13)" is recorded in this file and in the
      phase overview.
- [x] Retention numbers on the privacy page equal the PostHog project settings from P1-WP-07. Stage project; production re-check in P1-WP-11.
- [x] The claim registry test passes; the imprint keeps the § 5 DDG, § 18 (2) MStV and small-business wording as on
      sengi.ai, and contact data is masked in session replay. Replay payload check in P1-WP-11.
- [ ] The advisor reviews the privacy text change before implementation and before push. Partly: reviewed before
      implementation; the short text (Viktor's answer) was pushed first and reviewed after the push, no change needed.
- [x] The PAL skill placeholder `<third-parties>` is filled and the skill version is bumped.

---

## Deliverables

| # | Deliverable | Description | Status |
|---|-------------|-------------|--------|
| 1 | Network-log test | Host list per page and consent state | Done (10d1bde) |
| 2 | Legal pages | Imprint and privacy page in `site/` with the rewritten storage section | Done (18c49bc, 63a71e4) |
| 3 | Claim registry | Privacy claims tied to code constants | Done (a94f3c6, 63a71e4) |
| 4 | Skill facts | `<third-parties>` filled | Done (skills b1793b93) |

---

## Steps

### Step 08.1: Log
Write the network-log test; run it locally and on Stage; save the host list in the execution record.

### Step 08.2: Text
Compare the host list with the approved privacy text; rewrite the storage section; add missing hosts in the
legal-minimum style. Show the old and new text to the PAL session coordinator before the push.

**Validation:** network-log test and claim registry test green on Stage.

---

## Dependencies

- P1-WP-06: built pages. P1-WP-07: consent code, analytics host and retention settings. P1-WP-10: Stage and the
  ported release scripts (Step 10.3) for the Stage run of the network-log test.

---

## Agent Feedback Loops

**Verification:** the host list from the test equals the list on the privacy page.

**Commit:** test, then text; push only in a lane the PAL session coordinator grants.

**Completion gate:**
- [ ] Every acceptance criterion above is checked (all but the advisor-before-push point; Completed on the PAL
      session coordinator's word, 2026-12-06)
- [x] Old → new text of the privacy page recorded in the execution record
- [x] All artifacts are committed; any authorized push is complete

---

## Estimated Complexity
- Step 08.1: Medium
- Step 08.2: Low (one section plus provider lines)

---

## Execution Record (2026-12-06)

Session "pal - website - legal pages and privacy". Commits: claim checker a94f3c6; network-log test and privacy
text listed in the DONE line to the PAL session coordinator.

### Network log (Step 08.1)
Test: `site/tests/browser/network-hosts.spec.ts`. It loads each of the 16 pages in four states (no choice, Reject,
Accept, Accept then withdrawal through "Analytics settings"). It records request hosts, local-storage keys and cookie
names in `site/test-results/network-hosts/<page>--<state>.json`. Run: local build with analytics on
(`NEXT_PUBLIC_PAL_DEPLOYMENT=local`, Stage project token, `eu.i.posthog.com`), Chrome, the webdriver flag hidden
(posthog-js sends nothing from an automated browser), events answered locally, so no data reached PostHog.
Result 2026-12-06: 64 of 64 pass. The same set on all 16 pages:

| State | Hosts | Local storage | Cookies |
|---|---|---|---|
| No choice | site host | none | none |
| Reject | site host | `pal-analytics-consent` | none |
| Accept | site host, `eu.i.posthog.com` (`/e/`, `/s/`), `eu-assets.i.posthog.com` (`/array/<token>/config`, JSON) | `pal-analytics-consent`, `ph_<token>_posthog`, `__ph_opt_in_out_<token>` | `ph_<token>_posthog` |
| Accept, then withdraw | as Accept (requests before the withdrawal) | `pal-analytics-consent`, `ph_<token>_posthog` | `ph_<token>_posthog` |

No Google host on page load in any state; fonts and hero films are self-hosted. Hosts that Cloudflare adds on Stage
and production are not visible locally: the Stage run stays open for P1-WP-11 (the spec runs there with the shared
live-target fixture). After a withdrawal the PostHog cookie and entry stay (no requests after the withdrawal per the P1-WP-07 withdrawal test);
reported to P1-WP-07 as an optional clean-up.

### Text (Step 08.2): old -> new
Viktor, 2026-12-06, on the first draft: "Please, could you not go crazy in all the details you've been explaining
there? I love the one which you have been recommending to me, but please don't go into crazy details. Only things
which are really required there." The PAL session coordinator then set the scope: what GDPR Art. 13 and § 25 TDDDG
require, about half the length. Final text:
- "Website analytics" OLD: "We use PostHog to count page visits and button clicks ... PostHog sets no cookie and stores
  nothing on your device ... our legitimate interest ... under Article 6(1)(f) GDPR. We delete the data when we no
  longer need it for this purpose." NEW: "Website analytics stay off unless you select Accept analytics. Then PostHog
  (EU cloud) records the pages you visit, your clicks and your device type, and a replay of your visit with contact
  details and typed text masked. We use this to improve the website. PostHog stores no IP address or location, and we
  do not use the data for advertising. The legal basis is your consent under Article 6(1)(a) GDPR and Section 25
  TDDDG. PostHog keeps events for up to 7 years and replays for up to 30 days."
- NEW section "Browser storage and cookies": "Your analytics choice is stored in your browser for up to 180 days. After
  you accept, PostHog also stores a random identifier in a cookie and in your browser's storage. You can change your
  choice at any time through Analytics settings in the website footer."
- "Discovery calls and emails": new first sentence: "The booking buttons open Google Calendar booking pages; your
  browser contacts Google only when you click one."
- Unchanged: Who is responsible, Website hosting (Cloudflare), Service providers, Your rights. Imprint text unchanged.
- On purpose unlike sengi.ai: no consent cookie, no stored consent record, no deletion promise on withdrawal (no relay).
- Word count: the two analytics sections have 140 words; the page has 448.

### Settings read-back (Stage project 385883, PostHog MCP, 2026-12-06)
`anonymize_ips` true; `session_recording_retention_period` 30d; `capture_console_log_opt_in` false. The GeoIP
transformation is enabled in the project, and every event leaves the sanitizer with `$geoip_disable` true (claim
`no-location`); PostHog docs: "To skip it for a single event, set the `$geoip_disable` property to `true`". No event was
stored at the first read. Second read, 2026-12-06 after the P1-WP-07 Stage browser proof: 7 events, 0 with
`$geoip_*`, 0 with `$ip`, 7 with `$geoip_disable` true.

**For P1-WP-11:** the production project "PAL website" (created after 8 Dec) must have the same settings: discard IP
on, GeoIP skipped per event (or the transformation off), replay retention 30 days, console logs off. The release
session re-reads both projects and the claims check (`node scripts/check-privacy-claims.mjs`) before the production
go; the claims read `projects.0` of `site/analytics/posthog-release-settings.json` (Stage today).

### Acceptance criteria
- Network-log test: done locally (64/64); Stage run open (P1-WP-11).
- Privacy page names every host: Cloudflare, PostHog EU (`eu.i.posthog.com`, `eu-assets.i.posthog.com` as "PostHog
  (EU cloud)"), Google (Calendar on a click; Workspace); Attio (customer records). Search Console: not named. Viktor,
  6 Dec: "There is absolutely no need to go into each and every tiny detail."; the legal-pages skill lists Search
  Console under "Leave out"; the PAL session coordinator decided to leave it out; it loads nothing on the pages.
- "Browser storage and cookies": done (expiry, PostHog cookie, withdrawal through "Analytics settings"); the storage
  key name is left out on the coordinator's short-text decision (claim `consent-key` still ties the code); no consent
  cookie or stored record mentioned (claim `opt-in` forbids them).
- Deferred note: in this file and in the phase overview (Key Learnings, P1-WP-01 entry).
- Retention equals the release settings: claims `event-retention`, `replay-retention` (Stage project).
- Claim registry: `site/legal/privacy-claims.json`, 13 claims, `node scripts/check-privacy-claims.mjs` green. Imprint:
  § 5 DDG and § 18 (2) MStV kept; the sengi.ai imprint has no small-business line, so "small-business wording as on
  sengi.ai" means no VAT ID (§ 19 UStG), as now. Contact data masked: `class="ph-mask"` on 4 imprint blocks and the
  privacy controller block (claims `imprint-mask`, `privacy-mask`); no other page shows contact data.
- Advisor reviewed the text before implementation.
- Skill: `<third-parties>` filled in consulting-pal-website-deploy; legal-pages.md updated in
  consulting-pal-website-development.
