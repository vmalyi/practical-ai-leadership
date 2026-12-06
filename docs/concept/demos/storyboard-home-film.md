# Storyboard: home film (second build, 6 Dec 2026, after Viktor's review comments)

Page: `docs/concept/design/index.html`, hero slot `a.hero-demo.pal-video` ("Watch: 2 min"). Silent, no voice, no
subtitles. One cut. Format: 1920 × 1080. Length: 130.7 s (sends at 10.94, 26.87, 38.63, 51.05, 64.97, 78.36, 90.65,
104.07 and 117.69 s; end card at 126.29 s). Animation: `home-film/index.html`. Machinery copied from the hard-to-fill
roles pilot, with `HOLDS = []` and every beat written in real seconds. Review artifact:
https://claude.ai/artifact/Uj2iFTZ7VZwayH2Psorng1

## The one story

Sofia, a recruiter at an agency for data and engineering roles in Berlin, works through one week, all in one Claude
window. She asks which past clients are hiring again. Claude finds Paula Meyer, Head of Data at a payments scale-up:
the agency placed Jana Wolf in Paula's team in 2023, and Paula's Senior Data Engineer role has been open for 9 weeks.
Claude drafts a warm first message. Paula signs the search contract for the role, so Sofia asks who in the agency's
ATS or CRM fits her brief. Only 3 people fit, so sengi.ai builds a ranked long list from the ATS or CRM and the open
market. Claude drafts a personal first message for Lukas, Ben, Ana, Ravi and the rest. The messages and the job ad
bring 212 applications, which Claude screens. The 6 people on her shortlist do Paula's task in their own AI
assistant, and Claude checks their sessions. Sofia moves forward with the 3 who met the expectations and asks for a
short summary for Paula. She then turns that conversation into a skill, "Client shortlist". A week later the team
uses it, and the team skills show the time they saved this month.

## Order of the beats, and why it differs from the home page

Home page order: sourcing, outreach, application screening, AI fluency check, ATS or CRM search, team AI skills, AI
upskilling, winning clients. Film order: winning clients → ATS or CRM search → sourcing → outreach → application
screening → AI fluency check → AI upskilling → team AI skills. Each link is a cause:

1. An agency first needs the mandate: Claude finds past clients who are hiring and drafts the first message to Paula.
2. Paula signs the search contract and sends her brief → Sofia searches the people the agency already knows.
3. Only 3 fit → sengi.ai searches the ATS or CRM and the open market together for a long list.
4. The long list → personal first messages to the people on it, by name.
5. The messages and the job ad bring 212 applications → screening.
6. Sofia shortlists 6; Paula wants proof of AI fluency → the 6 do her task and Claude checks the sessions.
7. Sofia moves forward with the 3 who met the expectations and asks Claude for a summary for Paula (one real task in a
   normal conversation). Then she turns the conversation into a skill.
8. A week later the team has used the new skill → the team skills show the time they saved.

## One style for the whole film

