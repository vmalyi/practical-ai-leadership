# Storyboard: candidate outreach demo (as built, first build, 6 Dec 2026)

Page: `docs/concept/design/04-candidate-outreach.html` (one page for in-house teams and agencies). Slot:
`a.hero-demo.pal-video.demo-ph`, 16:9. Silent, no voice, no subtitles. Format: 1920 × 1080. Length: 55.5 s.
Animation: `candidate-outreach/index.html`. One cut only: the page speaks to both audiences and says "ATS or CRM", so
the film uses the page's words and has no `?v=inhouse` variant.

## The one story

A recruiter has a shortlist for a Senior Data Engineer role in her ATS or CRM. She asks Claude for first messages in
her voice. Claude reads the shortlist, what each person shares in public, and checks where each one works now: one
person changed jobs, so her record is out of date. Claude writes two drafts for that person in the recruiter's voice,
each with its source. The recruiter picks one and drops the "congrats" opener; Claude saves it as her rule, and the next draft
already follows it. The film ends on five messages ready to send, which she checks and sends herself.

| Page line it shows | Step |
| --- | --- |
| Stack: "ATS or CRM: Your shortlist", "Recruiter's past messages: Their voice", "Candidate's social media footprint: Posts, videos and projects" | 1, 2 |
| "reads what each candidate shares in public, such as posts, videos and open-source code, and confirms where they work now" | 2, 3 |
| "A message names a job the person already left." → "confirms the person's current job before it writes the draft" | 3 |
| "Your recruiter gets two drafts in their own voice, each with its sources, and picks the one that fits." | 4 |
| "We study the messages each recruiter has sent before to capture how they write." | 4 (voice callout) |
| "A recruiter fixes a point once, and the next drafts already include it." | 5 |
| "your recruiter checks, edits and sends it" (FAQ) | 6 |

## Demo data (all made up)

- Role: Senior Data Engineer, a logistics scale-up, Hamburg.
- Shortlist (5): Nina Vogel, Arjun Mehta, Clara Weiss, Tom Becker, Ines Ruiz.
- Found in public: Nina, talk at a Hamburg data meetup, Nov 2026; Arjun, open-source tool for stream processing, Oct
  2026; Clara, post on data quality checks, Nov 2026; Tom, video of a conference talk, Sep 2026; Ines, little found in
  public (the page's FAQ case: the message stays short and plain).
- Current job: four "Confirmed"; Nina "Changed jobs" (the one red problem).
- Nina's job check: ATS or CRM (last updated May 2024, "Outdated") says Data Engineer, a delivery app, since 2021.
  Her public profile today says Senior Data Engineer, a freight platform, since September 2026.
- The recruiter's past message (voice): "Hi Jonas, your post on fraud checks in card payments made me think of you.
  A Berlin fintech needs exactly that. Up for a short call?"

## Steps (real seconds)

| Time | Step | What the viewer sees | Caused by |
| --- | --- | --- | --- |
| 0–6 s | 1 Open | Kinetic title "Senior Data Engineer" / "5 people on your shortlist · Hamburg". Four chips close above and below: "Shortlist in your ATS or CRM", "Your past messages", "Their posts, videos and code", "Current job check"; readable about 3.5 s after the last lands | – |
| 6 s | Transition | The chips fold down into the Claude composer as the Claude window appears (what Claude will use) | – |
| 6.5–9 s | 2 Ask | Typed: "Draft first messages to my Senior Data Engineer shortlist, in my voice." Cursor clicks send | the shortlist she has |
| 9–18 s | 2 Research | Pill "Skill: personal outreach" with a spinner (working state, about 2 s). Claude: "Checked all 5: what each person shares in public and where they work now." Card "Shortlist from your ATS or CRM · Senior Data Engineer" with five rows: name, "Found in public", "Current job". Nina's job turns red and bold: "Changed jobs" | the prompt |
| 18.4–24.6 s | 3 Job check | The answer scrolls on (Claude keeps writing). Card "Nina Vogel · current job check": two columns with the same rows (Role, Employer, Since). Left "Your ATS or CRM", "Last updated May 2024" with a red "Outdated" label; old values struck through in red. Right "Her public profile", "Today"; new values in blue. Line: "No draft names the job she left." | Nina's red flag |
| 24.6–34.6 s | 4 Drafts | The answer scrolls on: "Two drafts for Nina, in your voice:" Draft A "Starts with her work", Draft B "Starts with the role", each with "Source: her meetup talk, 12 Nov 2026". At 30 s the camera pulls back: the Claude window moves right, and "One of your past messages" appears at the left with the note "Same greeting and closing question". "Hi …,", "made me think of you" and "Up for a short call?" are marked in blue in the past message and the drafts; the camera returns at 34 s | the job check |
| 34.8–37.1 s | 5 Fix asked | Typed: "Use A, but drop the congrats. Same for every first message." Cursor clicks send | Draft A opens with "congrats" |
| 37.1–45 s | 5 Rule | Pill "Skill: personal outreach". Claude: "Saved as your rule for every first message: no congrats." Two cards side by side: "Nina Vogel · Draft A, changed" ("congrats on your new senior role!" struck through in grey) and "Next draft · Arjun Mehta". The words after the greeting turn blue in both ("your meetup talk …", "your open-source tool …"); Arjun's card gets the tag "Starts with their work, no congrats" | the typed fix |
| 45–50.8 s | 6 Result | Claude: "Shortlist · Senior Data Engineer", "5 first messages, ready to send", "Two drafts each, in your voice, with sources. You check, pick and send each one." Five rows, each with what the message builds on ("Draft A picked" for Nina, "2 drafts" for the others); Ines: "Short and plain: little found in public" | – |
| 50.8–55.5 s | End card | Blue: "Send each candidate a personal message, in less time", "Practical AI Leadership" | – |

## Holds

Each answer holds at least 3 s after its last row lands: research table about 4 s, job check about 4 s, drafts about
6–7 s (two 30-word messages, then the voice callout), the rule cards about 5 s, the result about 4 s. All motions run
in real time (`HOLDS = []`), so no motion slows inside a pause. Typing ends at least 0.2 s before each send click.

## Where this page differs from the pilot

- One cut, not two: the page is one shared page for in-house teams and agencies.
- "Your ATS or CRM" as the record's label, the page's own words, in place of "Your CRM" or "Your ATS".
- The tool is a Claude skill, so its output is Claude's own answer (cards in the chat), not an app frame. The job check
  is a card inside Claude's answer, not a second window: the skill reports the change in the chat.
- New content below the first answer appears by Claude's own scrolling while it writes, not by a click: a click on a
  row of a Claude answer opens nothing in the real product.
- The voice callout ("One of your past messages") sits beside the Claude window, outside the product, as a treg-style
  callout. It shows the voice as evidence, which the page leads with.

## Must not show or claim

- A send action, a copy to a channel, or the word LinkedIn, YouTube or GitHub. The film ends on "ready to send".
- The skill's internal labels (Enough, Partial, Thin, hook, calibration), "MCP" or "hosted".
- A price, a time saving, a reply rate or any number not on the page.
- Real people, companies, ATS or CRM brands.
