# Storyboard: winning clients demo (third build, 6 Dec 2026: winning a client follows from work on a role)

Page: `docs/concept/design/07-winning-clients-for-agencies.html` (agency only, one cut).
Slot: `a.hero-demo.pal-video.demo-ph`, 16:9. Silent, no voice, no subtitles. Length: 58 s. Format: 1920 × 1080.
Animation: `winning-clients/index.html` (no `?v=inhouse` cut: the page has no in-house variant).

Viktor, 6 Dec: "You can continue the story like, 'Hey, working on this role is really fun. Do we have someone else hiring
for this in the current market? Because we're really able to provide value or we really have a very good candidate
here.' ... Is there someone else hiring for a similar role? It's far more superior." And: "Don't mention the full fees
... Just mention 'get more clients'."

## The one story

A recruiter at an agency works on a Senior Data Engineer role for a client. The role goes well: six people passed the
first screening, more strong data engineers than one role needs. The recruiter asks Claude who else is hiring for
a similar role right now. Claude checks the CRM and the market and lists four people who own such a hire, each with a
reason to get in touch. At the top is Jana Weber, a past client: the agency placed Sven Albers with her in 2023, and
she is now hiring a Senior Data Engineer. The recruiter clicks her row and her CRM record opens beside Claude (Sven
placed in March 2023, last contact March 2023, "Asked to stay in touch"). The recruiter asks for a first message to
her about the strong candidates; the personal outreach skill drafts it. The recruiter asks Claude to save it to Jana's
record; the CRM tool shows the saved record inside Claude: who to contact, why, and a message ready to send.

| Page line it shows | Step |
| --- | --- |
| "Candidates you placed who now hire, contacts who moved, and look-alikes ..." / "starting with the candidates you have already placed" (shown as a past client where the agency placed someone) | 2, 3 |
| "new funding, new leaders ... and roles that stay open" | 2 |
| "Your own history sits unused" / "each new message starts from what your team already knows" | 3 |
| "The person who owns the hire gets a message with a reason to talk ... through the personal outreach setup" | 4 |
| Stack output "Your CRM: Who to contact, why, and a message ready to send" | 5 |
| FAQ "you and your team decide who to contact" | the click in step 3, no send in the film |

## Demo data (all made up)

- The agency works data and engineering roles in Chicago. The recruiter signs as "Tom".
- Current role: Senior Data Engineer for a client, "a payments scale-up in Chicago".
- Shortlist (earlier in the chat, "6 passed the first screening"): Lukas Brandt, Data Engineer, a travel app, "7 years,
  streaming data at scale"; Ravi Menon, Senior Data Engineer, an online shop, "Python and SQL, led a team of 3"; Lina
  Hoffmann, Data Engineer, an energy start-up, "Streaming data, lives in Chicago"; Jonas Keller, Data Engineer, a media
  company, "6 years, will move to Chicago"; Mia Schulz, Senior Data Engineer, a bank, "Python and SQL, streaming data";
  Omar Haddad, Data Engineer, a mobility start-up, "5 years, Python and SQL".
- List "Hiring for a similar role · Chicago" (who owns the hire, reason to get in touch, source):
  1. Jana Weber, Head of Data, a lending app: "Hiring a Senior Data Engineer. We placed Sven Albers with her in 2023."
     Source "From your CRM".
  2. Elif Demir, VP Engineering, a neobank: "New funding: raised a Series B last week. Hiring 2 data engineers."
     Source "Market signal".
  3. Marc Feld, CTO, an insurtech: "New leader: started in November and is building a data team." Source "Market
     signal".
  4. Nora Lind, Head of Engineering, a card issuer: "Her Data Engineer role is open for 9 weeks." Source "Market
     signal".
- The past client's employer type (a lending app) differs from the current client's (a payments scale-up), so the
  viewer does not read it as the same company.
- Jana's CRM record: "Placed by you: Sven Albers, Data Engineer, March 2023"; "Last contact: March 2023"; "Note: Very
  happy with Sven. Asked to stay in touch."
- First message (personal first, then the reason, no "congrats", no tag label): "Hi Jana, I hope Sven, whom we placed
  with you in 2023, is doing well. I saw you are looking for a Senior Data Engineer. We are working with several strong
  candidates for this profile right now, with streaming data and Python experience, all in Chicago. Happy to send you
  their anonymized profiles if that helps. Best, Tom"

## Steps (real seconds, `HOLDS = []`)

