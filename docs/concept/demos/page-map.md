# Page map: which hero film plays where

Each video page has one slot, `a.hero-demo.pal-video`, that plays the film named here. The home page also has 8 demo
buttons (`a.ch-demo`) in its challenges block; each opens a challenge film. Pages live in `docs/concept/design/`; films
live in `docs/concept/demos/<film>/`.

Every film is recorded with `record.py` from the skill `consulting-pal-website-hero-videos-creation` to an MP4 (H.264,
`faststart`, no audio, 1920 × 1080) and a JPEG poster. The files sit next to the film's `index.html`:
`<film>.mp4` and `<film>-poster.jpg`, and for an in-house cut `<film>-in-house.mp4` and `<film>-in-house-poster.jpg`.
The in-house cut is the same animation opened with `?v=inhouse`.

## The 12 video pages

| Page | Film | Cut | Files |
| --- | --- | --- | --- |
| `index.html` (home) | `home-film` | One cut | `home-film/home-film.mp4` |
| `01-application-screening.html` | `application-screening` | One cut | `application-screening/application-screening.mp4` |
| `02-candidate-ai-fluency-assessment.html` | `ai-fluency-assessment` | Agency | `ai-fluency-assessment/ai-fluency-assessment.mp4` |
| `02-candidate-ai-fluency-in-house.html` | `ai-fluency-assessment` | In-house | `ai-fluency-assessment/ai-fluency-assessment-in-house.mp4` |
| `03-ats-and-ai.html` | `ats-and-ai` | Agency | `ats-and-ai/ats-and-ai.mp4` |
| `03-ats-and-ai-in-house.html` | `ats-and-ai` | In-house | `ats-and-ai/ats-and-ai-in-house.mp4` |
| `04-candidate-outreach.html` | `candidate-outreach` | One cut | `candidate-outreach/candidate-outreach.mp4` |
| `05-candidate-sourcing.html` | `hard-to-fill-roles` | Agency | `hard-to-fill-roles/hard-to-fill-roles.mp4` |
| `05-candidate-sourcing-in-house.html` | `hard-to-fill-roles` | In-house | `hard-to-fill-roles/hard-to-fill-roles-in-house.mp4` |
| `06-team-ai-workflows.html` | `team-ai-workflows` | One cut | `team-ai-workflows/team-ai-workflows.mp4` |
| `07-winning-clients-for-agencies.html` | `winning-clients` | One cut (agencies only) | `winning-clients/winning-clients.mp4` |
| `08-ai-upskilling-for-recruiters.html` | `ai-upskilling` | One cut | `ai-upskilling/ai-upskilling.mp4` |

Each poster has the same path with `-poster.jpg` in place of `.mp4`.

## The home page's 8 demo buttons

The buttons appear in this order in the challenges block of `index.html`. Each plays the agency cut, because the home
film follows an agency recruiter.

| Button label (`aria-label`) | Film |
| --- | --- |
| "Play the demo: sourcing" | `hard-to-fill-roles/hard-to-fill-roles.mp4` |
| "Play the demo: outreach" | `candidate-outreach/candidate-outreach.mp4` |
| "Play the demo: application screening" | `application-screening/application-screening.mp4` |
| "Play the demo: AI fluency check" | `ai-fluency-assessment/ai-fluency-assessment.mp4` |
| "Play the demo: ATS or CRM search" | `ats-and-ai/ats-and-ai.mp4` |
| "Play the demo: team AI skills" | `team-ai-workflows/team-ai-workflows.mp4` |
| "Play the demo: AI upskilling" | `ai-upskilling/ai-upskilling.mp4` |
| "Play the demo: winning clients" | `winning-clients/winning-clients.mp4` |

## Storage

P1-WP-01 names no place for video files, so the files stay in the repo next to each film. If the build moves them
(for example to a Cloudflare store), only the "Files" column changes.

## Status

The MP4 and poster files are recorded only after Viktor approves each film; his approvals go into `DECISIONS-LOG.md`
with the date.
