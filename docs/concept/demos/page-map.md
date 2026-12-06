# Page map: which hero film plays where

The hero films are HTML animations, not video files (Viktor, 6 Dec 2026: "do HTML animation ... We should default to
it"). There are 9 films; 3 of them have an in-house cut, so 12 video pages play 12 cuts. A cut is the same film opened
with a URL query: the agency cut with `?embed=1`, the in-house cut with `?embed=1&v=inhouse`. No MP4 files.

Each video page has one slot, `a.hero-demo.pal-video`, that becomes a lazy iframe. The home page also has 8 demo
buttons (`a.ch-demo`) in its challenges block; each opens a challenge film. Pages live in `docs/concept/design/`.

## Where the films go in the site

Source: `docs/concept/demos/<film>/index.html` plus `docs/concept/demos/<film>/fonts/` (Archivo 400/600/700/800,
64 KB). Copy each film folder to `site/public/videos/<film>/`, as P1-WP-01 names. A film is 27-46 KB of HTML and has
no other outside files. Embed it like this:

```html
<iframe src="/videos/hard-to-fill-roles/?embed=1" title="Demo: new candidates for hard roles"
        loading="lazy" style="width:100%;aspect-ratio:16/9;border:0"></iframe>
```

`?embed=1` hides the review bar, scales the 1920 × 1080 stage to the frame, plays only while at least half the film is
on screen, and pauses when it scrolls away or the tab is hidden. A round "Pause"/"Play" button sits in the lower right
corner (WCAG 2.2.2), and a click on the film also pauses or plays it. With `prefers-reduced-motion: reduce`, the film
shows one still frame (40 % of the film) and plays only on a click. At the end it stops on the blue end card; "Replay"
starts it again.

## The 12 video pages

| Page | Film | Cut | iframe `src` |
| --- | --- | --- | --- |
| `index.html` (home) | `home-film` | One cut | `/videos/home-film/?embed=1` |
| `01-application-screening.html` | `application-screening` | One cut | `/videos/application-screening/?embed=1` |
| `02-candidate-ai-fluency-assessment.html` | `ai-fluency-assessment` | Agency | `/videos/ai-fluency-assessment/?embed=1` |
| `02-candidate-ai-fluency-in-house.html` | `ai-fluency-assessment` | In-house | `/videos/ai-fluency-assessment/?embed=1&v=inhouse` |
| `03-ats-and-ai.html` | `ats-and-ai` | Agency | `/videos/ats-and-ai/?embed=1` |
| `03-ats-and-ai-in-house.html` | `ats-and-ai` | In-house | `/videos/ats-and-ai/?embed=1&v=inhouse` |
| `04-candidate-outreach.html` | `candidate-outreach` | One cut | `/videos/candidate-outreach/?embed=1` |
| `05-candidate-sourcing.html` | `hard-to-fill-roles` | Agency | `/videos/hard-to-fill-roles/?embed=1` |
| `05-candidate-sourcing-in-house.html` | `hard-to-fill-roles` | In-house | `/videos/hard-to-fill-roles/?embed=1&v=inhouse` |
| `06-team-ai-workflows.html` | `team-ai-workflows` | One cut | `/videos/team-ai-workflows/?embed=1` |
| `07-winning-clients-for-agencies.html` | `winning-clients` | One cut (agencies only) | `/videos/winning-clients/?embed=1` |
| `08-ai-upskilling-for-recruiters.html` | `ai-upskilling` | One cut | `/videos/ai-upskilling/?embed=1` |

## The home page's 8 demo buttons

The buttons appear in this order in the challenges block of `index.html`. Each plays the agency cut, because the home
film follows an agency recruiter.

| Button label (`aria-label`) | iframe `src` |
| --- | --- |
| "Play the demo: sourcing" | `/videos/hard-to-fill-roles/?embed=1` |
| "Play the demo: outreach" | `/videos/candidate-outreach/?embed=1` |
| "Play the demo: application screening" | `/videos/application-screening/?embed=1` |
| "Play the demo: AI fluency check" | `/videos/ai-fluency-assessment/?embed=1` |
| "Play the demo: ATS or CRM search" | `/videos/ats-and-ai/?embed=1` |
| "Play the demo: team AI skills" | `/videos/team-ai-workflows/?embed=1` |
| "Play the demo: AI upskilling" | `/videos/ai-upskilling/?embed=1` |
| "Play the demo: winning clients" | `/videos/winning-clients/?embed=1` |

## Status

All 9 films and 12 cuts are approved (Viktor, 6 Dec 2026, quoted in `DECISIONS-LOG.md`). The embed mode was tested
in Chrome for all 9 films inside an iframe: autoplay on screen, pause off screen, resume, the pause button, and the
reduced-motion still.
