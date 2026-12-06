# Storyboard: hard-to-fill roles demo (as built, fifth build, 6 Dec 2026)

Page: `docs/concept/design/05-candidate-sourcing.html` (agency) and `05-candidate-sourcing-in-house.html`.
Slot: `a.hero-demo.pal-video.demo-ph`, 16:9. Silent, no voice, no subtitles. Length: 56.7 s. Format: 1920 × 1080.
Animation: `hard-to-fill-roles/index.html`; `?v=inhouse` for the in-house cut. Review artifact:
https://claude.ai/artifact/YUtwNpZSP8anDqG3AcZ8bx

## The one story

A recruiter gets a hard role. From the intake call and the client's draft job description, Claude makes one clear list
of must-haves. sengi.ai maps the market in Claude and shows the must-have that limits the result. The client agrees to
make it a plus, and sengi.ai builds one long list from the CRM and the open market. A person from the CRM is checked
against her old record, and the film ends on the long list, ready for outreach.

| Page line it shows | Step |
| --- | --- |
| "the brief marks every must-have that cannot be proven online" | 2 |
| "how many people match each must-have that can be checked online, so you and your client can add, drop or soften one" | 3 |
| "searches your CRM and the open market together"; "ranks the people you already know with the same proof checks" | 4, 5 |
| "Every name on the list comes with proof of why the person fits" | 5, 6 |

## Demo data (all made up)

- Role: Head of Fraud Risk, payments scale-up, Amsterdam. Employers only as types ("a neobank").
- Must-haves: 6+ years in payments fraud or risk; Took a fraud model live; Has led a risk team; In Amsterdam or will move
  there (all checked online); Has worked through a regulator audit (ask in the interview).
- Market map: 72 %, 41 %, 9 %, 64 % of checked profiles; change line "Has led a risk team as a plus. If yes: 34 → 120
  profiles".
- Long list: 41 people, 12 Fit and 29 Might fit, 9 from the CRM. Names: Lea Hartmann, Jonas Brandt, Mira Okafor,
  Tobias Lenz, Sara Nyberg.
- Lea Hartmann: the CRM says Fraud Analyst, a payment provider, Rotterdam, last updated March 2024 (outdated). Her profile
  today: Head of Fraud Analytics, a neobank, Amsterdam; 3 of 3 must-haves shown, team lead open.

## Steps (real seconds, agency cut)

| Time | Step | What the viewer sees | Caused by |
| --- | --- | --- | --- |
| 0–7 s | 1 Open | Kinetic title "New candidates for hard roles" (in-house: "New candidates, no agency fee") with the line "Head of Fraud Risk · Amsterdam payments scale-up" under it; sidebar chat "Fraud Risk candidates"; the five must-haves as chips close above and below it, readable about 3.5 s | – |
| 7–8 s | Transition | The chips fold into two file tiles in the Claude composer as the Claude window appears | – |
| 8–18 s | 2 Intake | Meeting-app tile "Intake call with Paula" (meeting notes app transcript) and file "JD_draft_v3.docx"; typed: "Here's my call with our client Paula and her JD draft. What does she really need?" Pill "Comparing the call with the JD draft" (plain words: no real skill does this step). Answer "JD draft: 10+ years. On the call: 6+ is enough. One clear list:" and the card "Must-haves for Head of Fraud Risk" with notes "JD draft said 10+" and "Only on the call"; four tagged "Checked online", one "Ask in the interview" | the recruiter's real inputs |
| 18–28 s | 3 Market map | Typed: "Good list. Now ask sengi.ai how many people match each one." Pill "sengi.ai: mapping the market". Map in a sengi.ai app frame inside Claude; "Has led a risk team" turns red (9 %); change row "Has led a risk team as a plus · If yes: 34 → 120 profiles" | the four online must-haves |
| 28–31 s | 4 Long list asked | Typed: "I called Paula. Team lead is fine as a plus. Build the long list, CRM too." | the change the map suggested |
| 31–38 s | 4 Long list | Source pills "Your CRM" and "Open market"; six lines of one style pour into the Claude window "LONG LIST · Head of Fraud Risk, Amsterdam"; rows with "From your CRM" or "New" and Fit / Might fit | the prompt |
| 38–40 s | Click | The cursor clicks Lea Hartmann (From your CRM); camera push into her row | the CRM tag |
| 40–48 s | 5 Lea | Her profile opens in Claude ("Long list › Lea Hartmann"); her CRM record opens beside it. Same rows: current role, location, last updated. CRM values struck through in red, "Outdated" next to "March 2024"; new values in blue; must-haves with Shown / Open | the click |
| 48–53 s | 6 Result | Claude: "LONG LIST · Head of Fraud Risk, Amsterdam", "41 people, ready for outreach", "9 from your CRM · 32 new to your client", five rows | – |
| 53–57 s | End card | Blue: "Show your clients new candidates for hard-to-fill roles", "Practical AI Leadership" | – |

## In-house cut (rule 14 words)

| Agency | In-house |
| --- | --- |
| Title "New candidates for hard roles" | "New candidates, no agency fee" |
| "Here's my call with our client Paula and her JD draft. What does she really need?" | "Here's my call with hiring manager Markus and his JD draft. What does he need?" |
| "I called Paula. Team lead is fine as a plus. Build the long list, CRM too." | "I called Markus. Team lead is fine as a plus. Build the long list, ATS too." |
| "Your CRM", "From your CRM", "Clients" | "Your ATS", "From your ATS", "Applications" |
| Last updated "March 2024" | "March 2024, when she applied" |
| "9 from your CRM · 32 new to your client" | "9 from your ATS · 32 who never applied" |
| End card "Show your clients new candidates for hard-to-fill roles" | "Fill hard-to-fill roles with your own team" |

## Must not show or claim

- A price, credits or special terms.
- That sengi.ai learns from yes/no answers, or that we calibrate the search.
- Any send action. The film ends on the long list, ready for outreach; nothing is sent.
- Real names of people or companies; real ATS or CRM brands.
- A time claim beyond the page.

## Decisions (Viktor, 6 Dec)

1. First storyboard approved; title open and end card; no clock.
2. Up to 1 minute, with time to read after each action.
3. Third round: build it as a real recruiter works; sengi.ai shows inside Claude; no "Plus" section, no "Ask on the
   first call" box; CRM record and profile with the same rows; end on the long list ready for outreach.
4. Send button PAL blue.
5. General rules from the home film review: no model selector in the composer, no clock in the menu bar, no invented
   skill names (the intake pill says in plain words what Claude does), prompts conversational and concrete with the
   people named (Paula, the client; Markus, the hiring manager).
