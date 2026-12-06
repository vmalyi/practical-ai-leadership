# Brief: animated demos for the PAL website (practical-ai-leadership.com)

## Why this work exists
PAL (Practical AI Leadership, Viktor Malyi) sells AI for recruitment teams: agencies and in-house TA teams.
The whole offer runs inside the AI assistant the team already uses (Claude, ChatGPT, Copilot), connected to the
team's ATS or CRM and other sources. The new website has one page per recruitment challenge plus a home page.
Each challenge page has a demo slot in its hero ("Watch the demo"), still a placeholder. Your job: fill these
slots with silent animated demos that let a recruiter SEE the AI assistant doing the work in their tools.

## Onboard first (mandatory, before any storyboard)
1. Read every designed page, in full, in
   `/Users/viktormalyi/projects/singularity/.claude-worktrees/pal-site-concept/docs/concept/design/`:
   index.html, challenges.html, about.html, and all 11 challenge pages (01 … 08, agency and in-house variants).
   Each page describes the challenge, the method, the before/after table, the stack, who gains what, and the FAQ.
   These pages are the source of truth for what each demo shows.
2. Read the skill `/Users/viktormalyi/projects/agent-skills-private/skills/consulting-pal-website-development/`
   (SKILL.md, references/page-rules.md, references/design-pages.md) for positioning, naming (Claude first,
   sengi.ai naming), copy and design rules.
3. Skim the GTM project for context: `/Users/viktormalyi/projects/singularity/projects/ai-consultancy/ai-consultancy-gtm/docs/`
   (README, gtm_strategy, brand). Know the buyer: Head of TA / agency owner, teams of 3+.
4. For the hard-to-fill roles demo, also read how sengi.ai works: the Sengi tutorial briefs in
   `/Users/viktormalyi/projects/singularity/projects/ai-consultancy/ai-consulting-projects/sengi/docs/tutorials/v2/`
   and play `.../sengi/product/sengi-site/public/tutorials/videos/your-first-search.html` (Playwright, click play).

## Founder decisions (Viktor, 2026-12-06)
- NO voice. NO subtitles. The screen tells the story by itself: human-like prompts typed into the AI assistant,
  actions that connect to each other, one clear story per challenge.
- About 30 s per challenge demo. Highly dynamic, beautiful, vivid.
- Treg-style transitions BETWEEN steps are a must: Viktor: "They have a very beautiful dynamic animation in between
  the steps, which makes them really vivid." Study them frame by frame before you storyboard.
- On screen: Claude as the AI assistant, plus a neutral ATS/CRM mock (no brand, no real ATS/CRM logos).
- Home: ONE continuous film. A recruiter moves from challenge to challenge without breaks, switching between data
  sources (CRM, ATS) and Claude, showing what a recruiter can do for every challenge.
- Each challenge page: its own ~30 s demo.
- Build: code-built HTML/CSS/JS animation with the PAL design files, recorded to MP4 (plus poster). Files stay in
  the website repo under `docs/concept/demos/`.
- First deliverables: the "Hard-to-fill roles" demo (05-candidate-sourcing.html; check whether the in-house
  variant needs its own cut) and the home film.

## Style references
- treg.to launch videos: motion and transitions only, not colours, logos or assets. Each launch page carries its
  video: https://treg.to/rea-seo (pinned, best transitions), https://treg.to/people-search (2.9M views),
  https://treg.to/rea-marketing, https://treg.to/jobs-api, https://treg.to/social, https://treg.to/aeo,
  https://treg.to/local-business, https://treg.to/follower-analysis. Direct 1080p mp4 of the SEO launch:
  https://video.twimg.com/amplify_video/2128728443651305472/vid/avc1/1920x1080/Pb8TetN3vAMz3SqD.mp4?tag=29
  Frames: `references/treg-seo-frames.jpg`. Seen so far: kinetic headline with a swapping word and floating
  logos, a real screen with callout lines, one prompt splitting into ribbons to six assistants each with a small
  ranked list, a dark terminal with one command, an end card with the logo in a field of tool icons.
  Extract frames every 0.5 s around each transition (ffmpeg) to learn the camera moves, zooms and morphs.
- Sengi tutorials (base look of a Claude chat): frames in `references/sengi-tutorial-frames.jpg`; typed prompt with
  cursor, choice cards, profile panel sliding in, dark end card. Drop their captions; Viktor wants none now.
- PAL design system: `docs/concept/design/css/pal.css` (+ chunks/site.css, site2.css). Blue only, clean;
  no pink or lilac gradients. Font and blue from the pages.

## Content rules
- Story content only from the approved page copy and the skill. Never invent features, numbers or claims.
  Demo data (people, companies, roles) is invented and clearly fictional; no real candidate names.
- Prompts read like a real recruiter typing, short and natural.
- Work order (Viktor's rule: text, then artifact, then design): 1) plain-text storyboard with seconds per beat,
  the typed text, what moves and the transition into the next beat; Viktor approves. 2) HTML animation as a
  claude.ai artifact for review; Viktor comments; apply. 3) MP4 + poster, placed in the page demo slot
  (`a.hero-demo.pal-video.demo-ph`, 16:9, click to play; home `.ch-demo`).

## Working rules
- Write to Viktor in Simplified Technical English. Questions through AskUserQuestion (max 4, recommended first),
  routed through the coordinator per the session rules.
- Commit only in the pal-site-concept worktree (git remote vmalyi/practical-ai-leadership), explicit paths,
  "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>". Push only on Viktor's word.
  Other sessions also work in this worktree: touch only `docs/concept/demos/` and, at placement time, the demo
  slot markup; never edit css/pal.css without asking.
- Artifact review: apply comments locally, reply; publish and resolve only when Viktor says "publish".
- No voice tools, no ElevenLabs, no paid generation without asking.

## Founder feedback on the first build (Viktor, 6 Dec)
- A challenge demo may run up to 1 minute. Leave time between the actions, so the viewer sees what the assistant
  does (working states, the result to read) before the next step starts. 30 s felt crowded.
- Before each review round, check every frame for elements that do not serve the story, for layout slips and for
  flows or connectors that do not join the element they lead to.

## Founder feedback on the second build (Viktor, 6 Dec)

- Every screen element sits where it sits in the real product: the Claude composer (file tile above the text, "+"
  at bottom left, send arrow at bottom right), the file tile above the user's message, separate app windows with
  title bars. No pop-up or panel moves into a place the real app does not use (for example the sidebar).
- The cursor moves at one constant speed in real time, like a person's hand. Pauses in the story never slow it down.
- An element that is meant to look different must look clearly different. The one problem the story shows (for example the must-have that limits the result) is red and bold, an allowed exception to blue only.
