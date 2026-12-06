# Storyboard: candidate outreach demo (as built, second build, 6 Dec 2026: video rules 1.1.0 applied)

Page: `docs/concept/design/04-candidate-outreach.html` (one page for in-house teams and agencies). Slot:
`a.hero-demo.pal-video.demo-ph`, 16:9. Silent, no voice, no subtitles. Format: 1920 × 1080. Length: 56 s.
Animation: `candidate-outreach/index.html`. One cut only: the page speaks to both audiences and says "ATS or CRM", so
the film uses the page's words and has no `?v=inhouse` variant.

## The one story

A recruiter has a shortlist for a Senior Data Engineer role in her ATS or CRM. She names the five people and asks Claude
for first messages in her voice. Claude reads the shortlist, what each person shares in public, and checks where each one works now: one
person changed jobs, so her record is out of date. Claude writes two drafts for that person in the recruiter's voice,
quotes one of her past messages to show the voice, and gives each draft its source. The recruiter picks one and drops
the "congrats" opener; Claude saves it as her rule, and the next draft already follows it. Claude ends the same answer
with all five drafted; she checks, picks and sends each one herself. Everything shows inside the Claude window.

| Page line it shows | Step |
| --- | --- |
| Stack: "ATS or CRM: Your shortlist", "Recruiter's past messages: Their voice", "Candidate's social media footprint: Posts, videos and projects" | 1, 2 |
| "reads what each candidate shares in public, such as posts, videos and open-source code, and confirms where they work now" | 2, 3 |
| "A message names a job the person already left." → "confirms the person's current job before it writes the draft" | 3 |
| "Your recruiter gets two drafts in their own voice, each with its sources, and picks the one that fits." | 4 |
| "We study the messages each recruiter has sent before to capture how they write." | 4 (quoted past message) |
| "A recruiter fixes a point once, and the next drafts already include it." | 5 |
| "your recruiter checks, edits and sends it" (FAQ) | 6 |

## Demo data (all made up)

