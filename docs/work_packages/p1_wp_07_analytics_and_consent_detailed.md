# P1-WP-07: Analytics and Consent — Detailed Plan

## Parent

[Phase 1 Overview](../project_phases/P1_phase_overview.md)

## Children

None currently.

---

## Overview

The new site needs analytics with the same consent behaviour as sengi.ai: a banner with Accept and Reject, PostHog off
until Accept, the same wording, and an "Analytics settings" link in the footer. The old PostHog project of the old site
is never used again (P1-WP-03). Sengi's analytics code (`product/sengi-site/lib/analytics*.ts`, the consent components
and the event schemas in `ops/analytics/`) is the model.

Decision of 2026-12-06 (PAL session coordinator, under Viktor's rule "consent as on sengi.ai"): the consent choice stays
in the visitor's browser. Sengi stores it through its form-relay Worker; PAL release 1 has no forms, so it has no relay.
Viktor can reverse this.

**Consent conflict settled (PAL session coordinator, 2026-12-06):** the site uses the sengi.ai opt-in banner (Accept
and Reject, PostHog off until Accept, "Analytics settings" button in the footer). Reason: Viktor's decisions of 6 Dec,
"Same as sengi.ai" and "Accept browser only (Recommended)" (asked with this banner), come after the cookie-free concept
of 2 Dec. The privacy page sentence "PostHog sets no cookie" changes in P1-WP-08: PostHog uses localStorage and one
first-party cookie after Accept.

**Further decisions (PAL session coordinator, 2026-12-06):**
- Data beyond the sengi.ai set, approved: `ask_ai_prompt_opened` (assistant from a fixed list, placement),
  `demo_video_opened` (film slug; only when a visitor opens a home demo tile, since the hero films autoplay, coordinator 2026-12-06), and the internal-traffic mark. Sengi's form, blog, lead-magnet, identify,
  rage-click and error events are dropped.
- Internal test traffic: a browser whose owner sets localStorage `pal-internal-traffic` = `1` (no URL trigger) sends
  `$internal_or_test_user = true` and person processing on every event after Accept. Every other visitor stays
  personless.
- Public `phc_` tokens and project IDs live in `site/analytics/posthog-projects.json`, the only file the hygiene tests
  allow a token in. Personal API keys never enter the repo.
- Production project: the PostHog organisation allows 6 projects; "PAL website Stage" took the last slot. Viktor
  chose "Delete 230460 (Recommended)" (old agent-experiment project, no website events); it was deleted in the PostHog
  UI on 2026-12-06 after a fresh check. PostHog keeps a deleted project until its scheduled deletion
  (2026-12-08 18:51 UTC) and counted it against the limit until then. Viktor chose "Wait until 8 Dec evening
  (Recommended)" over the paid Boost package (USD 250 per month) and over reusing the old project. The release build
  refuses production without the production token. Result: the production project was created on 2026-12-08 (project
  389844) and production analytics are on since 2026-12-08.
- Analytics host: `https://eu.i.posthog.com` for release 1 unless P1-WP-10 sets up a managed proxy on a PAL subdomain
  before the release; the host is a build variable, and the privacy page names the host really used.

**Objective:** On Stage, a real browser that accepts analytics sends a page view and a booking-button click to the PAL
Stage PostHog project, marked as internal test traffic; with no choice or after Reject, no request goes to PostHog.

**Out of Scope:** the privacy text (P1-WP-08); the production proof (P1-WP-11); a stored consent record (added with the
first form, P1-WP-13); dashboards beyond the web analytics default.

Reuse source: [`2026-12-07_sengi-reuse-map.md`](../concept/2026-12-07_sengi-reuse-map.md), section P1-WP-07.

---

## Methods

| Sub-problem | Established method | Source | Why it fits |
|-------------|--------------------|--------|-------------|
| Consent | Opt-in consent before any non-essential storage or tracking | GDPR Art. 6(1)(a), § 25 TDDDG; sengi.ai implementation | Same legal basis and behaviour as sengi.ai |
| Event contract | Closed event schema (allow-list) checked in tests | sengi `ops/analytics/browser-event-schemas.json` and its tests | Stops unplanned properties from leaving the browser |
| Data minimisation | Allow-list sanitizer in `before_send`, no IP, host-only referrer | sengi `lib/analytics.ts`; GDPR Art. 5(1)(c) | Proven on sengi.ai |
| Test traffic | Internal-user cohort and test-account filter | PostHog docs, "Filter internal and test users" | Real-browser test events stay out of reports |

---

## Acceptance Criteria

- [x] (Done 2026-12-08: Stage project 385883 "PAL website Stage"; production project 389844 "PAL website") Two new PostHog projects exist in the EU cloud: "PAL website" (production) and "PAL website Stage", as on
      sengi.ai, so Stage traffic never counts in production data (decided in P1-WP-01; the phase's "one new project" is
      the production project).
- [x] (Stage; production copies it when created) Retention and replay settings match sengi.ai and are recorded in a release-settings file that the PAL deploy skill
      reads.
- [x] The site code copies Sengi's init flags, sanitizer and replay masking; the event schema in
      `site/analytics/browser-event-schemas.json` lists only PAL events: page view, booking click, call-to-action click,
      ask-your-AI click, video play, analytics settings opened.
- [x] Tests cover: the sanitizer against the pinned SDK, the event schema, `$raw_user_agent` only on `$pageview`, the
      consent storage key and its expiry.
- [x] A Playwright test (request log, not PostHog receipt) shows no request to the PostHog host before a choice and after
      Reject, and shows the capture request after Accept, on all 16 pages.
- [ ] A real-browser check on Stage (plain Chrome, not headless) shows a page view and a booking click in the Stage
      project, on a person in the internal/test cohort.
- [x] (Done 2026-12-08: Stage cohort 369397, production cohort 373889) Both projects have the internal/test cohort and the test-account filter, so the production proof in P1-WP-11 can
      mark its events as internal test traffic.
- [x] Link tagging: the UTM tag rules for links to the PAL site in texts that leave PAL are written down, a helper
      script builds a tagged link, and a test checks that the site keeps only allowed tags (as sengi.ai `just link` and
      `just link-check`).
- [x] The analytics host (PostHog managed proxy on a PAL subdomain, or the direct EU host) is decided and recorded for
      P1-WP-08.
- [x] The PAL skill placeholders `<posthog-project>` and `<link-tagging>` are filled and the skill version is bumped.

---

## Deliverables

| # | Deliverable | Description | Status |
|---|-------------|-------------|--------|
| 1 | PostHog projects | Production and Stage projects, settings file | Stage done; production waits for a project slot |
| 2 | Analytics code | Adapted init, sanitizer, events, consent banner, settings link | Done (footer button placed by P1-WP-06) |
| 3 | Tests | Unit and Playwright consent tests | Done |
| 4 | Stage proof | Real-browser events in the Stage project, recorded in the execution record | Done (2026-12-06, Stage commit 443b711) |
| 5 | Skill facts | `<posthog-project>`, `<link-tagging>` filled | Done (deploy skill 1.0.4, live verification 1.0.2) |

---

## Steps

### Step 07.1: Projects
Create the projects in the existing EU organisation; copy Sengi's project settings; mark the automation browser's person
as internal/test.

### Step 07.2: Code
Port the reuse-map rows. Remove the form-relay calls and the relay host check; keep the choice in local storage with
Sengi's expiry.

### Step 07.3: Proof
Run the tests; deploy to Stage through the PAL deploy skill; run the real-browser check.

**Validation:** request-log test green; events visible in the Stage project with the internal marker.

---

## Dependencies

- P1-WP-06: site build in `site/`.
- P1-WP-10: Stage host and Access (Step 10.2) and the ported release scripts (Step 10.3) for Stage deploys; the zone on
  Cloudflare if the managed proxy is used.

---

## Agent Feedback Loops

### Dependency Gate
`just check` passes in `site/`; Stage answers behind Access.

### Verification Checkpoints
- No PostHog request without Accept (Playwright request log).
- Events arrive in the Stage project only, never in production, during this package.

### Iteration Protocol
N/A — binary pass/fail verification.

### Commit Milestones
Code and tests; Stage proof record.

### Completion Gate
- [ ] Every acceptance criterion above is checked
- [ ] Advisor review before implementation and before push (privacy-critical, coordinator rule 6)
- [ ] All artifacts are committed; any authorized push is complete

### Escalation Protocol
- PostHog drops headless browsers: use the plain Chrome path from the live-verification skill, do not lower the bot
  filter.
- Any change to what data leaves the browser beyond the Sengi set: stop and ask the PAL session coordinator.

---

## Estimated Complexity
- Step 07.1: Low
- Step 07.2: Medium (large Sengi file, many removals)
- Step 07.3: Medium (real-browser proof)

---

## Execution Record

- 2026-12-06: Stage project "PAL website Stage" (385883) created in the EU organisation and set like the Sengi Stage
  project (IP off, Europe/Berlin, replay 100 % for 30 days, console off, Internal / Test users cohort, test filter on
  by default). Snapshot: `site/analytics/posthog-release-settings.json`.
- Public docs cleaned of Sengi and old PostHog project IDs: eb0c816. Link tagging rules and tools: 1d41798.
- Analytics and consent code: 30d9d6d. Build-variable check and wider consent spec: see the next commit on this file.
- Local evidence (Chrome, local analytics build, PostHog answered locally, no real data sent): request-log consent test
  passes on all 16 pages; Accept survives a reload; event bodies carry only schema properties; the test mark appears
  only in a marked browser.
- Stage proof, 2026-12-06 19:10 UTC: https://staging.practical-ai-leadership.com (Worker version 3e775a8b, commit
  443b711) in the automation Chrome, through Cloudflare Access. The browser was marked with
  `localStorage pal-internal-traffic = 1`, then reloaded; Accept analytics; one home demo video tile; one booking
  link (it opened the Google Calendar booking page; no slot booked). Read back in PostHog project 385883 (event
  names and marker fields only): `$set`, `$pageview`, `$web_vitals` x2, `demo_video_opened` (film
  hard-to-fill-roles), `booking_link_opened` (placement section), `$pageleave`. Every event has
  `deployment = staging` and the person property `$internal_or_test_user = true`.
