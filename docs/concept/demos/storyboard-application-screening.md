# Storyboard: application screening demo (first build, 6 Dec 2026)

Page: `docs/concept/design/01-application-screening.html` (one page for in-house teams and agencies).
Slot: `a.hero-demo.pal-video.demo-ph`, 16:9. Silent, no voice, no subtitles. Length: 57.5 s. Format: 1920 × 1080.
Animation: `application-screening/index.html`. One cut only (no `?v=inhouse`). Review artifact:
https://claude.ai/artifact/TYzJrScAfJYMxBngudERVE

## The one story

A job ad brought 248 new applications this week. The recruiter asks Claude to screen them from the ATS. The four
checks from the page run on each application, and the applications split into three groups: ready for the team,
unclear for a recruiter, set aside. The recruiter opens one set-aside case and sees why: the work history on the CV
does not match the person's public profiles. Back in the chat, the recruiter decides one unclear case and asks Claude
to save every result with its reason in the ATS. The film ends in the ATS, on the job's list with a result and a reason
for each applicant.

| Page line it shows | Step |
| --- | --- |
| Collect: "Your AI assistant pulls new applications from your ATS, together with the job each person applied for." | 2 |
| Check: "compare each application with the person's public profiles, earlier applications and look-alikes, then with the must-haves of the job" | 2 |
| Stack: "Fake CV check", "Repeat applicant check", "Look-alike application check", "Clear misfit filter" | 1, 2 |
| Sort: "People who fit go straight to your team, while fakes and clear misfits are set aside and unclear cases go to a recruiter." | 3 |
| "Every CV is compared with what the person's public profiles show." | 4 |
| "People who fit stay in, even with unusual CVs" | 3, 6 |
| "When a case is unclear, it goes to a recruiter together with the reason." | 5 |
| Save: "Each result and its reason go back into your ATS or CRM" | 6 |

## Inputs and tools (from the page's method and stack)

- Input: the job's new applications in the team's ATS, together with the job. No files: the recruiter attaches
  nothing, so the composer has no file tiles.
- Windows: the Claude desktop app, and the team's neutral ATS (title "Your ATS", no brand).
- The checks run inside Claude, as a tool of the team's AI assistant. They have no product name on the page, so the
  tool shows under the page's own words: status pill "Application screening: checking 248 applications" and an app
  frame titled "Application screening · Senior Data Analyst, Hamburg". Reading and saving show as "Your ATS: …"
  pills. No sengi.ai, no "MCP", no "connector".

## Demo data (all made up, sample numbers)

- Job: Senior Data Analyst, Hamburg, on-site. Must-haves from the job: SQL and Python; 3+ years as an analyst; works
  in Hamburg or will move there.
- 248 new applications since Monday. Checks: Fake CV check 41, Repeat applicant check 17, Look-alike application
  check 22, Clear misfit filter 16 (96 set aside). Groups: 143 ready for your team, 9 unclear, 96 set aside.
  After the recruiter's decision on Omar: 144, 8, 96.
- People: Jana Hoffmann (ready), Priya Nair (ready, unusual CV: a project portfolio), Omar Haddad (unclear: his CV
  says Data Analyst, his public profile says BI Developer, same employer and dates), Daniel Brooks (set aside, made-up
  CV), Anna Kowalska (set aside, applied again 3 days ago with another CV), Leon Fischer (set aside, same text as 11
  other applications), Marco Silva (set aside, lives in Lisbon, job is on-site in Hamburg, no move planned).
- Daniel Brooks, the same rows on both sides: Current job "Senior Data Analyst, a logistics group" vs "Junior
  Analyst, a retail chain"; 2019 to 2024 "Data Analyst, a logistics group" vs "Student, a university in Hamburg";
  Experience as analyst "6 years" vs "1 year"; Location "Hamburg" vs "Hamburg" (matches).

## Steps (real seconds)

