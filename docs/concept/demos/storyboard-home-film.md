# Storyboard: home film (first build, 6 Dec 2026)

Page: `docs/concept/design/index.html`, hero slot `a.hero-demo.pal-video` ("Watch: 2 min"). Silent, no voice, no
subtitles. One cut. Format: 1920 × 1080. Length: 121 s (sends at 9.75, 24.09, 36.71, 49.94, 63.98, 78.3, 93.91 and 105.64 s; the ATS or CRM window is open from 84.4 to 90.9 s). Animation: `home-film/index.html`. Machinery copied from
the hard-to-fill roles pilot, with `HOLDS = []` and every beat written in real seconds. Review artifact:
https://claude.ai/artifact/Uj2iFTZ7VZwayH2Psorng1

## The one story

Sofia, a recruiter at an agency for data and engineering roles in Berlin, works through one week. The signal watch
finds Paula, a Head of Data the agency placed in 2023, whose role has been open for 9 weeks; Claude drafts a first
message that opens with that reason. Paula signs, so Sofia asks Claude who in the agency's ATS or CRM fits her brief.
Only 3 people fit, so sengi.ai builds a ranked long list from the ATS or CRM and the open market. Claude drafts a
personal first message for each person. The messages and the job ad bring 212 applications, which the screening sorts.
The 6 people on her shortlist do Paula's task in their own AI assistant, and Claude checks their sessions; the
shortlist with proof lands in the ATS or CRM. On workshop day Sofia runs her own AI fluency check, which shows she uses the
team's AI skills but does not yet build her own, so she turns her client shortlist into a team skill and sees the time the
team skills saved this month.

## Order of the beats, and why it differs from the home page

Home page order: sourcing, outreach, application screening, AI fluency check, ATS or CRM search, team AI skills, AI
upskilling, winning clients. In that order three links need "meanwhile": ATS search after the fluency check repeats
the sourcing search, team skills does not follow from a search, and winning clients does not follow from training.

Film order: winning clients → ATS or CRM search → sourcing → outreach → application screening → AI fluency check → AI
upskilling → team AI skills. Each link is a cause:

1. An agency first needs the mandate: the signal watch finds Paula and drafts the first message.
2. Paula signs and sends her brief → Sofia searches the people the agency already knows.
3. Only 3 fit → sengi.ai searches the ATS or CRM and the open market together for a long list.
4. The long list is ready for outreach → personal first messages.
5. The messages and the job ad bring 212 applications → screening.
6. The people who fit form a shortlist; Paula wants proof of AI fluency → the 6 do her task and Claude checks the
   sessions; the shortlist with proof lands in the ATS or CRM.
7. After checking candidates' AI fluency, Sofia runs her own check on workshop day → it shows one gap: she uses the
   team's skills but does not yet build her own.
8. The gap → she turns her client shortlist (25 minutes by hand) into a team skill, and the team skills show the
   time they saved.

## One style for the whole film

- Tools show only in the Claude window or in the "Your ATS or CRM" window. Nothing floats on the background except the
  open title, its chips, the chapter line and the end card.
