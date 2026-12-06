# Storyboard: AI upskilling for recruiters demo (first build, 6 Dec 2026)

Page: `docs/concept/design/08-ai-upskilling-for-recruiters.html` (one shared page for in-house teams and agencies).
Slot: `a.hero-demo.pal-video.demo-ph`, 16:9. Silent, no voice, no subtitles. Length: about 54 s. Format: 1920 × 1080.
Animation: `ai-upskilling/index.html`. One cut only (no `?v=inhouse`), because the page serves both readers.

## The one story

Maya, a recruiter, writes the same role update every Friday. Her free AI fluency check, run in Claude, shows that she
does not yet keep her roles in an AI project or save repeated work as AI skills. In the workshop she turns last week's
update chat into an AI skill the team can share. Next Friday the skill writes the update, she spots one wrong count, and
she has the skill learn from it and keeps the change. The film ends on three role updates, ready for her to check.

| Page line it shows | Step |
| --- | --- |
| "Each recruiter starts with our free AI fluency check, which finds their gaps" | 2 |
| "a complete system for working with AI: AI projects, task structure and AI skills for repeated work" | 2, 3 |
| "Recruiters learn on their own jobs, candidates and tasks" / "use your team's past work as the examples" | 3 |
| "build and improve AI skills for their own tasks, and a few go on to build and test skills for the whole team" | 3, 5 |
| "AI takes over the repeated searching and typing, and your recruiters check its results" (FAQ) | 5, 6 |

Page rules used: rule 48 (show the recruiter using the system: turn a chat into a skill the team can share; learn
from a mistake and update a skill; no internal skill names; the free check is the baseline), rule 35 (a demo that
changes a skill ends with the recruiter's choice to keep it; never "ready to send"; a check report shows real
practices marked done or not, with a count), rule 14 ("AI fluency", never "AI level"; "AI skills" only for saved
skills).

## Demo data (all made up)

- Recruiter: Maya. Project in Claude: "Open roles". Roles: Senior Data Engineer, Payroll Specialist, Store Manager.
- Weekly tasks (open chips): Call notes, Friday role updates, Outreach messages, Search strings, Interview feedback.
- AI fluency check (4 practices, "2 of 4 practices in daily use"): Gives AI her own notes and files (Followed);
  Asks for a clear result and format (Followed); Keeps each role's context in an AI project (Not yet); Saves repeated
  work as AI skills (Not yet).
- Inputs each Friday: `Call_notes_wk48.txt` / `Call_notes_wk49.txt` and `Candidates_by_stage.csv` (an export from
  the team's ATS or CRM; no window of its own).
- AI skill "Friday role update", steps: Read the call notes and the candidates by stage; Count the people in each
  stage, per role; Add one ask for each hiring team. Added later: Check the call notes for withdrawals before counting.
- Week 49 update: Senior Data Engineer 12 screened · 3 in interviews · 1 offer (Ask: approve the offer); Payroll
  Specialist 8 screened · 4 → 3 in interviews (Ask: 2 interview slots); Store Manager 15 screened · 2 in interviews
  (Ask: feedback on 3 CVs). The wrong count: Tom withdrew on Thursday; the call notes say so, the export does not.

## Steps (real seconds)

| Time | Step | What the viewer sees | Caused by |
| --- | --- | --- | --- |
| 0–6 s | 1 Open | Kinetic title "Maya's week / Recruiter · 3 open roles"; five weekly tasks as chips above and below, readable about 3.5 s | – |
| 6–13.5 s | 2 Check | Chips fold into the Claude window. Chat "AI fluency check": her message "Run my AI fluency check."; an app frame "AI fluency check · Maya", big line "2 of 4 practices in daily use", four rows marked Followed / Not yet; the two "Not yet" rows light up; footer "Her training starts here, on her own weekly work." | the check is the first step of the method |
| 13.5–14 s | Click | The cursor clicks the chat "Friday update, week 48" in the sidebar | the gap: repeated work |
| 14–24 s | 3 Build | Last week's chat: files, "Friday update for my three roles. Stages first, then one ask each." and Claude's "Friday update · week 48". Typed: "From the workshop: make this chat an AI skill the team can share." Pill "Creating the AI skill". Card "AI skill · Friday role update" with three steps, "From this chat" notes, label "Shared with your team" | the workshop (human step, named in the prompt) |
| 24–25 s | Click | The cursor clicks "New chat" | next Friday |
| 25–32 s | 4 Use | Files `Call_notes_wk49.txt`, `Candidates_by_stage.csv`; typed "Friday again. Update for my three roles, please." Pill "AI skill: Friday role update". Card "Friday update · week 49" with three roles | the saved skill |
| 32–39 s | 5 Mistake | Typed "Wrong: Tom withdrew Thursday, see my notes. Update the skill." Claude: "Fixed: Payroll Specialist has 3 in interviews." The 4 is struck through in red, the 3 is blue. Card "Change to the AI skill": "+ Check the call notes for withdrawals before counting", "Keep this change for the team?" | she checks the result |
| 39–43.5 s | 5 Keep | Typed "Yes, keep it." Pill "Saving the AI skill" → done, "AI skill updated for your team." | her choice (rule 35) |
| 43.5–49 s | 6 Result | "Friday update · week 49", "3 role updates, ready for Maya to check", "From her own AI skill, now shared with the team", three rows | – |
| 49–53.5 s | End card | Blue: "Help each recruiter use AI on their own work every day", "Practical AI Leadership" | – |

## Holds and motion

- `HOLDS = []`; every beat is written in real seconds with the reading pauses built in, so no motion crosses a pause.
- Typing ends at least 0.4 s before each send click (16.9 → 17.4, 26.8 → 27.3, 33.6 → 34.1, 39.4 → 39.9).
- Transitions: chips fold into the window (kinetic open → desk); chat scrolls up after a send; the "Next Friday" cut is
  a click on "New chat" plus the words "Friday again" in the prompt; push to the result card; blue end card slides up.

## Must not show or claim

- A price, a time saving, a clock or the EU AI Act.
- sengi.ai, a course platform, a trainer chat or a leader dashboard (none is on the page).
- Any send action; the update ends "ready for Maya to check".
- "AI level", a score, a grade or a ranking of recruiters (the check "judges nobody").
- Real names of people or companies; real ATS or CRM brands; "client" or "hiring manager" only (one page for both
  readers, so "hiring team").

## Pilot rules that do not fit this page

- One cut instead of two: the page is shared by in-house teams and agencies, so all words are neutral.
- The story runs over weeks (check, workshop, next Friday), not one afternoon; the time steps sit in the prompts.
- The open is a recruiter's week with her repeated tasks, not a role title with must-haves.
- No separate CRM or ATS window: the recruiter attaches an export; no step needs the record itself.
