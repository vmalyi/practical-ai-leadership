# Storyboard: home film (third build, 6 Dec 2026: winning clients last, scene splash, short chapter titles, chat history)

Page: `docs/concept/design/index.html`, hero slot `a.hero-demo.pal-video` ("Watch: 2 min"). Silent, no voice, no
subtitles. One cut. Format: 1920 × 1080. Length: 139.2 s (sends at 12.67, 26.04, 39.69, 54.68, 69.44, 83.01, 95.15,
108.94 and 123.28 s; end card at 134.78 s). Animation: `home-film/index.html`. Machinery copied from the hard-to-fill
roles pilot, with `HOLDS = []` and every beat written in real seconds. Review artifact:
https://claude.ai/artifact/Uj2iFTZ7VZwayH2Psorng1

## Viktor's changes in this build

- Winning clients is the last scene, not the first: "Getting Clients will be the last part in the main video because
  we can continue the story". Say "get more clients", never "full fees".
- Scene changes are prominent: the chapter title pops in big over a soft blue wash, holds, then settles into the
  chapter line above the window.
- Chapter titles are short (2 to 4 words): "make them a bit more concise".
- Each scene is its own chat. Earlier chats stay in the sidebar with short titles, so by the last scene the sidebar
  shows the whole week.

## The one story

Sofia, a recruiter at an agency for data and engineering roles in Berlin, works through one week in Claude. Her
client Paula Meyer, Head of Data at a payments scale-up, gave the agency the mandate for a Senior Data Engineer role
and sent her brief. Sofia asks who in the agency's ATS or CRM fits it. Only 3 people fit, so sengi.ai builds a ranked
long list from the ATS or CRM and the open market. Claude drafts a personal first message for Lukas, Ben, Ana, Ravi
and the rest. The messages and the job ad bring 212 applications, which Claude screens. The 6 people on her shortlist
do Paula's task in their own AI assistant, and Claude checks their sessions. Sofia moves forward with the 3 who met
the expectations and asks for a short summary for Paula. She then turns that conversation into a skill, "Client
shortlist". A week later the team uses it, and the team skills show the time they saved this month. The role was fun
and Sofia now knows more strong data engineers than Paula can hire, so she asks who else is hiring for a similar
role. Claude finds Henrik Saar, a past client where the agency placed Jana Wolf, and drafts a warm first message.

## Order of the beats, and why it differs from the home page

Home page order: sourcing, outreach, application screening, AI fluency check, ATS or CRM search, team AI skills, AI
upskilling, winning clients. Film order: ATS or CRM search → sourcing → outreach → application screening → AI
fluency check → AI upskilling → team AI skills → winning clients. Each link is a cause:

1. Paula, an existing client, gave us the mandate and sent her brief → Sofia searches the people the agency
   already knows.
2. Only 3 fit → sengi.ai searches the ATS or CRM and the open market together for a long list.
3. The long list → personal first messages to the people on it, by name.
4. The messages and the job ad bring 212 applications → screening.
5. Sofia shortlists 6; Paula wants proof of AI fluency → the 6 do her task and Claude checks the sessions.
6. Sofia moves forward with the 3 who met the expectations and asks Claude for a summary for Paula (one real task in a
   normal conversation). Then she turns the conversation into a skill.
7. A week later the team has used the new skill → the team skills show the time they saved.
8. The role went well and Sofia has more strong data engineers than Paula can hire → who else is hiring for a similar
   role? Claude finds past clients and other companies, and drafts a first message to the best one.

## One style for the whole film

- One window only: the Claude desktop app. The neutral ATS or CRM appears only in pills and in Claude's answers.
  Nothing floats on the background except the open title, its chips, the scene splash, the chapter line and the end
  card.
- Pills name only real skills and tools: "Skill: personal outreach" and "Skill: create skill from conversation"
  (real skills), "sengi.ai: …" and "Your ATS or CRM: …" (real tools). Every other pill says in plain words what Claude
  does ("Checking job ads and company news for similar roles", "Screening out fake CVs, bots and repeat applicants",
  "Checking 6 test task chats against what the role expects", "Counting this month's skill runs for your team").
- Claude's own results are answer cards. Only sengi.ai output gets an app frame with a title strip.
- No tag labels on answer cards ("In your voice" is removed). No links or pseudo buttons in answers: the next step is
  always Sofia's next typed prompt.
- One text size for every chat message: the user's bubble, the typed prompt and Claude's plain answer text are all
  28 px.
- Composer as in Claude: "+" bottom left, blue send button bottom right, no model picker. Long prompts wrap to two
  lines. When files are attached the box grows upward, and the chat above scrolls with it.
- Prompts read like a recruiter talking to a colleague: conversational and concrete, with the names she means. Each
  scene starts a new chat, so each prompt names what it is about (Paula, her role, her long list).
