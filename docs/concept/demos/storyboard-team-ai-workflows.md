# Storyboard: team AI workflows demo (second build, 6 Dec 2026)

Page: `docs/concept/design/06-team-ai-workflows.html` (one page for in-house teams and agencies, so one cut).
Slot: `a.hero-demo.pal-video.demo-ph`, 16:9. Silent, no voice, no subtitles. Format: 1920 × 1080.
Animation: `team-ai-workflows/index.html`. Length as built: 59.9 s. Review artifact:
https://claude.ai/artifact/DiMrMCe3Bfs7KzraeRznBs

Second build: Viktor's general rules from the home-film review (6 Dec). Anna now solves one real task in a normal
chat, then turns that chat into a skill. Invented skill pills, answer-card tags, the model selector and the menu-bar
clock are gone. The name tag now appears over the Claude window, and the window stays when the person changes.

## The one story

Anna writes the team's best candidate summaries. In Claude she writes one real summary for her candidate Maria
Schulz (Senior Accountant) from the interview notes, the CV and the team format. She likes it and says "Perfect. Turn
what we just did into a skill." Claude makes the skill "Candidate summary": four steps that stay the same, the job's
must-haves and questions that come from each job, and Maria's details left out. Anna gives it a value (25 minutes by
hand) and shares it with the team. Tom covers for Anna on another job: he uses Anna's skill and gets a summary in the
same steps, adapted to his job, and the run adds 25 minutes to the team's return. Sandra, the team lead, asks how much
time the team skills saved this month and sees one number.

| Page line it shows | Step |
| --- | --- |
| "When a recruiter finds a good way to do a task, we turn it into an AI skill the whole team uses" | 2, 3, 4 |
| "Each skill keeps the steps that must stay the same and leaves room for each job" | 3, 5 |
| "We set a value for each skill, such as the minutes it saves" | 4 |
| "A recruiter who covers for a colleague takes over the work with the same skills" | 5 |
| "Each skill run records the time it saved, so you see the return on every skill"; "the total per skill … per month" | 5, 6 |

## Demo data (all made up)

- People: Anna K. (recruiter, builds the skill), Tom B. (recruiter, covers for Anna), Sandra M. (team lead).
- Anna's task: candidate Maria Schulz, Senior Accountant. Meeting-app tile "Interview with Maria Schulz", files `CV_Maria_Schulz.pdf`,
  `Team_format.docx`. Summary: Must-haves 4 of 5 shown, each with proof; EUR 72k, 1 month notice; No SAP experience
  yet; 1 page, in the team format.
- Skill "Candidate summary" (made by the real skill "create skill from conversation"). Same every time: Must-haves,
  each with proof; Salary and notice period; Concerns to check; Team report format. Comes from each job: the job's
  must-haves and questions. Line: "Maria's name and details stay out of the skill."
- Team skills before: Role intake (30 min a run, Lena S.), Interview questions (30 min a run, Tom B.). New: Candidate
  summary (25 min a run, Anna K.).
- Tom's job: Payroll Lead. Candidate: Daniel Weber. Meeting-app tile "Interview with Daniel Weber", file `CV_Daniel_Weber.pdf`.
  Summary: 3 of 4 Payroll Lead must-haves shown; EUR 78k, 3 months notice; Has not led a team yet; 1 page, in the
  team format.
- Return this month: Candidate summary 34 runs × 25 min = 14 h 10 min; Role intake 52 × 30 = 26 h;
  Interview questions 42 × 30 = 21 h. Total 128 runs, about 61 hours.

## Steps (real seconds)

| Time | Step | What the viewer sees | Caused by |
| --- | --- | --- | --- |
| 0–6 s | 1 Open | Kinetic title "Candidate summaries as a team skill" / "Anna's candidate summary, for the whole team"; sidebar chat "Maria Schulz summary"; four chips close above and below: the four summary steps. Readable about 3.5 s | – |
| 6–9 s | Transition | The chips fold into three file tiles in the Claude composer; name tag "Anna K. · Recruiter" appears over the window and lands in the sidebar footer | – |
| 9–15.6 s | 2 Real task | Typed: "Write Maria Schulz's candidate summary for the Senior Accountant job." No pill (a normal chat). Answer "Here is Maria's summary in your team format:" and card "Candidate summary · Maria Schulz · Senior Accountant" with the four steps | Anna's real inputs |
| 15.6–23.6 s | 3 Skill | Typed: "Perfect. Turn what we just did into a skill." Pill "Skill: create skill from conversation". Card "Skill · Candidate summary": section "Same every time" (four rows), section "Comes from each job" (one row, highlighted), line "Maria's name and details stay out of the skill." | the good summary |
| 23.6–32.3 s | 4 Value and share | Typed: "One takes me 25 minutes by hand. Share it with the whole team." Pill "Adding the skill to your team skills". App frame "Team skills": Role intake 30 min, Interview questions 30 min, Candidate summary 25 min, "New", by Anna K. | the skill card |
| 32.3–34.9 s | Switch | Anna's chat fades; the window stays; chat title changes to "Daniel Weber summary"; name tag "Tom B. · Recruiter" appears over the window and lands in the sidebar footer | – |
| 34.9–44.9 s | 5 Tom covers | Meeting-app tile "Interview with Daniel Weber", file `CV_Daniel_Weber.pdf`; typed: "Covering for Anna today. Write Daniel Weber's candidate summary." Pill "Using Anna's candidate summary skill". Card "Candidate summary · Daniel Weber · Payroll Lead" with the same four steps and Tom's job content; status line "Run recorded · 25 min saved for the team" | Anna's shared skill |
| 44.9–47.5 s | Switch | Tom's chat fades; chat "Time saved this month"; name tag "Sandra M. · Team lead" | – |
| 47.5–56.8 s | 6 Return | Typed: "How much time did our team skills save this month?" Pill "Counting this month's skill runs". App frame "Team skills · return this month": big "61 hours saved", "128 skill runs", three rows with runs × minutes = hours; Candidate summary row marked "New". Push-in at 53.5 s | each run recorded |
| 56.8–59.9 s | End card | Blue: "Turn your team's best work into shared AI skills", "Practical AI Leadership" | – |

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
- Any Claude settings screen. The only "Skill: …" pill is the real skill "create skill from conversation"; the other
  pills say in plain words what Claude does. The team skills list and the return view are PAL-built parts in their own
  app frames inside the Claude window.
- Tag labels on answer cards, a model selector, a menu-bar clock, workshops or self-checks.
- Real names of people or companies; real ATS or CRM brands.
