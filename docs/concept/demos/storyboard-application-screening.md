# Storyboard: application screening demo (second build, 6 Dec 2026: general rules from the home-film review)

Page: `docs/concept/design/01-application-screening.html` (one page for in-house teams and agencies).
Slot: `a.hero-demo.pal-video.demo-ph`, 16:9. Silent, no voice, no subtitles. Length: 57.5 s. Format: 1920 × 1080.
Animation: `application-screening/index.html`. One cut only (no `?v=inhouse`). Review artifact:
https://claude.ai/artifact/TYzJrScAfJYMxBngudERVE

## The one story

A job ad brought 248 new applications this week. The recruiter asks Claude to screen them from the ATS. The four
checks from the page run on each application, and the applications split into three groups: passed the first
screening, unclear for a recruiter, set aside. The recruiter opens one set-aside case inside Claude and sees why: the
work history on the CV does not match the person's public profiles. Back in the chat, the recruiter decides one
unclear case and asks Claude to save every result with its reason in the ATS. The recruiter clicks the ATS window
behind Claude, and the film ends in the ATS, on the job's list with a result and a reason for each applicant.

| Page line it shows | Step |
| --- | --- |
| Collect: "Your AI assistant pulls new applications from your ATS, together with the job each person applied for." | 2 |
| Check: "compare each application with the person's public profiles, earlier applications and look-alikes, then with the must-haves of the job" | 2 |
| Stack: "Fake CV check", "Repeat applicant check", "Look-alike application check"; the fourth check is named "Fake AI Bot Applications Filter" (Viktor, 6 Dec: "We need to name it exactly what it is.") | 1, 2 |
| Sort: real applicants go straight to your team, fakes and bot applications are set aside, and unclear cases go to a recruiter. | 3 |
| "Every CV is compared with what the person's public profiles show." | 4 |
| "People who fit stay in, even with unusual CVs" | 3, 6 |
| "When a case is unclear, it goes to a recruiter together with the reason." | 5 |
| Save: "Each result and its reason go back into your ATS or CRM" | 6 |

## Inputs and tools (from the page's method and stack)

- Input: the job's new applications in the team's ATS, together with the job. No files: the recruiter attaches
  nothing, so the composer has no file tiles.
- Windows: the Claude desktop app, and the team's neutral ATS (title "Your ATS", no brand).
- The checks run inside Claude. No PAL skill for screening exists, so no skill name: the pill says in plain words
  what Claude does, "Screening out fake CVs, bots and repeat applicants", and the tool frames are titled
  "Checks · Senior Data Analyst, Hamburg" and "Screening result · Senior Data Analyst, Hamburg". The four check names
  come from the page's stack. Reading and saving show as "Your ATS: …" pills. No sengi.ai, no "MCP", no "connector".
- Every step shows inside the Claude window or the ATS window. Nothing floats on the background. The ATS window sits
  behind the Claude window from the first prompt on (its title strip "Your ATS" shows above Claude). Menu bar without a
  clock. Composer without a model selector.

## Demo data (all made up, sample numbers)

- Job: Senior Data Analyst, Hamburg, on-site. Must-haves from the job: SQL and Python; 3+ years as an analyst; works
  in Hamburg or will move there.
- 248 new applications since Monday. Checks: Fake CV check 41, Repeat applicant check 17, Look-alike application
  check 22, Fake AI Bot Applications Filter 16, signs of AI-written CVs and mass sending (96 set aside). Groups: 143 passed the first screening, 9 unclear, 96 set aside.
  After the recruiter's decision on Omar: 144, 8, 96.
- People: Jana Hoffmann (passed), Priya Nair (passed, unusual CV: a project portfolio), Omar Haddad (unclear: his CV
  says Data Analyst, his public profile says BI Developer, same employer and dates), Daniel Brooks (set aside, made-up
  CV), Anna Kowalska (set aside, applied again 3 days ago with another CV), Leon Fischer (set aside, same text as 11
  other applications), Marco Silva (set aside, AI bot application: "Same AI-written cover letter sent to 40 jobs in one hour.").
- Daniel Brooks, the same rows on both sides: Current job "Senior Data Analyst, a logistics group" vs "Junior
  Analyst, a retail chain"; 2019 to 2024 "Data Analyst, a logistics group" vs "Student, a university in Hamburg";
  Experience as analyst "6 years" vs "1 year"; Location "Hamburg" vs "Hamburg" (matches).

## Steps (real seconds)