- One window only: the Claude desktop app. The neutral ATS or CRM appears only in pills and in Claude's answers. The
  earlier ATS or CRM window is gone, because its link ("Saved to your ATS or CRM ↗") is gone (Viktor's comment 13).
  Nothing floats on the background except the open title, its chips, the chapter line and the end card.
- Pills name only real skills and tools: "Skill: personal outreach" and "Skill: create skill from conversation"
  (real skills), "sengi.ai: …" and "Your ATS or CRM: …" (real tools). Every other pill says in plain words what Claude
  does ("Checking their open roles and company news", "Checking each application against the must-haves",
  "Checking 6 AI sessions against what the role expects", "Counting this month's skill runs for your team"). No
  invented skills ("signal watch", "AI fluency check" or "build a team skill" as skills).
- Claude's own results are answer cards. Only sengi.ai output gets an app frame with a title strip.
- No tag labels on answer cards ("In your voice" is removed). No links or pseudo buttons in answers: the next step is
  always Sofia's next typed prompt.
- One text size for every chat message: the user's bubble, the typed prompt and Claude's plain answer text are all
  28 px.
- Composer as in Claude: "+" bottom left, blue send button bottom right, no model picker. Long prompts wrap to two
  lines. When files are attached the box grows upward, and the chat above scrolls with it.
- Prompts read like a recruiter talking to a colleague: conversational and concrete, with the names she means.
- Chapter line: above the Claude window, the challenge's own headline from the home page in large type (48 px, bold),
  no "N of 8" counter. It changes at the start of each chapter.
- Menu bar: "Claude File Edit View Window Help", no clock.
- One recruiter (Sofia R., name tag in the sidebar footer), one agency, one client (Paula Meyer, Head of Data, a
  payments scale-up), one role (Senior Data Engineer, Berlin), one cast of new names.
- System words: the film says "Your ATS or CRM", as the home page does. The story is an agency's, because winning
  clients is for agencies only.

## Demo data (all made up)

- Recruiter: Sofia R. Agency for data and engineering roles, Berlin.
- Client: Paula Meyer, Head of Data, a payments scale-up. The agency placed Jana Wolf in her team in 2023. Role:
  Senior Data Engineer, Berlin, open for 9 weeks.
- Past clients who are hiring now: Paula Meyer ("We placed Jana Wolf with her in 2023. Her data engineer role is open
  for 9 weeks.", From your ATS or CRM); Henrik Saar, VP Engineering, a neobank ("Past client. New funding last week,
  4 data roles open.", Company news); Ruth Adler, CTO, an insurtech ("Hired data engineers through you in 2024. Now
  CTO, building a data team.", Company news).
- First message to Paula: "Hi Paula, I hope Jana is doing well and still enjoys her work in your team. I saw you have
  been looking for a Senior Data Engineer for 9 weeks now. We placed two streaming data engineers in Berlin this
  year, so I may be able to help. Would a short call work for you? Sofia"
- ATS or CRM search, 3 people: Ben Akin (past application 2024, "Streaming data for 2 million users"), Ravi Menon (CV,
  "Real-time pipelines for card payments"), Greta Holm (call note 2025, "Live event data for fraud checks").
- Long list (sengi.ai): 41 people, 12 Fit, 29 Might fit, 3 from your ATS or CRM, 38 new. Rows: Lukas Brenner (New,
  Fit, 4 of 4), Ben Akin (ATS or CRM, Fit, 4 of 4), Ana Costa (New, Fit, 4 of 4), Ravi Menon (ATS or CRM, Might fit,
  3 of 4; sengi.ai shows his new job, Data Lead, a freight platform).
- First message to Lukas: "Hi Lukas, I saw the talk you gave on streaming data at a data conference in Berlin. A
  payments company here is looking for someone with your experience. Would you be open to a short call? Sofia"
  Source: his conference talk in Berlin, November 2026. Ravi Menon changed jobs (the ATS or CRM record is out of
  date; his draft names the new job). Result: 41 first messages, two drafts each.
- Screening: 212 applications, 31 passed the first screening, 5 unclear for a recruiter, 176 set aside (97 bot
  applications, 56 clear misfits, 14 fake CVs, 9 repeat applicants). The 212, 31, 14 and 9 match the home page's hero
  picture.
- AI fluency (candidates): Lina Park meets the expectations (4 of 5 practices), Ben Akin meets (5 of 5), Lukas
  Brenner meets (4 of 5), Ravi Menon partly meets (2 of 5), 2 more below the expectations.
- Summary for Paula, one paragraph each: Lina Park applied to the job ad and passed the first screening, 4 of 5; Ben
  Akin built streaming data for 2 million users at a lending app, 5 of 5; Lukas Brenner gave a conference talk on
  streaming data in Berlin, 4 of 5.
- New skill "Client shortlist", steps from the conversation: 1 read the client's brief and the screening results in
  your ATS or CRM; 2 check each candidate's AI session against what the role expects; 3 keep the people who meet the
  expectations; 4 write the client one short paragraph per person, with the proof. "Saved to your team's skills.
  Anyone on the team can run it."
- Team skills this month: Personal outreach 10 min × 168 = 28 h; Candidate sourcing 45 min × 40 = 30 h; Client
  shortlist 25 min × 12 = 5 h (New, by Sofia R.). Total 63 hours saved.

## Typed prompts

1. "Okay, new business. Which of our past clients are hiring again? Draft a first message to the best one."
2. (with Brief_Senior_Data_Engineer.pdf) "Paula signed our search contract for the Senior Data Engineer role! Who in
   our ATS or CRM fits her brief?"
3. "Oh, only three? That's way too few. Let's build a proper long list with sengi.ai, our ATS or CRM included."
4. "Great list. Draft first messages to Lukas, Ben, Ana and Ravi, then to the rest."
5. "Okay, now let's deal with the inbound applications. The messages and the job ad brought in 212."
6. (with the session tiles) "I gave our 6 shortlisted candidates Paula's task. Here are their AI sessions. How did
   they do?"
7. "Good, let's move forward with Lina, Ben and Lukas, the three who met the expectations. Write Paula a short
   summary of each."
8. "Perfect. Turn what we just did into a skill, so I can do this for every client."
9. "The team has used Client shortlist all week. How much time are our skills saving us this month?"

## Steps (real seconds)

| Time | Beat | What the viewer sees | Caused by |
| --- | --- | --- | --- |
| 0–6.8 | Open | Kinetic title "Sofia's week" / "Recruiter · data and engineering roles · Berlin"; the 8 demo names from the home page as chips above and below, readable about 3.5 s; chips fold into the Claude window as it appears | – |
| 6.8–21.9 | 1 Winning clients | Chapter "Get more clients who need your expertise and pay full fees". Chat "New clients". Prompt 1. Pills "Your ATS or CRM: reading past clients and placements", "Checking their open roles and company news". Card "Past clients who are hiring now": who owns the hire, reason to get in touch, source; Paula's row lights up. The answer scrolls on: card "First message to Paula Meyer", "looking for a Senior Data Engineer for 9 weeks" in blue | the agency needs clients |
| 21.9–34.4 | 2 ATS or CRM search | Chapter "Find the right people in your ATS or CRM by asking in plain words". Click "New chat" (chat "Senior Data Engineer for Paula"). File tile, composer grows; prompt 2. Pill "Your ATS or CRM: searching CVs, notes and past applications". "3 people in your ATS or CRM fit. Only one record says “streaming”." Card "From your ATS or CRM" | Paula signed after the first message |
| 34.4–47.6 | 3 Sourcing | Chapter "Fill hard-to-fill roles with a ranked long list and proof for each person". Prompt 3. Pill "sengi.ai: searching your ATS or CRM and the open market". App frame "sengi.ai · Long list · Senior Data Engineer, Berlin": "41 people, ranked with proof", counts, four ranked rows | only 3 people |
| 47.6–61.1 | 4 Outreach | Chapter "Reach each candidate with a personal message". Prompt 4. Pill "Skill: personal outreach". "I checked what each person shares in public and where they work now." Card: Lukas's first message with its source. Row: Ravi Menon "Changed jobs" (red). Line "41 first messages, two drafts each, ready for you to check and send." | the long list |
| 61.1–74.5 | 5 Application screening | Chapter "Let only real applicants who fit the role reach your team". Prompt 5. Pills "Your ATS or CRM: reading 212 new applications and the job", "Checking each application against the must-haves". Card "Screening · Senior Data Engineer, Berlin": 31 Passed the first screening (blue), 5 Unclear, for a recruiter, 176 Set aside; why set aside. "Each result and its reason is saved in your ATS or CRM." | the outreach and the job ad |
| 74.5–85.9 | 6 AI fluency check | Chapter "Find out which candidates are proficient with AI". Session tiles, composer grows, the chat scrolls with it; prompt 6. Pill "Checking 6 AI sessions against what the role expects". Card "AI fluency · Senior Data Engineer": five rows with verdicts and practices followed | the screening's shortlist |
| 85.9–113.1 | 7 AI upskilling | Chapter "Get every recruiter using AI well in their daily work". Prompt 7. Pill "Your ATS or CRM: reading their screening results". Card "For Paula: 3 candidates for Senior Data Engineer", one paragraph per person. Prompt 8. Pill "Skill: create skill from conversation". Card "New skill: Client shortlist", "Steps taken from this conversation", 4 steps, "Saved to your team's skills. Anyone on the team can run it." | the 3 who met the expectations |
| 113.1–126.3 | 8 Team AI skills | Chapter "Turn your team's best ways of working into shared AI skills". Click "New chat" (chat "Team skills"). Prompt 9. Pill "Counting this month's skill runs for your team". Card "Team skills · time saved this month": "63 hours saved", rows with one run, runs, saved; "Client shortlist · New · by Sofia R." lights up | the new skill, used by the team for a week |
| 126.3–130.7 | End card | Blue: "Make AI work for your recruitment team" (the home page's button), "Practical AI Leadership" | – |

## Holds and motion

- `HOLDS = []`: all motion runs in real time, so no motion slows inside a pause.
- Typing at 32 characters a second ends 0.45 s before each send click.
- Each result holds at least 4 s after its last row lands (the summary for Paula holds about 6.5 s).
- Page layout flows from measured heights, so a two-line message never overlaps the next element. When an answer
  writes past the bottom of the chat, it scrolls on by itself.
- Transitions: chips fold into the window; after each send the previous answer scrolls up and out; a new chat clears
  the chat; the composer grows upward with attached files and shrinks at the send; the blue end card slides up.

## Must not show or claim

- A send action, an email screen or a channel. Messages end "ready for you to check and send".
- A clock or a time claim ("within an hour", "shortlist in days"). Minutes saved per skill run are shown, because the
  home page says "every skill run shows the time it saved".
- A price, credits or special terms; "MCP"; real people, companies, ATS or CRM brands.
- An invented skill or tool name, a tag label such as "In your voice", a model picker, links or pseudo buttons in an
  answer.
- A candidate's own AI assistant window (the fluency film shows one); the sessions arrive as file tiles.
- Workshops, self-checks or other steps a buyer cannot follow.
- Result cards outside the Claude window.