- Skills in Claude: "Skill: …" pills only ("Skill: signal watch", "Skill: personal outreach", "Skill: AI fluency
  check", "Skill: build a team skill"). Tools that are not skills keep the pilot form: "Your ATS or CRM: …",
  "sengi.ai: …", "Application screening: …". sengi.ai appears only in the sourcing beat.
- Menu bar: "Claude File Edit View Window Help", no clock. Day changes sit in the typed prompts ("Paula signed",
  "Workshop today").
- One recruiter (Sofia R., name tag in the sidebar footer), one agency, one client (Paula Meyer, Head of Data, a
  payments scale-up), one role (Senior Data Engineer, Berlin), one cast of new names.
- System words: the home page serves both readers and says "ATS or CRM" in every challenge line, so the film says
  "Your ATS or CRM" (window title, pills, tags). The story itself is an agency's, because winning clients is for
  agencies only.
- Chapter line: above the Claude window, "1 of 8" and the challenge's own headline from the home page, so the viewer
  knows which challenge each beat shows. It changes at the start of each beat.

## Demo data (all made up)

- Recruiter: Sofia R. Agency for data and engineering roles, Berlin fintech.
- Client: Paula Meyer, Head of Data, a payments scale-up. Placed by the agency in 2023. Role: Senior Data Engineer,
  Berlin, open for 9 weeks.
- Signal watch: Paula Meyer ("Placed by you in 2023. Her data engineer role is open for 9 weeks.", From your ATS or
  CRM); Henrik Saar, VP Engineering, a neobank ("New funding last week.", Market signal); Ruth Adler, CTO, an
  insurtech ("New leader since November.", Market signal).
- First message: "Hi Paula, your Senior Data Engineer role has been open for 9 weeks. Streaming data skills are rare
  in Berlin, and we placed two such engineers this year. Up for a short call? Sofia"
- ATS or CRM search, 3 people: Ben Akin (past application 2024, "Streaming data for 2 million users"), Ravi Menon (CV,
  "Real-time pipelines for card payments"), Greta Holm (call note 2025, "Live event data for fraud checks").
- Long list (sengi.ai): 41 people, 12 Fit, 29 Might fit, 3 from your ATS or CRM, 38 new. Rows: Lukas Brenner (New,
  Fit, 4 of 4), Ben Akin (ATS or CRM, Fit, 4 of 4), Ana Costa (New, Fit, 4 of 4), Ravi Menon (ATS or CRM, Might fit,
  3 of 4; sengi.ai shows his new job, Data Lead, a freight platform).
- Outreach: Lukas's draft from his meetup talk on streaming data, Nov 2026; Ravi Menon changed jobs (the record in the
  ATS or CRM is out of date; his draft names the new job). Result: 41 first messages, two drafts each.
- Screening: 212 applications, 31 ready for your team, 5 unclear for a recruiter, 176 set aside (97 bot applications,
  56 clear misfits, 14 fake CVs, 9 repeat applicants). The role and the 212, 31, 14 and 9 match the home page's hero
  picture ("212 checked. 31 fit the must-haves. 9 duplicates and 14 likely fake CVs …").
- AI fluency check (candidates): Lina Park meets the expectations (4 of 5 practices), Ben Akin meets (5 of 5), Lukas
  Brenner meets (4 of 5), Ravi Menon partly meets (2 of 5), 2 more below the expectations.
- ATS or CRM job page: "3 candidates, ready for Paula": Lina Park (Application), Ben Akin (Your ATS or CRM), Lukas
  Brenner (Open market), each "Meets the expectations · proof attached".
- Sofia's own check: 3 of 4 practices in daily use; "Builds her own AI skills for repeated work": Not yet.
- Team skills this month: Personal outreach 10 min a run × 168 = 28 h; AI fluency check 45 min × 40 = 30 h; Signal
  watch 20 min × 9 = 3 h; Client shortlist 25 min a run, New, by Sofia R. Total 61 hours saved.

## Steps (real seconds)