| Time | Step | What the viewer sees | Caused by |
| --- | --- | --- | --- |
| 0–6.5 s | 1 Open | Kinetic title "Keep fake applicants out" / "Senior Data Analyst, Hamburg · 248 new applications"; sidebar chat "Fake applicants out"; the four checks as chips close above and below it, readable about 3.5 s | – |
| 6–7 s | Transition | The chips fall into the empty prompt box as the Claude window appears, the ATS window behind it | – |
| 6.8–9.3 s | 2 Ask | Typed: "Okay, now let's deal with the 248 new applications for Senior Data Analyst." (typing ends 9.0 s). Send click | the flood of applications |
| 9.3–19.6 s | 2 Collect and check | Pill "Your ATS: reading 248 new applications and the job". Claude: "248 new applications for Senior Data Analyst, Hamburg, on-site." Pill "Screening out fake CVs, bots and repeat applicants". Frame "Checks · Senior Data Analyst, Hamburg" with the four checks, one row each: what it compares, a spinner, then the count set aside | the prompt |
| 19.6–26.4 s | 3 Sort | The chat scrolls on to Claude's next card, "Screening result · Senior Data Analyst, Hamburg", inside the Claude window. Node "248 applications" splits along three equal lines into three groups: "Passed the first screening 143" (blue), "Unclear, for a recruiter 9", "Set aside, with the reason 96". Two or three example rows with a short reason each; Priya Nair "Unusual CV (a portfolio). Matches her profiles." stays in the passed group | the checks |
| 26.5 s | Click | The cursor clicks Daniel Brooks (set aside, "Made-up CV"); his row lights up | the reason "Made-up CV" |
| 26.9–35.2 s | 4 Why | His case opens inside the Claude window, over the chat: title strip "Set aside · Daniel Brooks" with a close button, "Set aside: made-up CV" as plain text. Two columns "On his CV" and "On his public profiles", same rows. CV values that do not match turn red and struck through with "Does not match"; profile values in blue; location "Matches". Reason: "The work history on his CV does not match his public profiles." | the click |
| 35.25 s | Close | The cursor clicks the close button; the case closes, the chat shows again | the recruiter has seen why |
| 36.0–38 s | 5 Unclear case | The chat scrolls on to the card "Unclear, for a recruiter · 9" with Omar Haddad's case and its reason: "Same employer and dates, other job title. A recruiter decides." | the unclear group |
| 38.0–41.1 s | 5 Decide | Typed: "Omar is fine, his BI work counts. Save all results with the reasons in our ATS." (typing ends 40.4 s). Send click | the recruiter reads the reason (the human step) |
| 41.1–44.6 s | 6 Save | Pill "Your ATS: saving 248 results with reasons". Frame "Your ATS · Senior Data Analyst, Hamburg": "248 results saved, each with its reason." and "144 passed the first screening · 8 unclear · 96 set aside". No link or button in the answer | the prompt |
| 44.7 s | Click | The cursor clicks the title strip of the ATS window behind Claude; the ATS comes to the front | the recruiter checks the saved results |
| 44.75–53.6 s | 6 Result | The ATS: "Jobs / Senior Data Analyst, Hamburg". Three boxes: "Passed the first screening 144" (blue, big), "Unclear, for a recruiter 8", "Set aside, with the reason 96". Table: Applicant, Screening result, Reason; Omar shows "Passed the first screening · Kept by a recruiter: BI work counts." | the click |
| 53.6–57.5 s | End card | Blue: "Keep fake applicants away from your team", "Practical AI Leadership" | – |

## Words and rules that differ from the pilot

- One cut: the page serves in-house teams and agencies on one page, so the pilot's two cuts and the word swap
  (agency CRM, in-house ATS) do not apply. The page says "ATS" where applications come in and "ATS or CRM" where
  results are saved; the film says "Your ATS" in both places.
- No file tiles: the input sits in the ATS, so the pilot's opening fold into file tiles becomes a fold into the empty
  prompt box.
- The second prompt carries the human step the page names: a recruiter decides an unclear case.
- Allowed red: the CV values that do not match the public profiles.
- Status words are true for the step: the screening result is "Passed the first screening", never "Ready for your
  team". No tag labels on Claude's answer cards; status tags stay only in the ATS table's "Screening result" column.

## Must not show or claim

- "Rejected", a score, a rank or a percent match. Set-aside people are "Set aside", with a reason.
- "Verified", "0 fakes", "all must-haves proven", or that the checks catch every fake (FAQ: the interview remains the
  final check).
- sengi.ai, "MCP", "connector", a price, a time claim or a clock (also none in the menu bar).
- Invented skill or tool names, a model selector, pseudo links or buttons in an answer ("Open in your ATS ↗").
- Any send action to applicants. Real names of people or companies; real ATS or CRM brands.
- That applications are checked against the must-haves (Viktor, 6 Dec: "We are not checking them against must-haves.
  We are checking them for fraud, fake applications"). The film screens for fake CVs, bots and repeat applicants only.
  No "Clear misfit" wording and no location-misfit example.