- Was open on 2026-12-06 (done 2026-12-08, see the result entry below): production project "PAL website" after 18:51 UTC,
  with the Stage settings, its token committed before the release SHA is fixed. The footer withdrawal check runs on Stage after the next Stage upload (443b711 does
  not yet contain the footer button, 682c48a); the local consent spec already covers withdrawal.
- For P1-WP-08 (privacy page must mention): page views, button, booking, ask-your-AI clicks, demo video openings, and session
  replay with masking.

- 2026-12-08 (analytics-on round, tab "pal - website - analytics round"): four faults found and fixed before the
  production project exists; details in `ops/releases/release-1/analytics-round/README.md`. Stage
  `booking_link_opened` was a test fault (gzip beacon body); the cookie-after-Reject race was real in every browser
  and is fixed (persistence pinned off on Reject); `$autocapture` never passed the sanitizer (`$elements_chain`) and
  the first replay snapshot was dropped (rrweb plugin events): both fixed in the sanitizer, output fields unchanged.
- Viktor, 2026-12-08 (AskUserQuestion): goals "Traffic sources", "Interest per challenge", "Path before a booking
  click"; bookings "Clicks only (Recommended)"; replay "Keep replay on (Recommended)"; dashboard: "Yes, I need a
  dashboard placing the corresponding Posthog project. Use Posthog MCP for all this stuff."

