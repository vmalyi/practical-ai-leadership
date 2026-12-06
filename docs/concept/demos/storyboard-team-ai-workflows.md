# Storyboard: team AI workflows demo (first build, 6 Dec 2026)

Page: `docs/concept/design/06-team-ai-workflows.html` (one page for in-house teams and agencies, so one cut).
Slot: `a.hero-demo.pal-video.demo-ph`, 16:9. Silent, no voice, no subtitles. Length: about 57 s. Format: 1920 × 1080.
Animation: `team-ai-workflows/index.html`. Length as built: 58.2 s. Review artifact:
https://claude.ai/artifact/DiMrMCe3Bfs7KzraeRznBs

## The one story

Anna writes the team's best candidate summaries. In Claude she turns three of her best summaries into a skill with
fixed steps and room for each job, gives it a value (25 minutes by hand), and adds it to the team skills. Tom covers
for Anna on another job: he runs the same skill and gets a summary in the same steps, adapted to his job, and the run
adds 25 minutes to the team's return. Sandra, the team lead, asks what the team skills saved this month and sees one
number.

| Page line it shows | Step |
| --- | --- |
| "When a recruiter finds a good way to do a task, we turn it into an AI skill the whole team uses" | 2, 3 |
| "Each skill keeps the steps that must stay the same and leaves room for each job" | 2, 4 |
| "We set a value for each skill, such as the minutes it saves" | 3 |
| "A recruiter who covers for a colleague takes over the work with the same skills" | 4 |
| "Each skill run records the time it saved, so you see the return on every skill"; "the total per skill … per month" | 4, 5 |

## Demo data (all made up)

- People: Anna K. (recruiter, builds the skill), Tom B. (recruiter, covers for Anna), Sandra M. (team lead).
- Anna's files: `Best_summaries_Anna.docx` (three summaries), `Summary_format.docx` (the team's report format).
- Skill "Candidate summary". Fixed steps: Must-haves, each with proof; Salary and notice period; Concerns to check;
  Team report format. Room for each job: the must-haves and questions come from each job.
  Tested on Anna's 3 past summaries: same steps, same format.
- Team skills before: Role intake (30 min a run), Interview questions (30 min a run). New: Candidate summary
  (25 min a run, by Anna K.).
- Tom's job: Payroll Lead. Candidate: Daniel Weber. Files `Interview_notes_Weber.txt`, `CV_Daniel_Weber.pdf`.
  Summary: Must-haves 3 of 4 shown (from the Payroll Lead job); EUR 78k, 3 months notice; Has not led a team yet;
  1 page, in the team format.
- Return this month: Candidate summary 34 runs × 25 min = 14 h 10 min; Role intake 52 × 30 = 26 h;
  Interview questions 42 × 30 = 21 h. Total 128 runs, about 61 hours.

## Steps (real seconds)

| Time | Step | What the viewer sees | Caused by |
| --- | --- | --- | --- |
| 0–7 s | 1 Open | Kinetic title "Candidate summary" / "Anna's best way of working, for the whole team"; four chips close above and below: the four fixed steps. Readable about 3.5 s | – |
| 7–8 s | Transition | The chips fold into two file tiles in the Claude composer; name tag "Anna K. · Recruiter" lands in the sidebar footer | – |
| 8–18 s | 2 Build | Typed: "My best candidate summaries. Turn them into a skill for the whole team." Pill "Skill: build a team skill". Answer "Your 3 summaries share 4 fixed steps. The rest changes with each job:". Card "Skill · Candidate summary": four rows tagged "Fixed", one row "Must-haves and questions" tagged "From each job"; line "Tested on your 3 summaries: same steps, same format." | Anna's real inputs |
| 18–27 s | 3 Value and share | Typed: "One takes me 25 minutes by hand. Add it to the team skills." Pill "Skill: add a team skill". App frame "Team skills": Role intake 30 min a run, Interview questions 30 min a run, Candidate summary 25 min a run, "New · by Anna K." | the skill card |
| 27–29 s | Switch | Anna's window leaves; name tag "Tom B. · Recruiter" grows in the centre and lands in the new sidebar footer; chat "Daniel Weber, Payroll Lead" | – |
| 29–40 s | 4 Tom covers | Files `Interview_notes_Weber.txt`, `CV_Daniel_Weber.pdf`; typed: "Covering for Anna. Write the candidate summary for Daniel Weber." Pill "Team skill: Candidate summary". Card "Candidate summary · Daniel Weber · Payroll Lead" with the same four step names and Tom's job content; "From the Payroll Lead job" note on the must-haves; status line "Run recorded · 25 min saved" | Anna's shared skill |
| 40–42 s | Switch | Name tag "Sandra M. · Team lead"; chat "Team skills" | – |
| 42–53 s | 5 Return | Typed: "What did our team skills save this month?" Pill "Skill: team skill returns". App frame "Team skills · return this month": big "61 hours saved", "128 runs", three rows with runs × minutes = hours; Candidate summary row marked "New" | each run recorded |
| 53–57 s | End card | Blue: "Turn your team's best work into shared AI skills", "Practical AI Leadership" | – |

## One cut

The page serves in-house teams and agencies on one URL, so the film has one cut. It avoids the words CRM, ATS, client
and hiring manager. No Agency/In-house buttons.

## Where the pilot rules do not fit (the page wins)

- No CRM or ATS window: the page's stack has only the team's know-how, the AI assistant and the shared skills.
- Minutes saved appear on screen: they are this page's promise ("every run shows the time it saved"). The minutes
  are a value the team sets (typed by Anna), never a measured stopwatch time.
- Three people instead of one recruiter: the page is about a team. Each switch shows a name tag with the role.

## Must not show or claim

- Money, percentages, a price.
- The company brain, AI agents, outreach, approval or version workflows.
- Any Claude settings screen. Skills show as "Skill: …" pills in the chat; the team skills list and the return view
  are PAL-built parts in their own app frames.
- Real names of people or companies; real ATS or CRM brands.
