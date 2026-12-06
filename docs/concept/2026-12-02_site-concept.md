# practical-ai-leadership.com: concept for the new site (2026-12-02)

> **Page-writing rules win over this file.** They live in the skill `consulting-pal-website-development`
> (`references/page-rules.md`): outcome headlines, "We analyze / We build / We support your team", Claude named
> before ChatGPT and never Copilot, 2026 facts only. Principles 2 and 9 below are older drafts where they differ.
> **The decisions of 6 Dec (end of section 8) and the plan in section 9 replace the release-1 scope of 2 Dec.**

**Status:** agreed with Viktor on 2026-12-02, step by step, in one working session. Nothing is built yet.
This file replaces the Built-In AI concept behind the current site.

**Background files** (in the singularity monorepo, `projects/ai-consultancy/ai-consultancy-gtm/docs/`):
- `website/2026-12-02_sitemap.md`: the sitemap with every decision and Viktor's words
- `website/2026-12-02_research-brief.md`: one row per page (buyer pain, market gap, line, search term)
- `website/research/`: competitors, voice of the customer, SEO keywords, client demo inventory, buyer fit check,
  hyreflow comparison
- `concept/icp.md`, `concept/offer-and-pricing.md`, `concept/linkedin-about.md`: who it is for, the offer,
  the LinkedIn positioning of 2026-12-01

---

## 1. What the site is for

The site of Viktor's consulting practice: AI for recruitment teams with 3 or more recruiters, in-house teams and
agencies, built into the AI assistant they already use (any AI assistant the team uses). One job: a Head of Talent
Acquisition or an agency owner sees their own challenge, understands how it is solved, and books a call with Viktor.

The positioning is the LinkedIn profile of 2026-12-01: headline "AI for recruitment teams", banner line "Fill more
roles with AI that fits how your recruitment team works".

## 2. Who reads it

| Buyer | What they are judged on | What they want from the site |
|---|---|---|
| Head or Director of Talent Acquisition (in-house, 3+ recruiters) | Quality of hire, hiring-manager satisfaction, time to fill, more roles with the same team, numbers the CFO accepts | Proof that the team handles more roles at the same quality, safely |
| Owner, managing director or partner of an agency or search firm (3+ recruiters) | Fees per consultant, growth without new hires, new mandates, fill rate | Proof that each consultant bills more and the method stays with the firm |

## 3. Principles

1. **Challenges, not use cases.** The site is organised by the buyer's challenges. The menu word is "Challenges".
2. **Challenge first, deeper on each level.** Each level explains more of how to overcome the challenge:
   ```
   LEVEL 1  Challenge page     "Is this our problem?"    pain in buyer words, the outcome, the path in short
   LEVEL 2  Subpage            "How is it solved?"       the method step by step, shown openly; a real demo
   LEVEL 3  Blog or resource   "Can we do it ourselves?" full how-to, template or lead magnet
   Every level ends with: "Want help with this in your team? Book a call with Viktor."
   ```
   Viktor gives away what he knows and sells the implementation inside the team.
3. **Buyer outcome first, recruiter pain as proof.** Each page opens with the buyer's result, then shows the
   recruiter pain that proves it, and names which buyer it serves first.
4. **The assistant-first recruiting stack.** One idea on every page: the team's AI assistant is its workspace; the
   ATS and data providers become data sources; the team owns building blocks (skills) instead of renting platforms.
   Every challenge page has the same block, "Where this sits in your stack", that shows which building blocks this
   challenge adds. Name: "Your recruiting stack, in your AI assistant" (decided 2 Dec).
5. **Custom, personal, engineered.** A consulting engagement where Viktor works with one team, with deep AI
   engineering. No academy, no course, no platform.
6. **Buyer language, concrete names.** Page names and URLs say what the page does, in the words buyers use.
7. **Copy rules.** Fifth-grade reading level at most; New York Times writing principles; written with
   `/meta-clear-copy-writing`; outcome first; concrete; real client pains only; no hype (recruiters are tired of AI
   pitches); honest limits in one line; no "X, not Y" sentence form.
8. **Hard rules.** No prices, fees, percentages or discounts. No client names (exception: the existing saferspaces
   testimonials on the home page). Never say that Sengi's engine runs inside the consulting work. The method for
   checking a candidate's AI fluency is explained on its page at a normal depth, like every other method (decided
   2 Dec, replaces the private rule of 2026-11-22). "AI-native" is banned in copy, with one exception: the subpage "AI-native ATS selection".
9. **Form taken from hyreflow, not its text.** "Sound familiar?" buyer quotes; a chat mock-up with the real prompt,
   the steps and the result; "your team gives, we build, your team runs"; before and after; "what you hold when it
   finishes"; "when you see X, it usually means Y"; honest limits; FAQ from real objections. Avoid: product names as
   navigation, many entry points, prices.
