# P1-WP-04: Google Calendar Booking Pages — Detailed Plan

## Parent

[Phase 1 Overview](../project_phases/P1_phase_overview.md)

## Children

None currently.

---

## Overview

Every button on the new site books a call. Viktor (2026-12-06): create in the practical-ai-leadership Google workspace
"multiple new slots, which start with PAL as a prefix": "PAL – <call type> – <area title>", one call for next steps and
one for working together, "exactly as in Sengi, but one for all". Sengi already runs such booking pages (Google Calendar
appointment schedules), including "Working together" (`iE16wK6wVCa31GNs9`).

**Objective:** Eleven booking pages exist and work, and P1-WP-06 has a map of which button opens which page.

| Booking page | Used by |
|---|---|
| Viktor Malyi - Discovery call - Application screening | `01-application-screening` |
| Viktor Malyi - Discovery call - Candidate AI fluency | both `02-…` pages |
| Viktor Malyi - Discovery call - ATS/CRM and AI | both `03-…` pages |
| Viktor Malyi - Discovery call - Candidate outreach | `04-candidate-outreach` |
| Viktor Malyi - Discovery call - Hard-to-fill roles | both `05-…` pages |
| Viktor Malyi - Discovery call - Team AI workflows | `06-team-ai-workflows` |
| Viktor Malyi - Discovery call - Winning clients | `07-winning-clients-for-agencies` |
| Viktor Malyi - Discovery call - AI upskilling | `08-ai-upskilling-for-recruiters` |
| Viktor Malyi - Discovery call (general) | home, challenges list, about |
| Viktor Malyi - Next steps | follow-up emails (not on the site) |
| Viktor Malyi - Working together | follow-up emails (not on the site) |

**Out of Scope:** Wiring the links into pages (P1-WP-06); analytics on clicks (P1-WP-07); changing Sengi's pages.

---

## Methods

Not applicable: an operations task in Google Calendar; settings are copied from the existing Sengi booking pages.

---

## Recorded Settings of the Sengi Booking Pages (2026-12-06)

Read in the practical-ai-leadership workspace calendar (viktor@practical-ai-leadership.com), nothing saved. The
"Working together" link `iE16wK6wVCa31GNs9` opens the page named **"sengi.ai: Moving forward together"**.
"sengi.ai: Onboarding" and "30 min with Viktor" were not read: no PAL page copies them.

| Setting | sengi.ai: Discovery Call | sengi.ai: Next Steps | sengi.ai: Moving forward together |
|---|---|---|---|
| Length | 30 min | 30 min | 60 min |
| Hours (Mon–Fri, Berlin time) | 09:00–18:00 | 09:00–17:00 | Mon 08:00–17:00, Tue–Fri 09:00–17:00 |
| Scheduling window | 20 days ahead to 12 hours before | at most 14 days ahead | 7 days ahead to 4 hours before |
| Buffer time | 30 min | 30 min | 30 min |
| Maximum bookings per day | 3 | 2 | 1 |
| Guests can invite others | on | on | on |
| Calendars checked | PAL, Family <-> PAL, v.stratus, simpleclub; avoid conflicts | same | same |
| Video | Google Meet | Google Meet | Google Meet |
| Booking form | first name, surname, email (default); no email verification | same | same |
| Payment / cancellation policy | none | none | none |
| Email reminders | 1 hour and 10 minutes before | 1 hour and 10 minutes before | 1 hour and 10 minutes before |
| Description | "We talk about your needs in sourcing candidates and if sengi.ai can help." | "Final details on sengi.ai" | "Final details on how we work together next." |

Template per PAL page: the nine discovery pages copy Discovery Call, "Viktor Malyi - Next steps" copies Next Steps,
"Viktor Malyi - Working together" copies Moving forward together. Descriptions cannot be copied (they name sengi.ai).
Note: the daily maximum counts per page, so nine discovery pages at 1 each still allow up to nine discovery calls on one day.
Google Calendar has no "duplicate" action for booking pages, so each page is built by hand.