- 2026-12-08 result (analytics production round, tab "pal - website - analytics production"): production analytics are
  ON since 2026-12-08. Details are in `ops/releases/release-1/analytics-round/README.md`.
  - PostHog project "PAL website" (id 389844, EU cloud, organisation "Practical AI Leadership") was created at about
    18:55 UTC. Settings are copied from Stage project 385883: Europe/Berlin, anonymize IPs, replay on 100 % and kept
    30 days, console log off, performance, web vitals, exceptions and heatmaps on, autocapture on.
  - Test-account filter: cohort 373889 "Internal / Test users" (made by PostHog with the new project). It has the same
    filter as Stage cohort 369397: `$internal_or_test_user = true`, or email ends with
    `@practical-ai-leadership.com`. It is on by default.
  - Token in `site/analytics/posthog-projects.json` (commit 380e02e). Settings read back in
    `site/analytics/posthog-release-settings.json`.
  - Real-browser read-back (automation Chrome 9333), 19:33:51 to 19:34:18 UTC: `$pageview` (`de_home`,
    `de_application_screening`) and `booking_link_opened` (placement `hero`) in project 389844 with
    `deployment = production` and `$internal_or_test_user = true`. `booking_link_opened` has no `route_key`.
    Evidence: `ops/releases/release-1/analytics-round/production-380e02e/posthog-readback.txt`.
  - Dashboard "PAL website - production" (id 1192512, https://eu.posthog.com/project/389844/dashboard/1192512): 7
    insights in 4 groups.
  - Open follow-up: `ops/scripts/check-posthog-settings.mjs` keeps the TEMPORARY `productionAnalyticsOff` branch. It
    no longer triggers. Removing it needs its own Stage round and a go.