10. **Work order.** ASCII or plain text first, then artifacts with copy and rough layout, then the design system and
    the build. SEO is part of the copy work. English first, then German. Viktor approves the exact text of each page.

## 4. Pages

```
practical-ai-leadership.com                              (English; German under /de/, same English slugs)
│
├── /                                                     HOME: pain → the stack idea → 9 challenge cards →
│                                                         how we work → proof → Sengi invitation → book a call
│
├── /challenges                                           list of the 9 challenges
│   ├── /inbound-application-screening                1   Inbound application screening (in-house first)
│   │     (more subpages later)
│   ├── /candidate-ai-fluency-assessment              2   Candidate AI fluency assessment (subpages later)
│   ├── /ats-and-ai                                   3   ATS and AI (agency first: more placements from your own database)
│   │   ├── /candidate-sourcing-in-your-ats               Find people you already know by asking in plain words
│   │   ├── /ai-reports-back-to-ats                       Save AI candidate reports and notes back to your ATS
│   │   ├── /ats-data-cleanup                             Update old candidate profiles without manual checks
│   │   ├── /ats-migration                                ATS migration without losing candidate notes (GDPR)
│   │   └── /ai-native-ats-selection                      AI-native ATS selection: 6 requirements, tested live
│   ├── /candidate-outreach                           4   Candidate outreach (agency page; in-house: example under 6)
│   │   ├── /personalized-candidate-outreach              Personalized candidate outreach without templates
│   │   └── /team-candidate-outreach-skill                One candidate outreach skill for the whole team
│   ├── /candidate-sourcing                           5   Candidate sourcing → Sengi
│   │   ├── /talent-market-size-check                     Talent market size check before you accept a search
│   │   ├── /evidence-based-long-list                     Long list with proof for every must-have
│   │   ├── /ats-and-external-sourcing                    One long list from your ATS and external sources
│   │   ├── /job-brief-check                              Short; links to Sengi's brief tools (full topic under 6)
│   │   └── /ai-sourcing-tool-comparison                  Kept, visible in search (decided 2 Dec)
│   ├── /team-ai-workflows                            6   How your team works with AI
│   │   ├── /recruiting-process-mapping                   Find the repeated work worth turning into AI skills
│   │   ├── /team-knowledge-extraction                    The team's know-how from chats, calls and documents,
│   │   │                                                 into skills and the company brain (evidence-search method)
│   │   ├── /position-intake-and-calibration              One standard brief with the hiring manager; feedback in one format
│   │   ├── /recruiting-process-as-ai-skills              Your recruiting process as AI skills
│   │   ├── /ai-candidate-reports                         Example: candidate report from the interview in 5 minutes
│   │   ├── /team-rollout-of-ai-skills                    Every recruiter works with the same skills
│   │   ├── /ai-skill-maintenance                         Skills that keep improving: tested, versioned, fixed
│   │   └── /company-brain-for-recruiting                 Every call, client and candidate note, searchable
│   │     path: map → extract know-how → pilot one skill → team rollout → maintain → company brain
│   ├── /winning-clients-for-agencies                 7   Winning new clients for recruitment agencies (subpages later)
│   ├── /ai-upskilling-for-recruiters                 8   AI upskilling (English: rollout step of 6; German: AI Act Art. 4 duty)
│
├── /how-we-work                                          Audit → Augment → Hand over → Maintain; firm-wide AI rules
│                                                         (data protection, AI Act, works council) in every engagement
├── /resources                                            lead magnets; at least one level-3 piece per challenge
├── /blog                                                 articles; level 3 of the challenges
├── /about                                                Viktor: background, why recruitment, why Sengi
├── /case-studies                                         later, after the first client consent
└── /imprint   /privacy
```

URLs are drafts. The SEO research proposes final slugs (for example `/challenges/ai-application-screening`,
`/challenges/candidate-ai-skills-assessment`, `/challenges/win-clients-recruitment-agency`,
`/challenges/ai-training-for-recruiters`); they are set in the copy step.

## 5. Buyer outcome lines (drafts)

| Challenge | Line |
|---|---|
| 1 Screening | Only real applicants who fit the role get to your TA team. (approved 4 Dec) |
| 2 AI fluency | In-house: Hire people who really work with AI, tested the same way in every interview. Agency: Show your client proof of AI skill that a CV cannot show. |
| 3 ATS and AI | Agency: More placements from your own database, with no new sourcing spend. |
| 4 Outreach | Agency: More candidate conversations per consultant each week. |
| 5 Sourcing | Agency: Candidates your client has not seen, with proof for every must-have. Accept only searches you can fill. |
| 6 Team and AI | In-house: Your team handles more roles at the same quality, with numbers your CFO accepts. Agency: Each consultant bills more, and the method stays with the firm when people leave. |
| 7 Winning clients | New mandates from the companies and people you already placed. |
| 8 Upskilling | Every recruiter uses the team's AI skills on Monday, and you can prove AI literacy under the AI Act. |

