# Storyboard: AI upskilling for recruiters demo (third build, 6 Dec 2026: new scenario)

Page: `docs/concept/design/08-ai-upskilling-for-recruiters.html` (one shared page for in-house teams and agencies).
Slot: `a.hero-demo.pal-video.demo-ph`, 16:9. Silent, no voice, no subtitles. Length: 60.5 s. Format: 1920 × 1080.
Animation: `ai-upskilling/index.html`. One cut only (no `?v=inhouse`), because the page serves both readers.

## The one story

Maya, a recruiter, has to tell three Payroll Specialist candidates that they did not get the role. She attaches the
three interview transcripts from her meeting notes app and asks Claude for short, kind feedback. The drafts are too
formal, so she corrects Claude once: less formal, and one real strength from each interview. Claude fixes them. She
types "Perfect. Turn what we just did into a skill." and the skill "create skill from conversation" saves her skill
"Candidate feedback", with her correction built in as steps 2 and 3.

Two weeks later she asks Claude to look back over her chats: where did she keep correcting it? Claude finds three
corrections she repeated (with counts) and adds each one as a rule to her skills. In a new chat she asks what she still
does by hand every week. Claude shows proof from her own chats that the feedback skill works (11 messages, about 4
minutes each instead of 15), lists the tasks she still repeats by hand with counts, and suggests interview invitations
as the next skill. She types her next step: "Great. Let's make interview invitations my next skill."

Viktor's direction (6 Dec): "for AI upskilling the scenario must be completely different. Based on the scenario on
their real work they need to do", inspired by four of his skills, translated into a recruiter's world:

| Skill idea | Where the film shows it |
| --- | --- |
| Learn from mistakes | Chat 2: Claude finds the corrections she repeated and makes each a rule |
| Skill from conversation | Chat 1: one real task, one correction, "Turn what we just did into a skill" (pill "Skill: create skill from conversation") |
| Local evidence search | Chat 3: proof from her own chats, "11 messages, about 4 minutes each instead of 15" |
| Identify skill gaps | Chat 3: tasks she still does by hand, with counts; interview invitations suggested next |

Only "create skill from conversation" appears by name. The other three ideas show as plain words in pills and answers.

| Page line it shows | Step |
| --- | --- |
| "Recruiters learn on their own jobs, candidates and tasks" | 2, 3 |
| "Nobody shows them how to turn a task they repeat every week into an AI skill" | 4 |
| "build and improve AI skills for their own tasks" | 4, 5 |
| "their questions tell us which tasks to train next" | 6 |
| "AI takes over the repeated searching and typing, and your recruiters check its results" (FAQ) | 3, 6 |

## Demo data (all made up)

- Recruiter: Maya. Project in Claude: "Open roles". Role: Payroll Specialist.
- Open chips (tasks she repeats): Candidate feedback, Interview invitations, Reference check notes, Role updates,
  Candidate summaries.
- Inputs: three meeting-app tiles "Interview · Jonas Weber", "Interview · Priya Shah", "Interview · Leo Martin", each
  with the second line "Meeting notes app · transcript".
- Card "Feedback drafts · Payroll Specialist", first version (formal, cut with "…"):
  - Jonas Weber: "Dear Mr Weber, thank you for your interest in the Payroll Specialist position. After careful consideration, we have decided …"
  - Priya Shah: "Dear Ms Shah, we appreciate the time you invested in our selection process. Unfortunately, we will not be moving forward …"
  - Leo Martin: "Dear Mr Martin, thank you for your application. After careful consideration, we have decided to continue with other candidates …"
- Same card after the correction (the strength in blue bold):
  - Jonas: "Hi Jonas, thank you for Tuesday. **The way you cleaned up the payroll audit at the retail chain** really stood out …"
  - Priya: "Hi Priya, thanks for your time. **Your clear answers on payroll tax for part-time staff** were great to hear …"
  - Leo: "Hi Leo, thanks for the good talk. **Your month-end checklist for payroll errors** was a smart idea …"
- Card "Skill · Candidate feedback" (steps 2 and 3 in blue, her correction): 1 Read each candidate's interview
  transcript; 2 Find one real strength from the interview; 3 Write short and warm, not formal; 4 Thank them, name the
  strength, then give the decision.
- Card "Corrections you repeated" (count on the right in blue): Salary as yearly gross, not monthly (5×); Notice period
  in every candidate summary (4×); Remote days per week in every role brief (3×). Each row: "You corrected this N times".
- Card "Tasks you still do by hand · last two weeks": Interview invitations, "About 10 minutes each, the same steps
  every time" (14×); Reference check notes, "About 20 minutes each" (5×); Role updates for hiring teams, "About 15
  minutes each" (4×). Interview invitations: 14 × 10 = about 140 minutes, the most of the three (5 × 20 = 100,
  4 × 15 = 60), so Claude suggests it.
- Proof line: "Your feedback skill works: 11 messages, about 4 minutes each instead of 15."
- Sidebar Recents (newest on top, current one highlighted): "Candidate feedback" → "Fewer corrections" → "Next skill to
  build".

## Prompts (typed, then sent)