- Scene change: at each chapter start a soft blue wash covers the window (the window sinks a little and blurs), the
  chapter title pops in at 120 px with a small zoom overshoot, holds about 0.7 s, then shrinks and moves up into the
  chapter line (48 px, bold) as the window comes back. Total 1.8 s, all in real time.
- Chapter titles state the outcome in buyer words (Viktor 6 Dec: "All the titles ... must be outcome-based"), at most 28 characters: "Find candidates you already know", "New candidates for hard roles", "Personal messages to candidates", "Keep fake
  applicants out", "Prove candidates' AI fluency", "Client shortlists in one step", "See the hours your team saves", "Win more clients". No
  "N of 8" counter.
- Sidebar: under "Chats" every chat of the week stays listed. A new chat joins at the top (highlighted) and the
  earlier ones move down: "Candidates we know", "New candidates", "Candidate messages", "Fake applicants out",
  "Who uses AI well", "Paula's shortlist", "Hours saved by skills", "New clients to win".
- Menu bar: "Claude File Edit View Window Help", no clock.
- One recruiter (Sofia R., name tag in the sidebar footer), one agency, one client for the role (Paula Meyer, Head of
  Data, a payments scale-up), one role (Senior Data Engineer, Berlin), one cast of new names.
- System words: the film says "Your ATS or CRM", as the home page does. The story is an agency's, because winning
  clients is for agencies only.

## Demo data (all made up)

- Recruiter: Sofia R. Agency for data and engineering roles, Berlin.
- Client: Paula Meyer, Head of Data, a payments scale-up, an existing client. She gave us the mandate for the
  role. Role: Senior Data Engineer, Berlin. Her brief: Brief_Senior_Data_Engineer.pdf. The intake call
  comes as a transcript tile from a meeting notes app (an app icon, never a TXT file).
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
  applications, 56 mass-sent AI applications, 14 fake CVs, 9 repeat applicants). The 212, 31, 14 and 9 match the home page's hero
  picture.
- AI fluency (candidates): Lina Park meets the expectations (4 of 5 expectations met; table columns Candidate, Result, Expectations met), Ben Akin meets (5 of 5), Lukas
  Brenner meets (4 of 5), Ravi Menon partly meets (2 of 5), 2 more below the expectations.
- Summary for Paula, one paragraph each: Lina Park applied to the job ad and passed the first screening, 4 of 5; Ben
  Akin built streaming data for 2 million users at a lending app, 5 of 5; Lukas Brenner gave a conference talk on
  streaming data in Berlin, 4 of 5.
- New skill "Client shortlist", steps from the conversation: 1 read the client's brief and the screening results in
  your ATS or CRM; 2 check each candidate's test task chat against what the role expects; 3 keep the people who meet the
  expectations; 4 write the client one short paragraph per person, with the proof. "Saved to your team's skills.
  Anyone on the team can run it."
