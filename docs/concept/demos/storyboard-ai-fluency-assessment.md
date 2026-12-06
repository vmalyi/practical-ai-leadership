# Storyboard: candidate AI fluency demo (second build, 6 Dec 2026: rules from the home film review)

Pages: `docs/concept/design/02-candidate-ai-fluency-assessment.html` (agency) and
`02-candidate-ai-fluency-in-house.html` (in-house). Slot: `a.hero-demo.pal-video.demo-ph`, 16:9. Silent, no voice, no
subtitles. Length: 60 s. Format: 1920 × 1080. Animation: `ai-fluency-assessment/index.html`; `?v=inhouse` for the
in-house cut. Review artifact: https://claude.ai/artifact/CLHcpqchksbJdZWURjy5BA

## The one story

A recruiter has the job description for a Senior Marketing Manager role. Claude sets the expectations for AI fluency
from it, then builds a task from the real work of the role. Two candidates do the task in their own AI assistant and
share the session: one gives context, connects her analytics tool and challenges the AI; the other asks one short
question. Back in Claude, the check reviews the four shared sessions against the expectations; each result is in the
CRM record. The recruiter opens Mira's proof: each practice followed or missed, with the line from her session and why it
matters for the role. Then the recruiter asks Claude to put Mira and Sara on the shortlist for the client. The film ends
on that shortlist: two candidates who meet the expectations, each with proof.

No skill or tool names are invented: no PAL product skill does this work, so the status pills say in plain words what
Claude does. There is no menu clock: the third prompt says that days passed ("Since Tuesday, …").

| Page line it shows | Step |
| --- | --- |
| "Set the AI fluency expectations … from the real job description, based on the tools and connectors the role uses" | 2 |
| "Build the task … turn the work of the client's role into a task" | 3 |
| "The candidate completes the task in their own AI assistant … and shares the session with your team" | 4 |
| "Your AI assistant, running our check, reviews the session … which practices the candidate followed and which they missed and why each one matters for the role" | 5, 6 |
| "Automatic check, connected to your CRM" (the result is saved in the record) | 5, 6 |
| "Your shortlist comes with proof of AI fluency for the role" | 7 |

## Demo data (all made up)

- Role: Senior Marketing Manager at a fintech (employer only as a type). The role's tools: web analytics, campaign
  data. No CRM in the role, so "Your CRM" stays the recruiter's own system.
