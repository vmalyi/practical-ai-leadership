# Storyboard: ATS and AI demo (first build, 6 Dec 2026)

Pages: `docs/concept/design/03-ats-and-ai.html` (agency, "CRM") and `03-ats-and-ai-in-house.html` (in-house, "ATS").
Slot: `a.hero-demo.pal-video.demo-ph`, 16:9. Silent, no voice, no subtitles. Length: 51 s. Format: 1920 × 1080.
Animation: `ats-and-ai/index.html`; `?v=inhouse` for the in-house cut. Machinery copied from the hard-to-fill roles
pilot, with `HOLDS = []` and every beat written in real seconds.

## The one story

A recruiter gets a new role and asks Claude who in the team's CRM fits. Claude searches CVs, notes and past
applications in plain words and finds four people; only one record uses the brief's own words. The best fit, Anna,
has a profile from 2023, so the recruiter asks Claude to refresh it, and Claude writes the new values into her CRM
record. After a call with Anna (off screen), the recruiter types three quick notes and Claude saves them to her
record as a call note. A click opens the record in the CRM: fresh profile and call note, ready for the next step.

| Page line it shows | Step |
| --- | --- |
| "Recruiters ask in plain words, and the AI assistant searches CVs, notes and past applications" | 2 |
| "The CRM search needs the exact words. When a CV describes the same experience in other words, the search misses the person." | 2 |
| "When a person fits a role you work on, the AI assistant refreshes their profile" | 3 |
| "Your AI assistant saves call notes and updates into the CRM"; "their notes go straight back into the CRM" | 3, 4 |
| Stack, right box: "CRM: Call notes and fresh profiles" | 5 |

## Recruiter inputs and tools (from the method and stack sections)

- Inputs: the role brief (a file), the team's CRM or ATS, the recruiter's own notes from a call.
- Tools: the Claude desktop app, connected to the CRM or ATS ("CRM connection to your AI assistant"), with AI skills
  ("a search in plain words", "Profile refresh when you need it"). The connection and the skills have no window of
  their own: they show as status pills in Claude. The neutral CRM or ATS is a browser window titled "Your CRM" or
  "Your ATS", with no brand.
- No sengi.ai: this page's stack does not name it.

## Demo data (all made up)

- Role: Head of Customer Success, Hamburg, a B2B software firm. Must-haves (open chips): Has led a customer success
  team; B2B software clients; German and English; Hamburg or nearby.
- Brief file: `Brief_Head_of_Customer_Success.pdf`.
- Search result, four people, "Found in" source and the words in their record:
  - Anna Weber, Account Team Lead, a software firm. CV: "Led 6 account managers for software clients". Profile from
    May 2023 (red: the one problem).
  - Malik Demir, Customer Success Manager, a SaaS firm. Call note, 2025: "Wants to lead a team next". Updated Sep 2025.
  - Jana Kowalski, Client Services Lead, an HR software firm. Client shortlist, 2024: "Owns renewals for 40 business
    clients". Updated Feb 2025.
  - Tom Richter, Head of Support, a logistics software firm. CV: "Grew the client care team from 2 to 9". Updated
    Jun 2025.
- Anna's refresh: Current role "Account Team Lead, a software firm" → "Customer Success Lead, a logistics software
  firm"; Team "6 account managers" → "11 people in customer success"; Last updated "May 2023" (Outdated) → "Today".
- Call note: "Open to a move"; "Notice period: 3 months"; "Wants to lead a bigger team".

## Steps (real seconds, agency cut)