| Time | Beat | What the viewer sees | Caused by |
| --- | --- | --- | --- |
| 0–6.8 | Open | Kinetic title "Sofia's week" / "Recruiter · data and engineering roles · Berlin"; the 8 demo names from the home page as chips above and below, readable about 3.5 s; chips fold into the Claude window as it appears | – |
| 6.8–20.6 | 1 Winning clients | Chapter "Get more clients who need your expertise and pay full fees". Typed: "Run the signal watch and draft a first message to the top match." Pill "Skill: signal watch". Card "Signal watch · Berlin fintech": who owns the hire, reason to get in touch, source; Paula's row lights up. The answer scrolls on: "First message to Paula Meyer", "In your voice"; "open for 9 weeks" in blue | the agency needs clients |
| 20.6–33.6 | 2 ATS or CRM search | Chapter "Find the right people in your ATS or CRM by asking in plain words". Click "New chat". File "Brief_Senior_Data_Engineer.pdf"; typed: "Paula signed. Here's her brief. Who in our ATS or CRM fits?" Pill "Your ATS or CRM: searching CVs, notes and past applications". "3 people in your ATS or CRM fit. Only one record says "streaming"." Card "From your ATS or CRM" with person, found in, and the words in the record (in blue) | Paula signed after the first message |
| 33.6–47.4 | 3 Sourcing | Chapter "Fill hard-to-fill roles with a ranked long list and proof for each person". Typed: "Only 3. Use sengi.ai to build the long list, our ATS or CRM included." Pill "sengi.ai: searching your ATS or CRM and the open market". App frame "sengi.ai · Long list · Senior Data Engineer, Berlin": "41 people, ranked with proof", counts, four ranked rows with source tag, Fit / Might fit and "4 of 4 must-haves shown" | only 3 people |
| 47.4–61.0 | 4 Outreach | Chapter "Reach each candidate with a personal message". Typed: "Draft first messages to the long list, in my voice." Pill "Skill: personal outreach". "Checked what each person shares in public and where they work now." Card: Lukas's first message, in your voice, with its source. Row: Ravi Menon "Changed jobs" (red), "His draft names the new job." Line "41 first messages, two drafts each, ready for you to check and send." | the long list |
| 61.0–75.0 | 5 Application screening | Chapter "Let only real applicants who fit the role reach your team". Typed: "My messages and the job ad brought 212 applications. Screen them." Pills "Your ATS or CRM: reading 212 new applications and the job", "Application screening: checking 212 applications". App frame: 31 Ready for your team (blue), 5 Unclear, for a recruiter, 176 Set aside; why set aside: bot application 97, clear misfit 56, fake CV 14, repeat applicant 9. "Each result and its reason is saved in your ATS or CRM." | the outreach and the job ad |
| 75.0–90.0 | 6 AI fluency check | Chapter "Find out which candidates are proficient with AI". Tiles "Session · Lina Park", "Session · Ben Akin", "+4 more sessions"; typed: "My 6 shortlisted did Paula's task in their own AI assistant. Check them." Pill "Skill: AI fluency check". Card "AI fluency check · Senior Data Engineer": five rows with verdicts and practices followed. Link "Saved to your ATS or CRM ↗"; the cursor clicks it. The ATS or CRM window opens: "Jobs / Senior Data Engineer, Berlin", big "3 candidates, ready for Paula", three rows with how each was found and "Meets the expectations · proof attached" | the screening's shortlist |
| 90.0–102.6 | 7 AI upskilling | Chapter "Get every recruiter using AI well in their daily work". The cursor clicks the Claude window (the ATS or CRM window slides away), then "New chat". Typed: "Workshop today. Run my own AI fluency check first." Pill "Skill: AI fluency check". Card "AI fluency check · Sofia R.": "3 of 4 practices in daily use", four rows; "Builds her own AI skills for repeated work · Not yet" lights up; "Your training starts here, on your own work." | the candidates' check; workshop day |
| 102.6–116.6 | 8 Team AI skills | Chapter "Turn your team's best ways of working into shared AI skills". Typed: "My client shortlist takes 25 minutes by hand. Make it a team skill." Pill "Skill: build a team skill". "Saved for your team: the same 4 steps each time, the content from each job." App frame "Team skills · time saved this month": "61 hours saved", rows with value of one run, runs, hours; "Client shortlist · New · by Sofia R." lights up | the gap in her check |
| 116.6–121 | End card | Blue: "Make AI work for your recruitment team" (the home page's button), "Practical AI Leadership" | – |

## Holds and motion

- `HOLDS = []`: all motion runs in real time, so no motion slows inside a pause.
- Typing at 32 characters a second ends 0.45 s before each send click.
- Each result holds at least 4 s after its last row lands.
- Transitions: chips fold into the window; after each send the previous answer scrolls up and out; Claude's answer
  scrolls on by itself when it writes past the window; the ATS or CRM window slides in from the right when the link is
  clicked, and slides away when the cursor clicks the Claude window; the blue end card slides up.

## Must not show or claim

- A send action, an email screen or a channel. Messages end "ready for you to check and send".
- A clock or a time claim ("within an hour", "shortlist in days"). Minutes saved per skill run are shown, because the
  home page says "every skill run shows the time it saved".
- A price, credits or special terms; "MCP"; real people, companies, ATS or CRM brands.
- A candidate's own AI assistant window (the fluency film shows one); the sessions arrive as file tiles.
- Result cards outside the Claude or ATS or CRM window.