- Hiring for a similar role now (last scene): Henrik Saar, VP Engineering, a neobank ("We placed Jana Wolf with him
  in 2023. Now hiring a Senior Data Engineer.", From your ATS or CRM, the row lights up); Ruth Adler, CTO, an
  insurtech ("Past client, 2024. Job ad for a Data Engineer, streaming data.", Job ad); Omar Haddad, Head of Data, an
  energy start-up ("New funding last week, 3 data engineer roles open.", Company news).
- First message to Henrik: "Hi Henrik, I hope Jana, whom we placed with you, is doing well. I saw you are looking for
  a Senior Data Engineer. We know several strong data engineers with streaming experience who are open to a move, so
  I may be able to help. Would a short call work for you? Sofia" It names no candidate and not Paula's company.
- Team skills this month: Personal outreach 10 min × 168 = 28 h; Candidate sourcing 45 min × 40 = 30 h; Client
  shortlist 25 min × 12 = 5 h (New, by Sofia R.). Total 63 hours saved.

## Typed prompts

1. (with the meeting-app tile "Intake call with Paula · Meeting notes app · transcript" and
   Brief_Senior_Data_Engineer.pdf) "Our client Paula gave us the mandate for her Senior Data Engineer role! Here's her
   brief and our intake call. Who in our ATS or CRM fits?"
2. "Oh, only three people in our ATS or CRM fit Paula's role? That's way too few. Let's build a proper long list with
   sengi.ai."
3. "Draft first messages to Lukas, Ben, Ana and Ravi from Paula's long list, then to the rest."
4. "Okay, now let's deal with the inbound applications. The messages and the job ad brought in 212."
5. (with the tiles "Test task chat · Lina Park", "Test task chat · Ben Akin", "+4 more chats") "Our 6 shortlisted
   candidates solved Paula's test task with their AI assistant. Here are their chats from it. How well did
   they use AI?"
6. "Good, let's move forward with Lina, Ben and Lukas, the three who met the expectations. Write Paula a short
   summary of each."
7. "Perfect. Turn what we just did into a skill, so I can do this for every client."
8. "I shared my Client shortlist skill with the team last week. How much time do our skills save us now?"
9. "Paula's role was fun, and we know more strong data engineers than it needs. Who else is in the market for similar engineers right now?"

## Steps (real seconds)

Each chapter starts with the 1.8 s scene splash; from scene 2 on, the cursor then clicks "New chat" and the new chat
joins the sidebar list.

| Time | Beat | What the viewer sees | Caused by |
| --- | --- | --- | --- |
| 0–6.7 | Open | Kinetic title "Sofia's day" / "Recruiter · data and engineering roles · Berlin"; the 8 demo names in film order as chips above and below, readable about 3.5 s; chips fold into the Claude window as it appears | – |
| 6.7–19.5 | 1 ATS or CRM search | Splash "Find candidates you already know". Chat "Candidates we know". Meeting-app tile and file tile, composer grows; prompt 1. Pill "Your ATS or CRM: searching CVs, notes and past applications". "3 people in your ATS or CRM fit. Only one record says “streaming”." Card "From your ATS or CRM" | Paula gave us the mandate |
| 19.5–34.0 | 2 Sourcing | Splash "New candidates for hard roles". New chat "New candidates". Prompt 2. Pill "sengi.ai: searching your ATS or CRM and the open market". App frame "sengi.ai · Long list · Senior Data Engineer, Berlin": "41 people on the long list", counts, four ranked rows | only 3 people |
| 34.0–48.9 | 3 Outreach | Splash "Personal messages to candidates". New chat "Candidate messages". Prompt 3. Pill "Skill: personal outreach". Card: Lukas's first message with its source. Row: Ravi Menon "Changed jobs" (red). "41 first messages, two drafts each, ready for you to check and send." | the long list |
| 48.9–63.7 | 4 Application screening | Splash "Keep fake applicants out". New chat "Fake applicants out". Prompt 4. Two pills. Card "Screening · Senior Data Engineer, Berlin": 31 Passed the first screening (blue), 5 Unclear, for a recruiter, 176 Set aside; why set aside | the outreach and the job ad |
| 63.7–76.4 | 5 AI fluency check | Splash "Prove candidates' AI fluency". New chat "Who uses AI well". Test task chat tiles, composer grows; prompt 5. Pill "Checking 6 test task chats against what the role expects". Card "AI fluency · Senior Data Engineer": five rows | the screening's shortlist |
| 76.4–103.2 | 6 AI upskilling | Splash "Client shortlists in one step". New chat "Paula's shortlist". Prompt 6. Pill "Your ATS or CRM: reading their screening results". Card "For Paula: 3 candidates for Senior Data Engineer". Prompt 7 in the same chat. Pill "Skill: create skill from conversation". Card "New skill: Client shortlist", 4 steps, "Saved to your team's skills. Anyone on the team can run it." | the 3 who met the expectations |
| 103.2–116.7 | 7 Team AI skills | Splash "See the hours your team saves". New chat "Hours saved by skills". Prompt 8. Pill "Counting this month's skill runs for your team". Card "Team skills · time saved this month": "63 hours saved", three rows; "Client shortlist · New · by Sofia R." lights up | the new skill, used by the team for a week |
| 116.7–134.8 | 8 Winning clients | Splash "Win more clients". New chat "New clients to win"; the sidebar now lists all 8 chats. Prompt 9. Pills "Your ATS or CRM: reading past clients and placements", "Checking job ads and company news for similar roles". Card "Hiring for a similar role now": who owns the hire, reason to get in touch, source; Henrik's row lights up. The answer scrolls on: pill "Skill: personal outreach", card "First message to Henrik Saar", "looking for a Senior Data Engineer" in blue. Holds about 6 s | more strong candidates than Paula can hire |
| 134.8–139.2 | End card | Blue: "Make AI work for your recruitment team" (the home page's button), "Practical AI Leadership" | – |

## Holds and motion

- `HOLDS = []`: all motion runs in real time, so no motion slows inside a pause.
- Typing at 36 characters a second ends 0.45 s before each send click. No prompt is longer than two lines.
- Each result holds at least 4 s after its last row lands (the summary for Paula holds about 6.5 s).
- Page layout flows from measured heights, so a two-line message never overlaps the next element. When an answer
  writes past the bottom of the chat, it scrolls on by itself.
- Transitions: chips fold into the window; the scene splash pops in and settles into the chapter line; a new chat
  joins the sidebar list at the top; after each send the previous answer scrolls up and out; a new chat clears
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
