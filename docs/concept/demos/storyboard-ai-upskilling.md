# Storyboard: AI upskilling for recruiters demo (second build, 6 Dec 2026: rule 10 story)

Page: `docs/concept/design/08-ai-upskilling-for-recruiters.html` (one shared page for in-house teams and agencies).
Slot: `a.hero-demo.pal-video.demo-ph`, 16:9. Silent, no voice, no subtitles. Length: 52.5 s. Format: 1920 × 1080.
Animation: `ai-upskilling/index.html`. One cut only (no `?v=inhouse`), because the page serves both readers.

## The one story

Maya, a recruiter, writes the same role update every Friday. This Friday she does it in a normal conversation with
Claude: she attaches her call notes and the candidates-by-stage export and asks for the update. Claude's count is off
by one because Tom withdrew on Thursday; she says so, and Claude fixes the number. Then she types "Perfect. Turn what we
just did into a skill." The skill "create skill from conversation" turns the conversation into her skill "Friday role
update", with her correction as step 2. Next Friday she attaches the new files, the skill does the update, and the film
ends on three role updates, ready for her to check.

Viktor's direction for this scene (home film review, 6 Dec): "It's about having a conversation … or solving one task.
Pick a task which a recruiter does and then creating a skill out of this conversation … There is a skill, 'create skill
from conversation.'" So the film has no AI fluency check and no workshop.

| Page line it shows | Step |
| --- | --- |
| "Recruiters learn on their own jobs, candidates and tasks" | 2, 3 |
| "a complete system for working with AI: AI projects, task structure and AI skills for repeated work" / "Nobody shows them how to turn a task they repeat every week into an AI skill" | 4 |
| "build and improve AI skills for their own tasks" | 3, 4 |
| "AI takes over the repeated searching and typing, and your recruiters check its results" (FAQ) | 3, 5, 6 |

Page rules used: rule 48 (show the recruiter using the system: turn a chat into a skill; learn from a mistake; no
internal skill names), rule 35 (never "ready to send"), rule 14 ("AI skills" only for saved skills). Video rules 1.1.0
section 3 and 4 (pills "Skill: …", no tag labels, no model picker, conversational prompts, rule for upskilling films).

## Demo data (all made up)