## 6. What sets the offer apart (from the research)

- In DACH, no firm was found that builds, connects and maintains shared AI-assistant skills for
  recruiting teams (likely, not proven). In the UK and US, at least 7 firms sell "map, build, train, maintain".
- Clearest ground: in-house TA teams; inbound screening and fake candidates; candidate AI fluency; measured results
  from usage data against the ATS; compliance and the works council; tested, versioned skills; DACH delivery.
- hyreflow sells a layer every agency rents (connector, 105 plays, credits, an 8-week academy). Viktor builds the
  team's own building blocks, fitted to its process, which the team keeps.

## 7. Technical direction

- The same kind of backend as sengi.ai: Cloudflare (Workers) behind the static site.
- Separate consulting intake forms, lead-magnet forms and calendar booking, so they are told apart from Sengi's.
  Today only Sengi ones exist.
- From sengi.ai: structured data, sitemap.xml, hreflang EN/DE, llms.txt, IndexNow, PostHog events with consent.
- Design: the brand package (`projects/ai-consultancy/docs/brand-package`, "Ink & Signal", Archivo); its Built-In AI
  slogan must be updated first.

## 8. Open points (agreed order for the next session: A, then B, C, D)

**Decided on 2 Dec 2026 (round 1, technical and scope)**
- Release size (A.4): release 1 = home, the 9 challenge pages, how-we-work, about, imprint and privacy, in English
  and German. Subpages and level-3 pieces follow in waves.
- Hosting (C.8 and B.6): the site moves from GitHub Pages to Cloudflare, in its own project apart from Sengi. Real
  redirects (`_redirects`) and a form Worker, as on sengi.ai. A push to main still deploys. The old URLs are only
  `/en`, `/de`, `/en/imprint`, `/de/imprint`.
- Form leads (B.6): the same mechanism as Sengi, into the same Attio workspace. Heads-up from Viktor: PAL will need
  CRM skills like the Sengi family, maybe one skill for both modes (Sengi or consulting). Not now.
- Booking (B.5): Google booking page plus 3 required questions (team size, ATS, main role types). An automated step
  acts on the answers: qualified teams go on to book, others go to content. The routing logic is still to design.
- Defaults, no objection: PostHog stays cookie-free (memory only), so no cookie banner; one event per call-to-action
  button and per lead magnet (B.7). SEO plumbing as on sengi.ai (C.9). The privacy page covers what we ship, in the
  sengi.ai legal-minimum style (C.10).
- German form of address (A.3): "Sie" on the site; "du" or "ihr" in the blog and the lead magnets.
- Proof (A.2): demos with made-up data, Sengi as a product Viktor built, his own skills and numbers. No anonymous
  client results. Which proof goes on which page is chosen per page.
- One template for every challenge page (Viktor: the winning structure). Only the content changes from challenge to
  challenge, never the structure.
- The saferspaces testimonials stay on the home page until references from recruiting clients replace them.
- Demo videos (D.13): not part of release 1; a later step.
- Home headline (A.1): the LinkedIn banner line "Fill more roles with AI that fits how your recruitment team works."
- Stack name (D.12): "Your recruiting stack, in your AI assistant". The block on each challenge page is called
  "Where this sits in your recruiting stack".
- Follow-up tasks now unblocked: update the brand package to this headline and stack name (D.11); align the LinkedIn
  About and banner with the site (D.14).
- New order for the rest: German form of address (A.3); then one at a time: proof (A.2) with the demo videos (D.13),
  home headline (A.1), stack name (D.12), the "Also open" items. Brand package (D.11) and LinkedIn (D.14) become
  follow-up tasks after A.1 and D.12.

**A. Decisions that shape the outlines (needed before the outlines)**
1. Home page headline: the LinkedIn banner line "Fill more roles with AI that fits how your recruitment team works",
   or the 3x promises (no client proof yet).
2. Proof without client names: demos with made-up data, Sengi as a product Viktor built, his own 100+ skills, his
   background. The two saferspaces testimonials from the old positioning: stay or go.
3. German form of address: "Sie" (most B2B sites) or "ihr" (used in the FRED deck).
4. Release size: about 80 pages in two languages. Option: release 1 = home, the 9 challenge pages, how-we-work and
   about, EN and DE; subpages and level-3 pieces follow in waves.

**B. Conversion: how a visitor becomes a call**
5. Booking step with qualifying questions (team size, ATS, role types) that filters out solo recruiters.
6. Lead-magnet forms with a work email need a backend (the site is static on GitHub Pages; sengi.ai has a form relay).
   Leads go into Attio. Consulting forms and calendar stay separate from Sengi's.