| Time | Step | What the viewer sees | Caused by |
| --- | --- | --- | --- |
| 0–6 s | 1 Open | Kinetic title "Head of Customer Success / Hamburg · B2B software firm"; the four must-haves as chips close above and below it, readable 3.5 s after the last chip lands | – |
| 5.5–6.6 s | Transition | The chips fold into the file tile "Brief_Head_of_Customer_Success.pdf" in the Claude composer as the Claude window appears | – |
| 6.8–9.1 s | 2 Ask | Typed: "Here's the client's brief. Who in our CRM fits?" Cursor clicks send | the brief |
| 9.1–17 s | 2 Search | Pill "Your CRM: searching CVs, notes and past applications". Answer "4 people in your CRM fit. Only one record says "customer success"." Card "From your CRM" with four rows: name, role, "Found in …" and the words in the record. Anna's row: red "Profile from May 2023" | the prompt |
| 17–19.5 s | 3 Ask | Typed: "Anna looks best, but her profile is from 2023. Refresh it in our CRM." | the red date |
| 19.5–29 s | 3 Refresh | Pill "Skill: profile refresh". Card "Anna Weber" with two columns, "In your CRM" and "Today", same rows: Current role, Team, Last updated. Old values struck through in red, "Outdated" next to May 2023, new values in blue. Line "New values from her public profile." Pill "Your CRM: updating Anna's record" turns to done | the prompt |
| 29.3–32.3 s | 4 Ask | Typed: "Called Anna: open to a move, 3 months notice, wants a bigger team. Save it to her record." | the call (off screen) |
| 32.3–39 s | 4 Note | Pill "Your CRM: saving a call note" turns to done. "Saved to Anna's record:" and a note card "Call note · today" with three lines. Link "Anna Weber in your CRM ↗"; the cursor clicks it | the prompt |
| 39–46.5 s | 5 Result | The CRM window opens over Claude: "Candidates / Anna Weber", chip "Updated today", the fresh fields in blue, Activity: "Today · Call note" (new, highlighted), "Today · Profile refreshed", "May 2023 · CV added", each new entry "Saved from Claude". Camera push toward the new call note, then pull back | the click |
| 46.5–51 s | End card | Blue: "Make your CRM work with your AI and get its full value", "Practical AI Leadership" | – |

## In-house cut (page rule 14 words, text swaps only)

| Agency | In-house |
| --- | --- |
| "Here's the client's brief. Who in our CRM fits?" | "Here's the hiring manager's brief. Who in our ATS fits?" |
| "Your CRM: searching CVs, notes and past applications" | "Your ATS: searching CVs, notes and past applications" |
| "4 people in your CRM fit. …", card "From your CRM" | "4 people in your ATS fit. …", "From your ATS" |
| Anna found in "CV"; Jana found in "Client shortlist, 2024" | "Application, 2023"; "Application, 2024" |
| "… Refresh it in our CRM.", "In your CRM", "Your CRM: updating Anna's record" | "… in our ATS.", "In your ATS", "Your ATS: …" |
| "Your CRM: saving a call note", "Anna Weber in your CRM ↗" | "Your ATS: …", "Anna Weber in your ATS ↗" |
| Window "Your CRM", nav "Clients" | "Your ATS", nav "Applications" |
| Activity "May 2023 · CV added" | "May 2023 · Applied: Customer Success Manager, final round" |
| End card "Make your CRM work with your AI and get its full value" | "Make your ATS work with your AI and get its full value" |

## Must not show or claim

- A CRM or ATS brand, a price, a time claim or a clock.
- CRM selection and migration (consulting work, not a recruiter's afternoon).
- A send action to a candidate. The film ends on the updated record.
- Real names of people or companies.

## Left out on purpose

- The pipeline question ("You ask your AI assistant about clients, sources and recruiters"). On the page the owner or
  Head of TA asks it, not the recruiter, so it does not follow from the recruiter's steps. It would need its own film
  or a second person.
- Client history next to candidates (agency only) and "when a recruiter leaves" (in-house only): the two cuts may
  differ only in words.

## Where this page differs from the pilot

- No sengi.ai and no app frame inside Claude: the CRM connection returns data, and Claude writes its own answer
  cards. The pills name the connection ("Your CRM: …") or the skill ("Skill: profile refresh").
- The second window is the CRM in a browser, opened by a link in Claude's answer, and it is the result screen
  (the stack's right box), not a side-by-side check.
- The call input is the recruiter's own typed note, not a file: an attach menu would be new Claude UI that is not
  confirmed.
- End card text is the page's button text (longer than the pilot's).