| Time | Step | What the viewer sees | Caused by |
| --- | --- | --- | --- |
| 0–6.5 s | 1 Open | Kinetic title "Senior Data Analyst" / "Hamburg · 248 new applications this week"; the four checks as chips close above and below it, readable about 3.5 s | – |
| 6–7 s | Transition | The chips fall into the empty prompt box as the Claude window appears | – |
| 7–10 s | 2 Ask | Typed: "Screen this week's applications for Senior Data Analyst in our ATS." Send click | the flood of applications |
| 10–20 s | 2 Collect and check | Pill "Your ATS: reading 248 new applications and the job". Claude: "248 new applications for Senior Data Analyst, Hamburg, on-site. I check each one against the job's must-haves." Pill "Application screening: checking 248 applications". App frame with the four checks, one row each: what it compares, a spinner, then the count set aside | the prompt |
| 20–27 s | 3 Sort | The chat recedes. Node "248 applications" splits along three equal lines into three groups in a Claude window: "Ready for your team 143" (blue), "Unclear, for a recruiter 9", "Set aside 96". Two or three example rows with a short reason each; Priya Nair "Unusual CV (a portfolio), must-haves shown" stays in the ready group | the checks |
| 27–28.5 s | Click | The cursor clicks Daniel Brooks (Set aside, "Made-up CV"); camera push into his row | the reason "Made-up CV" |
| 28.5–36 s | 4 Why | His case opens in Claude ("Application screening › Daniel Brooks", "Set aside · Made-up CV"). Two columns "On his CV" and "On his public profiles", same rows. CV values that do not match turn red and struck through with "Does not match"; profile values in blue; location "Matches". Reason: "The work history on his CV does not match his public profiles." | the click |
| 36–39.5 s | 5 Unclear case | Back in the chat: "Unclear, for a recruiter · 9". Omar Haddad's case with its reason: "Same employer and dates. His CV says Data Analyst, his public profile says BI Developer. A recruiter decides." | the unclear group |
| 39.5–42 s | 5 Decide | Typed: "Keep Omar, BI work counts. Save all results in our ATS." Send click | the recruiter reads the reason (the human step) |
| 42–46.5 s | 6 Save | Pill "Your ATS: saving 248 results with reasons". Frame "Your ATS · Senior Data Analyst": "248 results saved, each with its reason." and "144 ready for your team · 8 unclear · 96 set aside"; link "Open in your ATS ↗". Cursor clicks the link | the prompt |
| 46.5–54 s | 6 Result | The ATS window opens: "Jobs / Senior Data Analyst, Hamburg". Three boxes: "Ready for your team 144" (blue, big), "Unclear, for a recruiter 8", "Set aside 96". Table: Applicant, Screening result, Reason; Omar shows "Ready for your team · Kept by a recruiter: BI work counts" | the click |
| 54–58 s | End card | Blue: "Keep fake applicants away from your team", "Practical AI Leadership" | – |

## Words and rules that differ from the pilot

- One cut: the page serves in-house teams and agencies on one page, so the pilot's two cuts and the word swap
  (agency CRM, in-house ATS) do not apply. The page says "ATS" where applications come in and "ATS or CRM" where
  results are saved; the film says "Your ATS" in both places.
- No file tiles: the input sits in the ATS, so the pilot's opening fold into file tiles becomes a fold into the empty
  prompt box.
- The second prompt carries the human step the page names: a recruiter decides an unclear case.
- Allowed red: the CV values that do not match the public profiles.

## Must not show or claim

- "Rejected", a score, a rank or a percent match. Set-aside people are "Set aside", with a reason.
- "Verified", "0 fakes", "all must-haves proven", or that the checks catch every fake (FAQ: the interview remains the
  final check).
- sengi.ai, "MCP", "connector", a price, a time claim or a clock beyond the menu bar.
- Any send action to applicants. Real names of people or companies; real ATS or CRM brands.