1. "Write short, kind feedback to Jonas, Priya and Leo. We're not moving forward with them for the Payroll Specialist role."
2. "Less formal, please, and name one real strength from each interview."
3. "Perfect. Turn what we just did into a skill."
4. "Look back over my chats from the last two weeks. Where did I keep correcting you?"
5. "What do I still do by hand every week?"
6. "Great. Let's make interview invitations my next skill."

## Claude's answer lines

- "Here are the three drafts:"
- "Here they are, less formal, each with one strength from the interview:"
- Pill "Skill: create skill from conversation", then "I made a skill from this conversation. Your correction became
  steps 2 and 3:"
- Pill "Reading your chats from the last two weeks", then "You kept correcting me on three things. Each is now a rule in
  your skills:"
- Pill "Reading your chats from the last two weeks", then the proof line, the task card, and "Interview invitations would
  save you the most time. I suggest that skill next."

## Steps (real seconds)

| Time | Step | What the viewer sees | Caused by |
| --- | --- | --- | --- |
| 0–6 s | 1 Open | Kinetic title "Every recruiter using AI well" / "Maya, recruiter · her own work, two weeks"; five repeated tasks as chips, readable about 3.5 s | – |
| 6–9.9 s | 2 Ask | Chips fold into an empty Claude chat. Three interview tiles attach (6.4 s); prompt 1 typed (7.0–9.5 s), sent at 9.9 s; "Candidate feedback" joins Recents | the real task |
| 10.4–16.1 s | 2 Drafts | "Here are the three drafts:" and the formal draft card (rows 10.8–11.9 s) | prompt 1 |
| 14.0–21.6 s | 3 Correct | Prompt 2 typed (14.0–15.7 s), sent at 16.1 s; chat scrolls. The less formal drafts, each strength in blue (rows 17.1–18.0 s), held to 21.6 s | she reads the drafts |
| 21.6–31.6 s | 4 Skill | Prompt 3 typed (21.6–23.1 s), sent at 23.5 s; chat scrolls. Pill "Skill: create skill from conversation" (24.0, done 25.5 s). Skill card, steps 2 and 3 in blue (rows 26.0–27.3 s), held about 4 s | prompt 3 |
| 31.6 s | Click | The cursor clicks "New chat" | two weeks later (said in prompt 4) |
| 32.2–42.4 s | 5 Fewer corrections | Prompt 4 typed (32.2–33.9 s), sent at 34.3 s; "Fewer corrections" joins Recents on top. Pill (34.8, done 36.2 s). Corrections card with counts 5×, 4×, 3× (rows 36.6–37.5 s), held about 5 s | prompt 4 |
| 42.4 s | Click | The cursor clicks "New chat" | her next question |
| 43.0–53.0 s | 6 Next skill | Prompt 5 typed (43.0–44.3 s), sent at 45.1 s; "Next skill to build" joins Recents on top. Pill (45.6, done 46.9 s). Proof line (46.9 s), task card 14×, 5×, 4× (rows 47.3–48.2 s), suggestion line (48.4 s), held about 4.5 s | prompt 5 |
| 53.0–56.4 s | 6 Next step | Prompt 6 typed (53.0–54.4 s), sent at 54.8 s; chat scrolls so her message sits under the suggestion | Claude's suggestion |
| 56.4–60.5 s | End card | Blue: "Help each recruiter use AI on their own work every day", "Practical AI Leadership" | – |

## Holds and motion

- `HOLDS = []`; every beat is written in real seconds with the reading pauses built in, so no motion crosses a pause.
- Typing ends at least 0.4 s before each send click (9.48 → 9.9, 15.70 → 16.1, 23.07 → 23.5, 33.89 → 34.3,
  44.27 → 45.1, 54.35 → 54.8); every prompt fits in two lines in the prompt box.
- Each chat is laid out from measured heights; the scrolls in chat 1 and chat 3 follow from it. A white fade under the
  title bar and above the composer hides half-cut lines.
- Transitions: chips fold into the window; chat scrolls up after a send; each new chat is a click on "New chat"; the
  blue end card slides up.

## Must not show or claim

- A price, a clock or the EU AI Act. The only times are Maya's own task times read from her chats (proof line, task
  card), never a claim about PAL.
- The names of Viktor's skills other than "create skill from conversation" (no "learn from mistakes", "local evidence
  search" or "identify skill gaps").
- sengi.ai, a course platform, a trainer chat, a leader dashboard, the AI fluency check, a workshop or a self-check.
- Tag labels on answer cards, a model selector, pseudo buttons or links, or a send action to candidates (the drafts stay
  drafts).
- "AI level", a score, a grade or a ranking of recruiters.
- Real names of people or companies; real ATS or CRM brands; "client" or "hiring manager" alone (one page for both
  readers, so "hiring teams").

## Pilot rules that do not fit this page

- One cut instead of two: the page is shared by in-house teams and agencies, so all words are neutral.
- The story runs over two weeks, not one afternoon; the time step sits in prompt 4 ("the last two weeks").
- The open is the recruiter's repeated tasks, not a role title with must-haves.
- No separate CRM or ATS window: no step needs a record; the inputs are interview transcripts from the meeting notes app.
