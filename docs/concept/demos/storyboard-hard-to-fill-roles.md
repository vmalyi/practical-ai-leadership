# Storyboard: hard-to-fill roles demo (draft 1, 6 Dec 2026)

Page: `docs/concept/design/05-candidate-sourcing.html` (agency) and `05-candidate-sourcing-in-house.html`.
Slot: `a.hero-demo.pal-video.demo-ph`, 16:9. Silent, no voice, no subtitles. Target length: 30 s. Format: 1920 × 1080.

## The one story

A recruiter gets a hard role from a client. In Claude, the recruiter agrees the position, sees the market, and gets
one long list from the CRM and the open market, where a person the agency already knows is checked with the same
proof as the new names.

Every beat comes from a line of page 05:

| Beat | Page line it shows |
| --- | --- |
| 1 Agree the position | "the brief marks every must-have that cannot be proven online" |
| 2 Map the market | "how many people match each must-have that can be checked online, so you and your client can add, drop or soften one" |
| 3 Build the long list | "searches your CRM and the open market together"; "ranks the people you already know with the same proof checks" |
| 4 Result | "Every name on the list comes with proof of why the person fits"; output box "Long list: people with proof why they fit" |

## Demo data (all made up)

- Role: Head of Fraud Risk, payments scale-up, Berlin. No company name on screen; employers appear only as types
  ("a card issuer", "a neobank"), as in the Sengi tutorials.
- Must-haves:
  1. 6+ years in payments fraud or risk (checked online)
  2. Took a fraud model live (checked online)
  3. Has led a risk team (checked online, rarely shown)
  4. In Berlin or will move there (checked online)
  5. Has worked through a regulator audit (cannot be proven online: interview question)
- Known person from the CRM: Lea Hartmann, last contact 2024, CRM title "Fraud Analyst" (old).
- Other names on the list: Jonas Brandt, Mira Okafor, Tobias Lenz, Sara Nyberg.
- Counts on the market map (made up): "Has led a risk team" shown on few checked profiles; change line
  "Has led a risk team as a plus. If yes: 34 → 120 profiles."
- Long-list result (made up): 41 people, 9 of them from your CRM, each Fit or Might fit.

Product words used as sengi.ai shows them: "Which must-haves limit the result", "How each change affects the result",
"If yes: 34 → 120 profiles", Fit / Might fit, Shown / Open, "Ask on the first call".

## Beats

Typed text is short and fast (about 25 characters per second). A cursor moves like a person's.

| Time | Beat | Typed by the recruiter | What moves | Transition into the next beat |
| --- | --- | --- | --- | --- |
| 0.0–2.5 s | Open | – | Kinetic type on a soft blue-white field: "Head of Fraud Risk · Berlin" slides in with motion blur. The five must-haves fly in as small chips around it, like the floating logos in the treg open. | The chips fly down into the Claude prompt box and fold into one file chip "Client_brief.pdf". The camera pulls back and the Claude window appears around the box. |
| 2.5–9.0 s | 1 Agree the position | "Help me agree this role with the client. Here's the brief." | A small pill with a spinner: "Skill: agree the position". Claude's answer card builds line by line: the five must-haves, four marked "Checked online", one marked "Ask in the interview" (regulator audit), which lights up. | The four online must-haves lift out of the card and slide right. They become the four rows of the market map. The interview question drops into a small "Interview questions" tray at the bottom edge and stays there. |
| 9.0–16.0 s | 2 Map the market | "Use sengi.ai. Map the market for this role." | The sengi.ai market map opens in Claude's tool frame. "Which must-haves limit the result": four bars grow; "Has led a risk team" stays short. "How each change affects the result": the line "Has led a risk team as a plus. If yes: 34 → 120 profiles." lights up and the number counts up. | The bars swing round and turn into ribbons, as in the treg ribbon split. Two source pills appear at the top: "Your CRM" and "Open market". |
| 16.0–26.0 s | 3 Build the long list | "Client agreed: team lead is a plus. Build the long list, CRM included." | Ribbons from both sources pour into one long list. Rows fill fast, top to bottom, each with a tag "In your CRM" or "New", and Fit or Might fit. The camera pushes into Lea Hartmann's row ("In your CRM"). Quick whip to the CRM screen: her old record, "Fraud Analyst", last contact 2024. The sengi.ai person panel slides over it: each must-have Shown with its reason (for example "Took a fraud model live: shipped real-time fraud scoring, 2025 (profile)"), "Has led a risk team: Open", and "Ask on the first call: Have you led the risk team yourself? How many people?". The regulator-audit question from the tray joins the list of questions. | The camera pulls back. The panel folds into its row, and the list shrinks into one card. |
| 26.0–30.0 s | 4 Result | – | The card: "Long list: 41 people. 9 from your CRM, 32 new to your client. Each with proof why they fit." The recruiter's cursor starts to tick names for the shortlist. The film ends before anything is sent: the recruiter decides. | Fade to the end card (see question 2). |

