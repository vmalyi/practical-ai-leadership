# Storyboard: winning clients demo (first build, 6 Dec 2026)

Page: `docs/concept/design/07-winning-clients-for-agencies.html` (agency only, one cut).
Slot: `a.hero-demo.pal-video.demo-ph`, 16:9. Silent, no voice, no subtitles. Length: 59 s. Format: 1920 × 1080.
Animation: `winning-clients/index.html` (no `?v=inhouse` cut: the page has no in-house variant).

## The one story

An agency owner runs the signal watch for the agency's niche in Claude. It lists five people who own a hire and have a
reason to talk, two of them from the agency's own CRM. At the top is Jana Weber: the agency placed her in 2023, she is
now Head of Data, and her data role has been open for 9 weeks. The owner opens her CRM record (placed by us, last
contact March 2023), then asks Claude for a first message that brings a market map for her open role. Claude shows the
map with the hardest requirement and one idea for it, then the first message in the owner's voice. The owner saves it
to Jana's record, and the film ends on the CRM: who to contact, why, and a message ready to send.

| Page line it shows | Step |
| --- | --- |
| "a signal watch that shows which companies have a reason to hire now, starting with the candidates you have already placed" | 1 |
| "Candidates you placed who now hire, contacts who moved, and look-alikes of companies where you already filled a role" | 1 |
| "new funding, new leaders ... and roles that stay open" | 1 |
| "Your own history sits unused" / "each new message starts from what your team already knows" | 2 |
| "your first message brings a market map for the role, with ideas for its hardest requirements and a long list of names if they want one" | 3, 4 |
| "The person who owns the hire gets a message with a reason to talk ... in your voice" | 4 |
| Stack output "Your CRM: Who to contact, why, and a message ready to send" | 5 |
| FAQ "you and your team decide who to contact" | the click in step 2, no send in the film |

## Demo data (all made up)

- Agency niche: data and engineering roles, Berlin fintech. The owner signs as "Tom".
- Employers appear only as types ("a payments scale-up", "a neobank"); people have made-up names.
- Signal watch rows (who owns the hire, reason to get in touch, source):
  1. Jana Weber, Head of Data, a payments scale-up: "Placed by you in 2023. Her data role is open for 9 weeks."
     Source "From your CRM".
  2. Elif Demir, VP Engineering, a neobank: "New funding: raised a Series B last week." Source "Market signal".
  3. Marc Feld, CTO, an insurtech: "New leader: started as CTO in November." Source "Market signal".
  4. Paul Richter, Head of Platform, a lending app: "Your client contact. Moved to this company in October."
     Source "From your CRM".
  5. Nora Lind, Head of Engineering, a card issuer: "Look-alike of 2 clients where you filled data roles."
     Source "Look-alike".
- Jana's CRM record: "Placed by you: Data Lead, a payments scale-up, March 2023"; "Last contact: March 2023";
  "Note: Very happy with the new team. Asked to stay in touch."
- Market map, Senior Data Engineer, Berlin: 5+ years as a data engineer 68 %; Streaming data at scale 7 % (red, the
  hardest requirement); Python and SQL 84 %; In Berlin or will move there 59 %. Idea: "Streaming data as a plus · If
  yes: 38 → 160 profiles".
- First message: "Hi Jana, congrats on the Head of Data role! Your Senior Data Engineer role has been open for 9 weeks,
  so I mapped the Berlin market for it. Only 7% of profiles show streaming data at scale. As a plus, four times more
  people fit. Happy to share the map, and a long list if you want one. Tom" with the tile "Market map · Senior Data
  Engineer, Berlin".

## Steps (real seconds, `HOLDS = []`)

