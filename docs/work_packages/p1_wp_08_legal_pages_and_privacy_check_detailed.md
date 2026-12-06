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

- [ ] A Playwright test loads each of the 16 pages with no choice, after Reject and after Accept, and writes the list of
      request hosts; the only hosts are the site host, the analytics host after Accept, and the hosts the privacy page
      names. Booking pages (Google Calendar) load only after a click.
- [ ] The privacy page names every host in that list with purpose and legal basis: Cloudflare (delivery, security),
      PostHog EU (analytics and replay after Accept), Google (Calendar booking after a click; Search Console), and any
      other host the log shows.
- [ ] The section "Browser storage and cookies" describes the browser-only consent choice (storage key, expiry,
      withdrawal through "Analytics settings"); no sentence mentions a consent cookie or a stored consent record.
- [ ] The deferred note "Stored consent record: add with the first form (P1-WP-13)" is recorded in this file and in the
      phase overview.
- [ ] Retention numbers on the privacy page equal the PostHog project settings from P1-WP-07.
- [ ] The claim registry test passes; the imprint keeps the § 5 DDG, § 18 (2) MStV and small-business wording as on
      sengi.ai, and contact data is masked in session replay.
- [ ] The advisor reviews the privacy text change before implementation and before push.
- [ ] The PAL skill placeholder `<third-parties>` is filled and the skill version is bumped.

---

## Deliverables

| # | Deliverable | Description | Status |
|---|-------------|-------------|--------|
| 1 | Network-log test | Host list per page and consent state | Pending |
| 2 | Legal pages | Imprint and privacy page in `site/` with the rewritten storage section | Pending |
| 3 | Claim registry | Privacy claims tied to code constants | Pending |
| 4 | Skill facts | `<third-parties>` filled | Pending |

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
- [ ] Every acceptance criterion above is checked
- [ ] Old → new text of the privacy page recorded in the execution record
- [ ] All artifacts are committed; any authorized push is complete

---

## Estimated Complexity
- Step 08.1: Medium
- Step 08.2: Low (one section plus provider lines)
