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
| PAL – Discovery call – Application screening | `01-application-screening` |
| PAL – Discovery call – Candidate AI fluency | both `02-…` pages |
| PAL – Discovery call – ATS/CRM and AI | both `03-…` pages |
| PAL – Discovery call – Candidate outreach | `04-candidate-outreach` |
| PAL – Discovery call – Hard-to-fill roles | both `05-…` pages |
| PAL – Discovery call – Team AI workflows | `06-team-ai-workflows` |
| PAL – Discovery call – Winning clients | `07-winning-clients-for-agencies` |
| PAL – Discovery call – AI upskilling | `08-ai-upskilling-for-recruiters` |
| PAL – Discovery call (general) | home, challenges list, about |
| PAL – Next steps | follow-up emails (not on the site) |
| PAL – Working together | follow-up emails (not on the site) |

**Out of Scope:** Wiring the links into pages (P1-WP-06); analytics on clicks (P1-WP-07); changing Sengi's pages.

---

## Methods

Not applicable: an operations task in Google Calendar; settings are copied from the existing Sengi booking pages.

---

## Acceptance Criteria

- [ ] The settings of the existing Sengi booking pages (length, buffer, hours, booking form questions, reminders,
      video link) are recorded here, and the PAL pages copy them unless Viktor decides otherwise.
- [ ] All 11 PAL booking pages exist in the practical-ai-leadership workspace calendar with the names above.
- [ ] Each page's public link opens in a private browser window and shows free times (checked, not booked).
- [ ] Whether "PAL – Working together" is a new page or the existing `iE16wK6wVCa31GNs9` renamed is Viktor's
      recorded decision.
- [ ] `docs/concept/2026-12-07_booking-links.md` maps each page file to its booking URL for P1-WP-06.

---

## Deliverables

| # | Deliverable | Description | Status |
|---|-------------|-------------|--------|
| 1 | Booking pages | 11 Google Calendar appointment schedules | Pending |
| 2 | Link map | `docs/concept/2026-12-07_booking-links.md` | Pending |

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
- [ ] Every acceptance criterion above is checked
- [ ] No test booking was made on a real calendar slot
- [ ] All artifacts are durably recorded; authorized commits are complete

---

## Estimated Complexity
- Step 04.2: Medium (11 pages by hand in a browser)
