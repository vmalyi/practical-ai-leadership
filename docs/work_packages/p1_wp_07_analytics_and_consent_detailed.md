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

**Open conflict (asked 2026-12-06, must be settled before Step 07.2):** the approved privacy page
([`docs/concept/design/privacy.html`](../concept/design/privacy.html)) says "PostHog sets no cookie and stores nothing on
your device", and no designed page has a banner or an "Analytics settings" control. This follows the site concept of
2 Dec ("PostHog stays cookie-free (memory only), so no cookie banner"). The phase decision of 6 Dec says consent "as on
sengi.ai" (opt-in banner; the choice is stored in the browser). The PAL session coordinator decides which one this
package builds; the acceptance criteria below assume the 6 Dec decision.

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

- [ ] Two new PostHog projects exist in the EU cloud: "PAL website" (production) and "PAL website Stage", as on
      sengi.ai, so Stage traffic never counts in production data (decided in P1-WP-01; the phase's "one new project" is
      the production project).
- [ ] Retention and replay settings match sengi.ai and are recorded in a release-settings file that the PAL deploy skill
      reads.
- [ ] The site code copies Sengi's init flags, sanitizer and replay masking; the event schema in
      `site/analytics/browser-event-schemas.json` lists only PAL events: page view, booking click, call-to-action click,
      ask-your-AI click, video play, analytics settings opened.
- [ ] Tests cover: the sanitizer against the pinned SDK, the event schema, `$raw_user_agent` only on `$pageview`, the
      consent storage key and its expiry.
- [ ] A Playwright test (request log, not PostHog receipt) shows no request to the PostHog host before a choice and after
      Reject, and shows the capture request after Accept, on all 16 pages.
- [ ] A real-browser check on Stage (plain Chrome, not headless) shows a page view and a booking click in the Stage
      project, on a person in the internal/test cohort.
- [ ] Both projects have the internal/test cohort and the test-account filter, so the production proof in P1-WP-11 can
      mark its events as internal test traffic.
- [ ] Link tagging: the UTM tag rules for links to the PAL site in texts that leave PAL are written down, a helper
      script builds a tagged link, and a test checks that the site keeps only allowed tags (as sengi.ai `just link` and
      `just link-check`).
- [ ] The analytics host (PostHog managed proxy on a PAL subdomain, or the direct EU host) is decided and recorded for
      P1-WP-08.
- [ ] The PAL skill placeholders `<posthog-project>` and `<link-tagging>` are filled and the skill version is bumped.

---

## Deliverables

| # | Deliverable | Description | Status |
|---|-------------|-------------|--------|
| 1 | PostHog projects | Production and Stage projects, settings file | Pending |
| 2 | Analytics code | Adapted init, sanitizer, events, consent banner, settings link | Pending |
| 3 | Tests | Unit and Playwright consent tests | Pending |
| 4 | Stage proof | Real-browser events in the Stage project, recorded in the execution record | Pending |
| 5 | Skill facts | `<posthog-project>`, `<link-tagging>` filled | Pending |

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
