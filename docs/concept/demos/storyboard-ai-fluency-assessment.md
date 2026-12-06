# Storyboard: candidate AI fluency demo (first build, 6 Dec 2026)

Pages: `docs/concept/design/02-candidate-ai-fluency-assessment.html` (agency) and
`02-candidate-ai-fluency-in-house.html` (in-house). Slot: `a.hero-demo.pal-video.demo-ph`, 16:9. Silent, no voice, no
subtitles. Length: 60 s. Format: 1920 × 1080. Animation: `ai-fluency-assessment/index.html`; `?v=inhouse` for the
in-house cut. Review artifact: https://claude.ai/artifact/CLHcpqchksbJdZWURjy5BA

## The one story

A recruiter has the job description for a Senior Marketing Manager role. Claude sets the expectations for AI fluency
from it, then builds a task from the real work of the role. Two candidates do the task in their own AI assistant and
share the session: one gives context, connects her analytics tool and challenges the AI; the other asks one short
question. Back in Claude, the check reviews the four shared sessions against the expectations and saves each result in
the CRM. The recruiter opens Mira's proof: each practice followed or missed, with the line from her session and why it
matters for the role. The film ends on two candidates with proof, ready for the client.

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
| 0–6 s | 1 Open | Kinetic title "Senior Marketing Manager / AI fluency for the role"; the five practices as chips above and below, readable about 3.5 s | – |
| 6–7 s | Transition | The chips fold into the JD file tile in the Claude composer as the Claude window appears | – |
| 7–17 s | 2 Expectations | File "JD_Senior_Marketing_Manager.pdf"; typed prompt; pill "Skill: AI fluency expectations"; answer "From the JD: weekly reports from web analytics and a fixed campaign budget."; card "AI fluency expectations · Senior Marketing Manager" with five rows, "Expected" or "A plus", and JD notes on two rows | the client's job description |
| 17–26 s | 3 Task | Typed "Build a task from …"; pill "Skill: task builder"; card "Task for candidates": the task, the files, "Work in your own AI assistant (Claude or ChatGPT). Share the session when you finish.", and "What the task shows" with the five practices as tags | the expectations |
| 26–35 s | 4 Candidates | The Claude window steps back; the task card becomes a chip "Task · Senior Marketing Manager" that splits by two lines into two windows "Mira Okafor · her own AI assistant" and "Tobias Lenz · his own AI assistant". Mira types context, goal and limits, connects web analytics, and asks the AI to check the data again. Tobias types one short question. Both get "Session shared with your team" | the task goes to the candidates (off screen) |
| 35–44 s | 5 Check | Claude again, two days later (menu clock Thu). Typed "4 candidates shared their sessions. Check them against the expectations."; pill "Skill: AI fluency check"; card "AI fluency check · Senior Marketing Manager" with four rows and verdicts; "Saved to your CRM." | the shared sessions |
| 44–45 s | Click | The cursor clicks Mira Okafor; camera push into her row | her verdict |
| 45–53 s | 6 Proof | Her CRM record (left) shows the saved verdict; Claude (right) shows "Meets the expectations for the role · 4 of 5 practices followed" and five rows: practice, Followed or Missed, the line from her session, why it matters for the role. The missed row turns red | the click |
| 53–56.5 s | 7 Result | Claude: "Shortlist · Senior Marketing Manager", "2 candidates meet the expectations", "Proof of AI fluency for the role, ready for your client", two rows "Proof attached" | – |
| 56.5–60 s | End card | Blue: "Win clients with proven AI fluency", "Practical AI Leadership" | – |

## In-house cut (rule 14 words)

| Agency | In-house |
| --- | --- |
| File "Client_JD_Senior_Marketing_Manager.pdf" | "JD_Senior_Marketing_Manager.pdf" |
| "Here's the client's JD. Set the AI fluency expectations for this role." | "Here's the JD for our open role. Set the AI fluency expectations." |
| "Build a task from the real work of the client's role." | "Build a task from our team's real work for this role." |
| "Saved to your CRM.", "Your CRM", nav "Clients" | "Saved to your ATS.", "Your ATS", nav "Applications" |
| CRM field "Client: a fintech" | ATS field "Hiring manager: Head of Marketing" |
| "Proof of AI fluency for the role, ready for your client" | "… ready for the hiring manager" |
| End card "Win clients with proven AI fluency" | "Hire people who are proficient with AI" |

## Must not show or claim

- A provided AI seat, an "AI level", a "bar", grades or percentages (page words win over the interview).
- A time claim (no task length, no "checked in N minutes"). The menu clock changes day only.
- A send action; real people, companies, ATS or CRM brands; an imitation of the ChatGPT screen.
- sengi.ai (the stack names it only on the sourcing pages).
- The word "MCP": the label says "Connects the right tools", "Connected: web analytics".