7. Analytics: PostHog is on the site; one event per call to action and per lead magnet; cookie consent must match.

**C. Technical and SEO (patterns from sengi.ai)**
8. Redirects from the old Built-In AI URLs to the new pages, to keep the search rank.
9. SEO plumbing: hreflang EN/DE, structured data, sitemap.xml, llms.txt, IndexNow.
10. Privacy page that covers the forms, the analytics and any form provider.

**D. Brand and consistency**
11. The brand package still says "Built-In AI" (`BRAND.md`, slogan "AI built-in. Same team, more output."); update it
    before the design step.
12. A fixed name for the stack idea (drafts: "assistant-first recruiting stack", "building blocks, not platforms").
13. Demo videos: blur real candidate names or record again with made-up people.
14. LinkedIn About and banner point to the new site, with the same words on both.

**Decided on 5 Dec 2026:** no separate How we work page; a general version of how we work goes on the home page, and
each challenge page keeps its own "How we do it with your team" block. No German pages for now. The site nav is
Challenges · Resources · About. The About page uses the approved LinkedIn About with the site rules plus Viktor's
history in his own words. The challenges list is a plain grouped list. Order: About and challenges list, then home.

**Decided on 6 Dec 2026 (release 1 scope and order):**
- Release 1 is English only: home, the challenge pages (in-house and agency versions where agreed), About, the
  challenges list, Imprint and Privacy. No separate How we work page: home section 5 ("We analyze / We build / We
  support your team") replaces it, and every challenge page uses the same three steps.
- After release 1: the Resources page (copy from an interview with Viktor), the German pages, subpages in waves,
  demo videos, client quotes and logos.
- Nav: "Recruitment challenges · Resources · About". Footer adds Imprint and Privacy; no LinkedIn link for now.
- Home end headline stays "Better hires and less manual work, with the team you have" (Viktor's choice).
- LinkedIn About and banner (D.14) are not part of release 1 work.
- The design system for the pages: the PAL look stays; its text part is rewritten to the current positioning (it
  still says "Built-In AI for SMEs" and "AI built-in. Same team, more output."). Which parts come from the Sengi design
  system is decided from 3-4 visual options in an artifact.

**Decided on 4 Dec 2026 (pages per reader):** where a challenge serves both readers, it may get two pages, each named
the way that reader names it. Two pages: 2 candidate AI fluency, 3 ATS and AI, 5 candidate sourcing (in-house: "source
like the best agencies, without the agency fee"). One shared page: 1 fake applications, 4 outreach, 6 team AI
workflows, 8 upskilling. Agency only: 7 winning clients. One challenge list shows all pages. In-house pages may pitch
openly against agencies, direct but without insults.

**Decided on 4 Dec 2026:** challenge 9 "Measured AI results" is dropped. The subpage "Fake candidate detection" is merged into challenge 1, which the interview turned into the check against fake and repeat applications.

**Also open, decided on 2 Dec 2026:** the AI sourcing tool comparison subpage stays, visible in search (later
wave). Challenge 2 is named "Candidate AI fluency" (`/candidate-ai-fluency-assessment`). The terms "AI-native" and
"company brain" stay in the page names. The AI-fluency method is explained without going extra deep, so teams can
build it themselves. The subpage "Client updates" is dropped.

## 9. Next steps

Done by 6 Dec: points A, page outlines, English copy for all release-1 pages as wireframe artifacts, imprint and
privacy drafts.

1. Last copy check: an independent review of the links between pages (page rule 47).
2. SEO pass on the final copy: small word changes only, no rewrite. Keyword data from
   `projects/ai-consultancy/ai-consultancy-gtm/docs/website/research/seo-keywords.md` (US, UK, English in
   Germany), refreshed with the skills `meta-seo-ai-keyword-search-volume` (AI assistant demand) and
   `meta-seo-ai-overview-keyword-finder` (terms that show a Google AI Overview); then `meta-seo-optimization` per
   page (title, meta description, headings, FAQ, structured data). Viktor approves a per-page list of old and new words.
3. Design system: choose the Sengi parts from visual options, rewrite the PAL text part, set up the final PAL design
   system in Claude (Design System artifact type).
4. Designed pages as artifacts, mobile first, before any build: one page first and several feedback rounds on it;
   then the other pages.
5. Captured for later, not dropped: the hero demos and animations (own session; placeholders until then), and the
   brand package update to the new positioning (the design-system text part covers the website side).
6. Build in a worktree (Cloudflare move, redirects, form Worker, booking page with routing, Attio, PostHog, SEO
   plumbing), confirm the privacy placeholders, clean real names in the pain-post data, local preview, go live after
   Viktor's go. Viktor discusses this step separately.