- Recruiter: Maya. Project in Claude: "Open roles". Roles: Senior Data Engineer, Payroll Specialist, Store Manager.
- Weekly tasks (open chips): Call notes, Friday role updates, Outreach messages, Search strings, Interview feedback.
- Inputs each Friday: meeting-app tiles "Client calls · week 48" / "Client calls · week 49" (meeting notes app transcripts) and `Candidates_by_stage.csv` (an export from
  the team's ATS or CRM; no window of its own).
- Week 48 update: Senior Data Engineer 10 screened · 2 in interviews (Ask: 2 interview slots); Payroll Specialist
  6 screened · 4 → 3 in interviews (Ask: feedback on 2 CVs); Store Manager 11 screened · 1 in interview (Ask: confirm
  the salary range). The wrong count: Tom withdrew on Thursday; the call notes say so, the export does not.
- Skill "Friday role update", steps: 1 Read the call notes and the candidates by stage; 2 Check the call notes for
  withdrawals before counting (her correction, in blue); 3 Count the people in each stage, per role; 4 Add one ask for
  each hiring team.
- Week 49 update: Senior Data Engineer 12 screened · 3 in interviews · 1 offer (Ask: approve the offer); Payroll
  Specialist 8 screened · 3 in interviews (Ask: 2 interview slots); Store Manager 15 screened · 2 in interviews (Ask:
  feedback on 3 CVs).

## Prompts (typed, then sent)

1. "Friday update time. From these two files, give me each role's numbers by stage and one ask for each hiring team."
2. "Tom withdrew from the Payroll Specialist role on Thursday. It's in my call notes, so please count him out."
3. "Perfect. Turn what we just did into a skill."
4. "Friday again. Do my role update with this week's files."

## Steps (real seconds)

| Time | Step | What the viewer sees | Caused by |
| --- | --- | --- | --- |
| 0–6 s | 1 Open | Kinetic title "Every recruiter using AI well" / "Maya, recruiter · 3 open roles · two Fridays"; five weekly tasks as chips, readable about 3.5 s | – |
| 6–10.5 s | 2 Ask | Chips fold into an empty Claude chat. Meeting-app tile "Client calls · week 48" and file `Candidates_by_stage.csv` attach in the composer; prompt 1 typed (7.3–10.0 s), sent at 10.5 s; the chat "Week 48 update ready" joins Recents | the weekly task |
| 10.5–15 s | 2 Answer | Claude: "Here is your update for week 48:" and the card "Friday update · week 48" with three roles (Payroll Specialist: 4 in interviews) | prompt 1 |
| 15–22.5 s | 3 Correct | Prompt 2 typed (15.0–17.5 s), sent at 18.0 s; chat scrolls. Claude: "Updated: Payroll Specialist now has 3 in interviews." The 4 is struck through in red, the 3 is blue | she checks the result |
| 22.6–33 s | 4 Skill | Prompt 3 typed (22.6–24.1 s), sent at 24.5 s; chat scrolls. Pill "Skill: create skill from conversation" (spinner, done at 27 s). Claude: "I made a skill from this conversation. Your correction is step 2:" Card "Skill · Friday role update" with four steps, step 2 in blue. Held about 5 s | prompt 3 |
| 33.2 s | Click | The cursor clicks "New chat" | next Friday |
| 33.2–42 s | 5 Use | Meeting-app tile "Client calls · week 49", file `Candidates_by_stage.csv`; prompt 4 typed (34.2–35.8 s), sent at 36.3 s. Pill "Skill: Friday role update" (done at 38.3 s). Card "Friday update · week 49" with three roles | the saved skill |
| 42–47.6 s | 6 Result | Push to the result: "Friday update · week 49", "3 role updates, ready to check", "Written by the skill Maya made from one conversation", "It checks the call notes for withdrawals, as she showed it.", three rows | – |
| 47.6–52.5 s | End card | Blue: "Help each recruiter use AI on their own work every day", "Practical AI Leadership" | – |

## Holds and motion

- `HOLDS = []`; every beat is written in real seconds with the reading pauses built in, so no motion crosses a pause.
- Typing ends at least 0.4 s before each send click (10.0 → 10.5, 17.5 → 18.0, 24.1 → 24.5, 35.8 → 36.3); every
  prompt fits in two lines above the "+" button (checked in the browser).
- Chat 1 is laid out from measured heights; the two scrolls (202 px, then 761 px) follow from it. A white fade under
  the title bar and above the composer hides half-cut lines.
- Transitions: chips fold into the window; chat scrolls up after a send; the "Next Friday" cut is a click on "New
  chat" plus the words "Friday again" in the prompt; push to the result card; blue end card slides up.

## Must not show or claim

- A price, a time saving, a clock or the EU AI Act.
- sengi.ai, a course platform, a trainer chat or a leader dashboard (none is on the page).
- The AI fluency check, a workshop or any self-check (Viktor: "The use case is not clear with the workshop today").
- Tag labels on answer cards ("Shared with your team", "New step"), a model selector or pseudo buttons.
- Any send action; the update ends "ready to check".
- "AI level", a score, a grade or a ranking of recruiters.
- Real names of people or companies; real ATS or CRM brands; "client" or "hiring manager" only (one page for both
  readers, so "hiring team").

## Pilot rules that do not fit this page

- One cut instead of two: the page is shared by in-house teams and agencies, so all words are neutral.
- The story runs over two Fridays, not one afternoon; the time step sits in the prompt ("Friday again").
- The open is a recruiter's week with her repeated tasks, not a role title with must-haves.
- No separate CRM or ATS window: the recruiter attaches an export; no step needs the record itself.