| Time | Step | What the viewer sees | Caused by |
| --- | --- | --- | --- |
| 0–6 s | Open | Kinetic title "Your next clients / Data and engineering roles · Berlin fintech"; five chips close above and below it: "Candidate you placed now hires", "Role open for 9 weeks", "New funding", "New leader", "Contact who moved". Last chip lands at 2.2 s, readable until 5.7 s | – |
| 6–7 s | Transition | Title lifts away; chips fly into the centre and fade as the Claude window scales in | – |
| 7–9.3 s | 1 Ask | Typed in the composer: "Run the signal watch for our niche. Start with people we placed." Cursor clicks send | the owner's own business development time |
| 9.3–17 s | 1 Signal watch | Pill "Skill: signal watch" with spinner, then done. Claude card "Signal watch · Berlin fintech" with columns "Who owns the hire", "Reason to get in touch", "Source" and the five rows; hold to read | the prompt |
| 17.3 s | Click | Cursor clicks "From your CRM ↗" on Jana's row; the row turns light blue | the CRM tag |
| 17.6–24.4 s | 2 CRM record | The Claude window moves left; the "Your CRM" window opens on the right: "Contacts / Jana Weber", placed by you in March 2023, last contact March 2023, note "Asked to stay in touch". The cursor rests in the Claude composer | the click |
| 24.4–25 s | Back | Cursor clicks the Claude composer; the CRM window slides away and Claude moves back | the click |
| 25.2–27.6 s | 3 Ask | Typed: "Draft a first message to Jana. Bring a market map for her open role." Send | Jana's open role |
| 28–35 s | 3 Market map | Pill "Skill: market map". App frame "Market map · Senior Data Engineer, Berlin": "How many people fit each requirement", four bars; "Streaming data at scale" turns red and bold (7 %); "Idea for the hardest requirement": "Streaming data as a plus · If yes: 38 → 160 profiles" | the prompt |
| 35–43.5 s | 4 First message | The chat scrolls up. Pill "Skill: personal outreach". Card "First message to Jana Weber" with the quiet label "In your voice", the message and the tile "Market map · Senior Data Engineer, Berlin"; hold to read | the prompt |
| 43.6–45.4 s | 5 Ask | Typed: "Looks good. Save it to Jana's record in our CRM." Send | the owner approves the draft |
| 45.4–48.2 s | 5 Saved | Pill "Your CRM: saving to Jana Weber". Claude: "Saved to Jana's record: the reason to get in touch, the first message and the market map." Link "Open Jana Weber in your CRM ↗"; the cursor clicks it | the prompt |
| 48.4–55 s | 6 Result | The CRM window opens in the centre: Jana Weber, Head of Data, a payments scale-up (new values in blue). Block "Next step": big "Message ready to send", "Why now: Her Senior Data Engineer role is open for 9 weeks.", tiles "First message to Jana" and "Market map". Below: placed by you March 2023, last contact March 2023 | the click |
| 55–59 s | End card | Blue: "Win mandates from companies that need your expertise", "Practical AI Leadership" | – |

## Transitions

- Open to Claude: title blurs up; chips converge to the window centre and fade while the window scales from 1.05.
- Chat steps: the old page scrolls up and out as the new message rises (as in the pilot).
- CRM record: the Claude window slides 150 px left, the CRM window slides in from the right edge; back in reverse.
- Result: the Claude window recedes (scale 0.94, faded, blurred) as the CRM window rises in the centre.
- End card: the blue card slides up from the bottom.

## Where the pilot does not fit (the page wins)

- No file tiles: the owner's inputs are connected sources (CRM, market signals), so the opening chips fold into the
  window, not into the composer.
- The open has no role title: the title is the page topic and the agency's niche; the chips are the page's signals.
- No sengi.ai name: the page rules name sengi.ai only on the sourcing pages, so the pill says "Skill: market map" and
  the frame "Market map · Senior Data Engineer, Berlin".
- No in-house cut and no In-house button.
- One red element only: the hardest requirement. The CRM record shows history (placed, last contact), so it needs no
  "Outdated" marks.

## Must not show or claim

- A send action, an email screen or a channel. The film ends on "Message ready to send".
- "Daily", "we watch" or any time claim for the signal watch; a clock beyond the menu bar.
- A price, credits or special terms.
- Real names of people, companies, CRMs or ATSs.
- LinkedIn posts (method step 4) and contract wins: left out to keep one story.