**Viktor's decisions (2026-12-06):**
- "Viktor Malyi - Working together" is a **new page**. "sengi.ai: Moving forward together" and its link stay unchanged.
- Descriptions: each discovery page uses the approved "In a short discovery call, we look at ..." sentence of its
  challenge page (shared pages 02, 03, 05 use the in-house "your team" wording; 03 says "the ATS or CRM you use").
  "Viktor Malyi - Discovery call (general)" uses the home page sentence. "Viktor Malyi - Next steps": "We agree on the next steps for
  your team." "Viktor Malyi - Working together": "Final details on how we work together next."
- Later the same day, for **all PAL pages**: at most **one booking per day**, bookable at most **5 days ahead** and at
  least **12 hours before**, with **30 minutes buffer**. This replaces the copied Sengi window and daily maximum.
- Rename the Sengi pages to the same form ("Sengi – Discovery call" and so on). Done, then undone the same day: the
  Sengi booking sync (`sengi-status/src/calendar-sync.mjs`, `TITLE_PREFIX = "sengi.ai:"`) skips any booking whose
  title does not start with "sengi.ai:". The rename waits for that code change (open point for the Sengi sessions).
- The Sengi pages keep their own window and daily maximum; the new rule covers the PAL pages only.

**Agent choice:** the general page is named "Viktor Malyi - Discovery call" ("(general)" was only the label in the table above).

---

## Rename 2026-12-06

Renamed 2026-12-06 per Viktor. Reason (Viktor, 2026-12-06): the names must look right in invitees' calendars. Verbatim:
"you need to rename all booking pages on google workspace to "Viktor Malyi - Practical AI Leadership - [CALL TYPE] Because otherwise all these appointments look really weird in people's calendars."

The same day Viktor shortened the form: ""Viktor Malyi - Practical AI Leadership - Discovery call - Hard-to-fill roles" is to long - drop "Practical AI Leadership"".

Final rule: "PAL – <call type>[ – <area>]" became "Viktor Malyi - <call type>[ - <area>]" (plain hyphen).
The booking links did not change; only the titles changed. The tables above show the new names.
All 11 public links were opened after the rename and show the new names and free times. Google has no separate
event-title field; a booked event is titled with the booking page name plus the guest's name in brackets.

---

## Acceptance Criteria

- [x] The settings of the existing Sengi booking pages (length, buffer, hours, booking form questions, reminders,
      video link) are recorded here, and the PAL pages copy them unless Viktor decides otherwise.
- [x] All 11 PAL booking pages exist in the practical-ai-leadership workspace calendar with the names above.
- [x] Each page's public link opens in a private browser window and shows free times (checked, not booked).
- [x] Whether "Viktor Malyi - Working together" is a new page or the existing `iE16wK6wVCa31GNs9` renamed is Viktor's
      recorded decision.
- [x] `docs/concept/2026-12-07_booking-links.md` maps each page file to its booking URL for P1-WP-06.

---

## Deliverables

| # | Deliverable | Description | Status |
|---|-------------|-------------|--------|
| 1 | Booking pages | 11 Google Calendar appointment schedules | Done (2026-12-06) |
| 2 | Link map | `docs/concept/2026-12-07_booking-links.md` | Done (2026-12-06) |

---

## Steps

### Step 04.1: Read the Sengi pages
Open the existing booking pages in Google Calendar and record their settings.

### Step 04.2: Create the PAL pages
Create the 11 schedules by hand in the browser (Google Calendar has no API for appointment schedules). Use the
automation browser through the coordinator; never type blind.

### Step 04.3: Check and map
Open every public link in a private window; write the link map.

---

## Dependencies

- None. The challenge list is final.

---

## Agent Feedback Loops

**Verification:** each public link shows free times.

**Commit:** commit the link map and this file in this worktree.

**Completion gate:**
- [x] Every acceptance criterion above is checked
- [x] No test booking was made on a real calendar slot
- [x] All artifacts are durably recorded; authorized commits are complete

---

## Estimated Complexity
- Step 04.2: Medium (11 pages by hand in a browser)