| Time | Step | What the viewer sees | Caused by |
| --- | --- | --- | --- |
| 0–6 s | Open | Kinetic title "Win more clients" / "Senior Data Engineer · for a Chicago payments scale-up"; five chips close above and below it: "5+ years as a data engineer", "Streaming data at scale", "Python and SQL", "In Chicago or will move there", "Shortlist: 6 strong candidates". Last chip lands at 2.2 s, readable until 5.7 s | – |
| 6–6.7 s | Transition | Title lifts away; chips fly into the centre and fade as the Claude window scales in | – |
| 6.7–11.7 s | 1 Shortlist | The chat "4 new client leads" shows the earlier turn: "Who passed the first screening?" and the card "Shortlist · Senior Data Engineer, Chicago", "6 passed the first screening", six rows. The recruiter types (7.6–11.3 s, two lines): "This role is going really well. We have more strong data engineers than one client can hire. Who else is hiring for a similar role right now?" Cursor clicks send at 11.7 s | the strong shortlist |
| 11.7–21.5 s | 2 List | The shortlist scrolls away; the bubble rises. Pill "Checking your CRM and the market for similar roles" with spinner, then done. Card "Hiring for a similar role · Chicago" with columns "Who owns the hire", "Reason to get in touch", "Source" and four rows; hold to read | the prompt |
| 21.5 s | Click | Cursor clicks Jana's name in her row; the row turns light blue | her row says "From your CRM" |
| 21.8–28 s | 3 CRM record | The Claude window moves left; the "Your CRM" window opens on the right: "Contacts / Jana Weber", Sven Albers placed in March 2023, last contact March 2023, note "Asked to stay in touch". The cursor moves to the Claude composer | the click |
| 28–28.6 s | Back | Cursor clicks the Claude composer; the CRM window slides away and Claude moves back | the click |
| 28.8–31.5 s | 4 Ask | Typed (ends 31.0 s): "Jana asked to stay in touch. Draft her a first message about our strong candidates." Send | the CRM note and her open role |
| 31.5–42.4 s | 4 First message | Pill "Skill: personal outreach" (a real PAL product skill). Card "First message to Jana Weber" with the message; hold to read | the prompt |
| 42.4–44.1 s | 5 Ask | Typed (ends 43.7 s): "Looks good. Save it to Jana's record in our CRM." Send | the recruiter approves the draft |
| 44.1–53.5 s | 5 Saved | The cursor hides. Pill "Your CRM: saving to Jana Weber". The CRM tool shows the saved record inside Claude as an app frame "Your CRM · Contacts / Jana Weber": Jana Weber, Head of Data, a lending app (blue); block "Next step": big "Message ready to send", "Why now: She is hiring a Senior Data Engineer, and we have strong candidates.", tile "First message to Jana". Hold to read | the prompt |
| 53.5–58 s | End card | Blue: "Win mandates from companies that need your expertise" (the page's button text), "Practical AI Leadership" | – |

## Transitions

- Open to Claude: title blurs up; chips converge to the window centre and fade while the window scales from 1.05.
- Chat steps: the old page scrolls up and out as the new message rises (as in the pilot).
- CRM record: the Claude window slides 150 px left, the CRM window slides in from the right edge; back in reverse.
- End card: the blue card slides up from the bottom.

## Layout notes

- The composer and the sent bubbles wrap to two lines at 29 px; the composer text box is two lines high, so the text
  stays above "+" and the send button. Each pill and answer card is placed from the measured height of its bubble.
- The list card ends at 682 px in the window, above the composer (708 px).

## Where the pilot does not fit (the page wins)

- No file tiles: the inputs are connected sources (the shortlist in the chat, the CRM, the market).
- No market map: the message is about the agency's strong candidates, and a "few people fit" map works against "more
  strong candidates than one client can hire". The first build's map and its red hardest requirement are removed.
- No sengi.ai name and no invented skill or tool names: the first pill says in plain words what Claude does.
- No pseudo links: the CRM record opens from a click on Jana's row; the saved record shows inside Claude.
- No model selector in the composer, no clock in the menu bar, no tag labels on answer cards.
- No in-house cut and no In-house button. No red element: the story has no limiting requirement.

## Must not show or claim

- "Full fees" or any fee or price; credits or special terms.
- A send action, an email screen or a channel. The film ends on "Message ready to send".
- "Daily", "we watch" or any time claim; a clock (also not in the menu bar).
- "Signal watch" as a skill or tool name; "congrats" or "made me think of you" in a message.
- Real names of people, companies, CRMs or ATSs.
- LinkedIn posts and look-alike companies: left out to keep one story.
