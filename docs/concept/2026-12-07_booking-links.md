# Booking Links for the PAL Website

Every call button on practical-ai-leadership.com opens a Google Calendar booking page in the
practical-ai-leadership workspace calendar. This map tells P1-WP-06 which link goes on which page.
Created 2026-12-06 by P1-WP-04.

## Page file → booking link

| Page file (`docs/concept/pages/site/`) | Booking page | Booking link |
|---|---|---|
| `01-inbound-application-screening.html` | PAL – Discovery call – Application screening | https://calendar.app.google/hyauhWrCPcW2UPGE7 |
| `02-candidate-ai-fluency-assessment.html` | PAL – Discovery call – Candidate AI fluency | https://calendar.app.google/vnFTJRmWVYGitJV46 |
| `02-candidate-ai-fluency-in-house.html` | PAL – Discovery call – Candidate AI fluency | https://calendar.app.google/vnFTJRmWVYGitJV46 |
| `03-ats-and-ai.html` | PAL – Discovery call – ATS/CRM and AI | https://calendar.app.google/oRPkL61UcTNHoMZ47 |
| `03-ats-and-ai-in-house.html` | PAL – Discovery call – ATS/CRM and AI | https://calendar.app.google/oRPkL61UcTNHoMZ47 |
| `04-candidate-outreach.html` | PAL – Discovery call – Candidate outreach | https://calendar.app.google/sH1nHZX9BHQXML9t7 |
| `05-candidate-sourcing.html` | PAL – Discovery call – Hard-to-fill roles | https://calendar.app.google/AP8nUiWHnvgcEiAC9 |
| `05-candidate-sourcing-in-house.html` | PAL – Discovery call – Hard-to-fill roles | https://calendar.app.google/AP8nUiWHnvgcEiAC9 |
| `06-team-ai-workflows.html` | PAL – Discovery call – Team AI workflows | https://calendar.app.google/mabMkKvLnQkstrU1A |
| `07-winning-clients-for-agencies.html` | PAL – Discovery call – Winning clients | https://calendar.app.google/eKjWWtbf9Ete5waz5 |
| `08-ai-upskilling-for-recruiters.html` | PAL – Discovery call – AI upskilling | https://calendar.app.google/7bEXAc6Nu3LAKDg36 |
| `home.html` | PAL – Discovery call | https://calendar.app.google/UTkWQ9PTNfo4yAY28 |
| `challenges.html` | PAL – Discovery call | https://calendar.app.google/UTkWQ9PTNfo4yAY28 |
| `about.html` | PAL – Discovery call | https://calendar.app.google/UTkWQ9PTNfo4yAY28 |

## Links for follow-up emails (not on the site)

| Booking page | Use | Booking link |
|---|---|---|
| PAL – Next steps | After a first call | https://calendar.app.google/brAPW1egVPm47kw78 |
| PAL – Working together | Final details before an engagement | https://calendar.app.google/NxPKiKtHgDvmdcLR7 |

## Settings of all 11 pages

- Length 30 minutes (Working together: 60 minutes).
- Hours Monday to Friday, Berlin time: discovery pages 09:00–18:00; Next steps 09:00–17:00;
  Working together Monday 08:00–17:00, Tuesday to Friday 09:00–17:00.
- Bookable at most 5 days ahead and at least 12 hours before the start (Viktor, 2026-12-06).
- One booking per page per day and 30 minutes buffer (Viktor, 2026-12-06).
- Checks the PAL, Family, private and simpleclub calendars for conflicts.
- Google Meet link, default booking form (first name, surname, email), email reminders 1 hour and 10 minutes before.

## Check

On 2026-12-06 every link was opened in a separate browser that was not signed in to Google. Each page showed its
name and free times (Monday 7 to Thursday 10 December; Friday 11 December is blocked by an all-day event).
No test booking was made.

The Sengi booking pages keep their old names ("sengi.ai: Discovery Call" and so on). Viktor asked to rename them to the
"Sengi – ..." form. The rename was done and then undone the same day, because the Sengi booking sync
(`sengi/product/sengi-status/src/calendar-sync.mjs`, `TITLE_PREFIX = "sengi.ai:"`) only handles bookings whose title
starts with "sengi.ai:". New names need that code to change first.

Note on the daily limit: Google counts it per booking page. With nine discovery pages at one booking each, up to nine
PAL discovery calls can still fall on the same day.