Sum: 30 s. Typing takes about 2.5 s per prompt; each answer builds in about 2 s; each transition is about 1 s.

## Motion rules (from the treg frame study, 6 Dec)

Taken from the treg launches "rea-seo" and "people-search", motion only:
- Kinetic open: big words slide in with motion blur; a word can swap.
- An element becomes the next element (morph): a card's lines become the next screen's rows; a finished screen
  shrinks into a chip inside the next prompt.
- Ribbons: one item splits into several flows, or several flows merge into one list.
- A small status pill with a spinner names the step that runs.
- Camera: push into one row, the row opens into its detail; then pull back to the whole list.
- Callout: one line lights up while the rest dims.

Never treg colours, logos or assets. PAL look only: blue `#2F5BFF`, tint `#F2F5FF`, white, Archivo, from
`docs/concept/design/css/pal.css`. The Claude window follows the home hero mock in `index.html`.

## Must not show or claim

- A price, credits or the special terms.
- That sengi.ai learns from yes/no answers, or that we calibrate the search.
- Any send action. The film ends on the long list, ready for outreach (Viktor, 6 Dec); nothing is sent.
- Real names of people or companies; real ATS or CRM brands.
- A time claim beyond the page ("within an hour") unless Viktor approves the clock (question 3).

## In-house cut

Rule 14 decides it: agency copy says "CRM" and "client", in-house copy says "ATS" and "hiring manager". So there are
two MP4 files from one animation, with these text swaps only:

| Agency | In-house |
| --- | --- |
| "agree this role with the client" | "agree this role with the hiring manager" |
| "Client agreed: team lead is a plus. Build the long list, CRM included." | "Hiring manager agreed: team lead is a plus. Build the long list, ATS included." |
| Source pill "Your CRM" | "Your ATS" |
| Row tag "In your CRM" | "Applied before" |
| CRM record, last contact 2024 | ATS record, applied 2024 |
| "9 from your CRM, 32 new to your client" | "9 past applicants, 32 who never applied" |

## Decisions (Viktor, 6 Dec)

1. Storyboard approved.
2. The film opens with the role title as moving text and ends on a card with the page's button text and
   "Practical AI Leadership".
3. No clock for "within an hour".

## Build

- Animation: `hard-to-fill-roles/index.html` (one page, fonts in `fonts/`). Review controls under the stage;
  `?v=inhouse` for the in-house words, `?rec=1` for recording (stage only, `window.seek(t)`).
- Review artifact: https://claude.ai/artifact/YUtwNpZSP8anDqG3AcZ8bx
- Length: 56 s since the second build (holds after each action, per Viktor: up to 1 minute).

## Third review round (Viktor, 6 Dec): how a real recruiter works

Each step is caused by the one before, and every screen is Claude or the CRM. sengi.ai has no window of its own: it shows
its results inside Claude.

1. Open: the role title and the must-haves, close to the title and long enough to read.
2. Intake: the recruiter attaches the intake call transcript and the client's draft job description and asks Claude to
   turn them into clear must-haves. Skill "role intake". Claude shows where the two sources disagree and settles it
   (job description draft 10+ years, call 6+ is fine). Nobody "agrees the role with the client" here: the role comes
   from the client.
3. Market map in Claude; the must-have that limits the result is red. The client agrees offline to "team lead as a
   plus"; the recruiter says so in the next prompt.
4. Long list: the source lines (your CRM, open market) pour into the long list, which opens in Claude. Label "Long
   list" in large type; tags "From your CRM" and "New".
5. The cursor clicks Lea Hartmann (from your CRM). Her profile opens in Claude; her CRM record opens beside it. Both
   show the same fields in the same rows (current role, location, last updated), so the eye reads left to right. The
   CRM record is marked "Outdated". No "Plus" section, no "Ask on the first call" box.
6. End: the long list, ready for outreach, then the end card. No checkbox ticks.