- Role: Senior Data Engineer, a logistics scale-up, New York.
- Shortlist (5): Nina Vogel, Arjun Mehta, Clara Weiss, Tom Becker, Ines Ruiz.
- Found in public: Nina, talk at a New York data meetup, Nov 2026; Arjun, open-source tool for stream processing, Oct
  2026; Clara, post on data quality checks, Nov 2026; Tom, video of a conference talk, Sep 2026; Ines, little found in
  public (the page's FAQ case: the message stays short and plain).
- Current job: four "Confirmed"; Nina "Changed jobs" (the one red problem).
- Nina's job check: ATS or CRM (last updated May 2024, "Outdated") says Data Engineer, a delivery app, since 2021.
  Her public profile today says Senior Data Engineer, a freight platform, since September 2026.
- The recruiter's past message (voice), "Your message to Jonas, March 2026": "Hi Jonas, I saw your post on fraud
  checks in card payments. A New York fintech is looking for someone with your experience. Up for a short call?"
- Draft A (Nina): "Hi Nina, congrats on your new senior role! I saw the talk you gave at the New York data meetup on
  late data in streaming pipelines. A logistics scale-up here is looking for someone with your experience. Up for a
  short call?"
- Draft B (Nina): "Hi Nina, a logistics scale-up in New York is looking for a Senior Data Engineer for its streaming
  pipelines. I saw your meetup talk on late data, and your experience fits what they need. Up for a short call?"
- Next draft (Arjun): "Hi Arjun, I saw the open-source tool you built for stream processing. A logistics scale-up in
  New York is looking for someone with your experience. Up for a short call?"

## Steps (real seconds)

| Time | Step | What the viewer sees | Caused by |
| --- | --- | --- | --- |
| 0–6 s | 1 Open | Kinetic title "Personal messages to candidates" / "Senior Data Engineer, New York · 5 people on your shortlist"; sidebar chat "5 candidate messages". Four chips close above and below: "Shortlist in your ATS or CRM", "Your past messages", "Their posts, videos and code", "Current job check"; readable about 3.5 s after the last lands | – |
| 6 s | Transition | The chips fold down into the Claude composer as the Claude window appears (what Claude will use) | – |
| 6.6–9.3 s | 2 Ask | Typed (44 characters/s, ends 9.04 s): "Let's write to Nina, Arjun, Clara, Tom and Ines about the Senior Data Engineer role. In my voice, please." (two lines in the composer). Cursor clicks send at 9.3 s | the shortlist she has |
| 9.3–18 s | 2 Research | Pill "Skill: personal outreach" with a spinner (working state, about 2 s). Claude: "Checked all 5: what each person shares in public and where they work now." Card "Shortlist from your ATS or CRM · Senior Data Engineer" with five rows: name, "Found in public", "Current job". Nina's job turns red and bold: "Changed jobs" | the prompt |
| 18.4–24.6 s | 3 Job check | The answer scrolls on (Claude keeps writing). Card "Nina Vogel · current job check": two columns with the same rows (Role, Employer, Since). Left "Your ATS or CRM", "Last updated May 2024" with a red "Outdated" label; old values struck through in red. Right "Her public profile", "Today"; new values in blue. Line: "No draft names the job she left." | Nina's red flag |
| 24.6–34.6 s | 4 Drafts | The answer scrolls on: "Two drafts for Nina, written the way you write, as in this past message:" A quote block "Your message to Jonas, March 2026" with her past message, then Draft A "Starts with her work" and Draft B "Starts with the role", each with "Source: her meetup talk, 12 Nov 2026" (plain text, no link arrow). At 27.4–34.4 s "Hi …,", "I saw" and "Up for a short call?" are marked in blue in the past message and both drafts | the job check |
| 34.7–37.1 s | 5 Fix asked | Typed (40 characters/s, ends 36.7 s): "Go with A for Nina, but drop the congrats. No congrats in any first message." Cursor clicks send at 37.1 s | Draft A opens with "congrats" |
| 37.1–45 s | 5 Rule | Pill "Skill: personal outreach". Claude: "Saved as your rule for every first message: no congrats." Two cards side by side: "Nina Vogel · Draft A, changed" ("congrats on your new senior role!" struck through in grey) and "Next draft · Arjun Mehta". The opening after the greeting turns blue in both ("I saw the talk you gave …", "I saw the open-source tool you built …"). No tag label on the cards | the typed fix |
| 45–51.3 s | 6 Result | Claude goes on in the same answer (the chat scrolls): "All five drafted with your rule. You check, pick and send each one." Card "First messages · Senior Data Engineer", columns "Builds on" and "Drafts": Nina "Draft A picked", the others "2 drafts"; Ines "Little found in public: short and plain" | the rule applied to all five |
| 51.3–56 s | End card | Blue: "Send each candidate a personal message, in less time", "Practical AI Leadership" | – |

## Holds

Each answer holds at least 3 s after its last row lands: research table about 4 s, job check about 4 s, drafts with
the past message about 8 s, the rule cards about 5 s, the result about 4 s. All motions run
in real time (`HOLDS = []`), so no motion slows inside a pause. Typing ends at least 0.2 s before each send click.

## Where this page differs from the pilot

- One cut, not two: the page is one shared page for in-house teams and agencies.
- "Your ATS or CRM" as the record's label, the page's own words, in place of "Your CRM" or "Your ATS".
- The tool is a Claude skill, so its output is Claude's own answer (cards in the chat), not an app frame. The job check
  is a card inside Claude's answer, not a second window: the skill reports the change in the chat.
- New content below the first answer appears by Claude's own scrolling while it writes, not by a click: a click on a
  row of a Claude answer opens nothing in the real product.
- The voice evidence is a quote of one past message inside Claude's answer, not a callout beside the window: every
  tool and note shows inside the Claude window (video rules 1.1.0). The result is Claude's last answer, not a
  floating window.
- No model selector in the composer, no clock in the menu bar, no link arrows on sources, no tag labels on answer
  cards. "Skill: personal outreach" is a real PAL skill (`pal-for-recruiting/product/personal-outreach`).
- Messages never say "made me think of you": they say where she saw the person's work and why she writes.

## Must not show or claim

- A send action, a copy to a channel, or the word LinkedIn, YouTube or GitHub. The film ends on "ready to send".
- The skill's internal labels (Enough, Partial, Thin, hook, calibration), "MCP" or "hosted".
- A price, a time saving, a reply rate or any number not on the page.
- Real people, companies, ATS or CRM brands.