- Practices (the page's own list, in expectation form): Gives the AI context before the first question; States the goal
  and the limits; Connects the right tools for the task; Challenges the AI's answers; Saves the steps for next time.
  The first four are "Expected", the last is "A plus".
- JD notes: "JD: fixed campaign budget" (goal and limits); "JD: weekly reports from web analytics" (tools).
- Task: "Sign-ups fell 18% in August. Find out why and write a plan for September." Files: August campaign data, web
  analytics export. Done in the candidate's own AI assistant (Claude or ChatGPT), session shared with the team.
- Candidates: Mira Okafor (meets the expectations), Sara Nyberg (meets), Jonas Brandt (partly meets), Tobias Lenz
  (below the expectations).
- Mira's proof: 4 of 5 practices followed; "Saves the steps for next time (a plus)" missed (the one red element).

## Steps (real seconds, both cuts)

| Time | Step | What the viewer sees | Caused by |
| --- | --- | --- | --- |
| 0–6 s | 1 Open | Kinetic title "Prove candidates' AI fluency" / "Senior Marketing Manager · for a fintech client"; sidebar chat "Who uses AI well"; the five practices as chips above and below, readable about 3.5 s | – |
| 6–7 s | Transition | The chips fold into the JD file tile in the Claude composer as the Claude window appears | – |
| 7–17 s | 2 Expectations | File "Client_JD_Senior_Marketing_Manager.pdf"; typed "Here's the fintech's JD. What AI fluency should we expect for this role?"; pill "Reading the JD and the tools the role uses"; answer "From the JD: weekly reports from web analytics and a fixed campaign budget."; card "AI fluency expectations · Senior Marketing Manager" with five rows, "Expected" or "A plus", and JD notes on two rows | the client's job description |
| 17–26 s | 3 Task | Typed "Looks right. Now build a task from this role's real work."; pill "Building a task from the work of the role"; card "Task for candidates": the task, the files, "Work in your own AI assistant (Claude or ChatGPT). Share the session when you finish.", and "What the task shows" with the five practices as tags | the expectations |
| 26–35 s | 4 Candidates | The Claude window steps back; the task card becomes a chip "Task · Senior Marketing Manager" that splits by two lines into two windows "Mira Okafor · her own AI assistant" and "Tobias Lenz · his own AI assistant". Mira types context, goal and limits, connects web analytics, and asks the AI to check the data again. Tobias types one short question. Both get "Session shared with your team". Candidate messages use the same font size as the recruiter's (29 px) | the task goes to the candidates (off screen) |
| 35–44 s | 5 Check | Claude again. Typed "Since Tuesday, Mira, Sara, Jonas and Tobias shared their sessions. Please check them."; pill "Reviewing the 4 shared sessions"; frame "Check of the shared sessions · Senior Marketing Manager" with four rows and verdicts | the shared sessions |
| 44–45 s | Click | The cursor clicks Mira Okafor; camera push into her row | her verdict |
| 45–51.8 s | 6 Proof | Her CRM record (left) shows the saved verdict and "Proof: From the check of her session"; Claude (right, crumb "Shared sessions › Mira Okafor") shows "Meets the expectations for the role · 4 of 5 practices followed" and five rows: practice, Followed or Missed, the line from her session, why it matters for the role. The missed row turns red | the click |
| 51.4–57.2 s | 7 Shortlist | Back in the Claude chat. Typed "Good. Put Mira and Sara on the shortlist for the client."; the answer card "Shortlist · Senior Marketing Manager", "2 candidates meet the expectations", "Each with proof of AI fluency for the role", rows Mira (4 of 5 practices followed) and Sara (5 of 5) | the proof |
| 57.2–60 s | End card | Blue: "Show clients candidates with proven AI fluency", "Practical AI Leadership" | – |

Typing ends at least 0.2 s before each send in both cuts (sends at 9.6, 19.3, 38.2 and 53.8 s). The composer has no
model selector. No answer has a pseudo link, file button or "Saved to …" line.

## In-house cut (rule 14 words)

| Agency | In-house |
| --- | --- |
| Title "Prove candidates' AI fluency" / "Senior Marketing Manager · for a fintech client" | "Which candidates use AI well" / "Senior Marketing Manager · for your marketing team" |
| File "Client_JD_Senior_Marketing_Manager.pdf" | "JD_Senior_Marketing_Manager.pdf" |
| "Here's the fintech's JD. What AI fluency should we expect for this role?" | "Here's the JD from our Head of Marketing. What AI fluency should we expect?" |
| "Looks right. Now build a task from this role's real work." | "Looks right. Now build a task from our team's real work." |
| "Good. Put Mira and Sara on the shortlist for the client." | "Good. Put Mira and Sara on the shortlist for the hiring manager." |
| "Your CRM", nav "Clients" | "Your ATS", nav "Applications" |
| CRM field "Client: a fintech" | ATS field "Hiring manager: Head of Marketing" |
| End card "Show clients candidates with proven AI fluency" | "Hire candidates who are proficient with AI" |

## Must not show or claim

- A provided AI seat, an "AI level", a "bar", grades or percentages (page words win over the interview).
- A time claim (no task length, no "checked in N minutes"). No menu clock; only the third prompt says "Since Tuesday".
- Invented skill or tool names ("Skill: AI fluency check" and similar), tag labels on answer cards, the model selector,
  pseudo links or buttons, or a status the step has not earned ("ready for your client").
- A send action; real people, companies, ATS or CRM brands; an imitation of the ChatGPT screen.
- sengi.ai (the stack names it only on the sourcing pages).
- The word "MCP": the label says "Connects the right tools", "Connected: web analytics".
