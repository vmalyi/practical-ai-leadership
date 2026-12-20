# Homepage 15 tests and About page plan (2026-12-21)

Date: 2026-12-21

Purpose: this is steps 1 to 4 of the Todoist task "PAL + Sengi websites — check the homepages with 15 tests and improve the About pages". This doc covers the PAL site only. It has the 15-test result for the English homepage, the gaps on the About page, and a short change list.

Status: waits for Viktor's approval. No site copy was changed.

## 1. Sources

| Source | What it gave us |
|---|---|
| https://x.com/heyblake/status/2108270706157121945 | The 15 homepage tests (Blake Emal, 8 Oct 2026). The wording of the 15 tests is exact. |
| https://x.com/RobHoffman_/status/2102476527200043250 | The 8 elements of an About page, and the 16 rows of the key-facts table (Rob Hoffman, 22 Sep 2026). |
| https://x.com/RobHoffman_/status/2099577674763243765 | The list of 9 page types that drive most conversions (Rob Hoffman, 14 Sep 2026). |
| https://x.com/ohitswes/status/2102670896377025023 | A hero layout for an AI product (Wes, 23 Sep 2026). |

Read this note about the X posts. We could not open x.com directly. The post text came from mirror sites (xitter.cf and search results of other mirrors). The mirrors flatten line breaks, so the words are exact and the line breaks are rebuilt. We did not see the images of the hero-layout post. We know that layout only from the author's replies. We do not judge the hero layout in this doc.

The live pages were fetched on 2026-12-21: the English homepage (https://practical-ai-leadership.com/) and the About page (https://practical-ai-leadership.com/about/). Every live quote below was checked against that text. The repo files `site/content/home.json` and `site/content/about.json` are named only as the place where a change would be made.

The new words in this doc come from only two places: the founder interview (`2026-12-04_page-interview.md`) and text that is already live.

## 2. The rule for the verdicts

Each test is PASS or FAIL. PASS means a buyer who reads the live page meets the test without help. A test that is met only in part is FAIL, and its reason starts with "Partly:".

- Test 6 compares the first in-body button with the first in-body proof. The header button is ignored. Proof means a result of this service: a customer result, a number from real work, a case, or a real output or demo of the product. Opinions of third parties about the problem, and market statistics, are not proof.
- Test 7 judges the button text alone.
- Test 8: "why this" means why this offer works for the buyer. "Why now" means timing or market urgency. PASS if why-this comes first, or if there is no why-now section and why-this is present.

## 3. The 15 tests on the English homepage

| # | Test | Verdict | Reason | Live quote |
|---|---|---|---|---|
| 1 | Can a buyer name the product after reading the headline? | FAIL | Partly: the headline names the audience and "AI". It does not say what is sold. | "Better hires and less manual work, with AI that fits how your recruitment team works." |
| 2 | Does the headline describe the buyer's problem, not your category? | FAIL | Partly: the headline states a wanted result and the category "AI". The problem comes in the next section. | "Better hires and less manual work, with AI that fits how your recruitment team works." and later "Most recruitment teams use AI without structure, know-how or the right tools" |
| 3 | Does the subhead explain what changes after they buy? | FAIL | Partly: it says where the work happens. It names no change in time, cost or hires. | "We help your recruitment team get this work done in the AI assistant it already uses, with a custom AI building block for each task." |
| 4 | Can someone repeat the promise without using your internal language? | FAIL | Partly: "Better hires and less manual work" is easy to repeat. "Custom AI building block" is our own term. | "with a custom AI building block for each task" |
| 5 | Does every feature connect to a business outcome? | FAIL | Partly: the eight cards start with an outcome. The "how" step names our activity and no outcome. | "We build it into your tools" and the card "Fill hard-to-fill roles with a ranked long list and proof for each person" |
| 6 | Does the page show proof before asking for a demo? | FAIL | The first in-body button is in the hero. The first proof of this service is the first demo card, far below it. The quote cards and the study numbers are third-party opinions and market data, so they are not proof. | Button: "Make AI work for your recruitment team". First proof: "Watch the demo" |
| 7 | Does the CTA say what happens next? | FAIL | The button text names a wish. It does not name a call or any next step. | "Make AI work for your recruitment team" |
| 8 | Does the page answer "why this" before "why now"? | FAIL | The why-now section comes first. The why-this section ("how we work") comes after the eight outcomes. | First: "The AI assistant is becoming the place where your recruiters work". Later: "Your team gets more done, with AI added where it pays off" |
| 9 | Can a buyer disqualify themselves quickly? | FAIL | Partly: the audience is named. No line says who the service is not for. | "For in-house TA teams and agencies." |
| 10 | Does the copy name the cost of staying with the current problem? | FAIL | Partly: it has one market number. It names no cost in time, money or lost hires for the reader's team. | "but fewer than 5% saw it change their results" |
| 11 | Does each section handle one objection? | FAIL | Partly: each FAQ question handles one objection. The other sections mix a claim, evidence and an offer. | "We already use ChatGPT or Claude. What would change?" and the section "Pick the outcome your recruitment team needs most" with eight outcomes |
| 12 | Does the copy use words buyers say on sales calls? | FAIL | Partly: many buyer words are there. Our own terms sit in the headline area and in the card list. | "Fake CVs, bot applications and repeat applicants" and "Turn your team's best ways of working into shared AI skills" |
| 13 | Can you remove half the adjectives? | PASS | The copy has few adjectives, and most carry a fact. Little can be cut. | "Steps where AI does not pay off stay as they are." |
| 14 | Does the page make one clear argument? | FAIL | Partly: the idea "AI in the assistant you already use" repeats. The page then offers eight outcomes and three market stories. | "Each building block works on its own. Start with the one your team needs most and add the others later." |
| 15 | Would the page still work if your logo disappeared? | FAIL | Partly: the hero and problem text would fit any AI consultant. Only the founder block is specific to this seller. | "Most recruitment teams use AI without structure, know-how or the right tools" and "I am Viktor Malyi, a hands-on AI engineer, entrepreneur and independent AI consultant for recruitment teams, with 8 years of building AI systems." |

Score: 1 PASS (test 13) and 14 FAIL. Of the 14 fails, 11 are "Partly:" (tests 1, 2, 3, 4, 5, 9, 10, 11, 12, 14, 15). Three are plain fails (tests 6, 7, 8).

Note on test 6: the hero film is still a placeholder on the live page. It has no visible text. When the film ships, check again where the first proof sits compared with the hero button.

## 4. About page versus the 8 elements

Live About page: https://practical-ai-leadership.com/about/. It has one H1, a portrait, two founder paragraphs, a LinkedIn link, the H2 "How I help recruitment teams" and the H2 "Find where AI brings your team the most value first". It has no H3, no table and no FAQ.

| # | Element (Rob Hoffman) | Status | What the live About page has now |
|---|---|---|---|
| 1 | Value sentence: "[COMPANY] is a [CATEGORY] that [DOES XYZ] for [ICP]." | missing | Partly: only a fragment under the H1. "Independent AI consultant for recruitment teams" |
| 2 | Core services under "what [COMPANY] does", each in an H3, with the outcome | missing | Partly: the work is in plain paragraphs, with no H3 per service. "I help your teams achieve this by studying each step of their work." |
| 3 | "What makes [COMPANY] different": about 5 differentiators, with competitors by name | missing | Nothing on the page. Naming competitors needs Viktor's answer (see the change list, item 8). |
| 4 | "Who uses [COMPANY]": bullets with the exact ICP segments | missing | Partly: the segments are in one sentence, with no heading and no bullets. "I work with Heads of Talent Acquisition and their in-house teams, and with owners and partners of recruitment agencies and search firms." |
| 5 | "The team behind [COMPANY]": names, backstory, origin, social links | present | Name, backstory and a LinkedIn link are there. The block has no heading. "I am a hands-on AI engineer and business owner with 18 years in tech, 8 of them building AI systems." and the link "Viktor Malyi on LinkedIn" |
| 6 | "How [COMPANY] works": channels, response times, who you work with, turnaround, onboarding | missing | Partly: the page names the first step. It names no channel, response time or turnaround. "In a short discovery call, we look at how your team works today." |
| 7 | "Key facts" H2 as an HTML table or definition list | missing | No key-facts block. |
| 8 | FAQ: H2 with the questions as H3 | missing | No FAQ on About. The homepage has a six-question FAQ. |

Score: 1 present, 7 missing. Elements 3 and 6 do apply to this site. Element 3 needs Viktor's answers first.

### Key-facts table draft (16 rows)

A row has a value only when a source is named. Other rows say "needs Viktor's answer".

| Row | Draft value | Source |
|---|---|---|
| Company Name | Practical AI Leadership | `site/public/llms.txt` line 1; the live site header |
| Type | Independent AI consultancy for recruitment teams | `site/public/llms.txt` line 3 |
| Founded | needs Viktor's answer | no source |
| Founder | Viktor Malyi | `site/content/imprint.html` |
| Headquarters | Münster, Germany | `site/content/imprint.html` (city and country only) |
| Website | https://practical-ai-leadership.com/ | `site/public/llms.txt` |
| Core Offering | Recruiting work done in the AI assistant your team already uses, such as Claude or ChatGPT | `site/public/llms.txt` line 3 |
| Pricing | needs Viktor's answer | no source. The concept doc `2026-12-02_site-concept.md` bans prices on the site, so the row can say only what Viktor approves. |
| Contract Terms | needs Viktor's answer | no source |
| Services | Finds where AI pays off in your team's hiring work. Builds AI into the processes your team already has and connects your AI assistant to your ATS or CRM. Trains your recruiters and shows the time each process saves. | `site/public/llms.txt`, section "What Practical AI Leadership does" |
| Communication | Starts with a short discovery call. Email: viktor@practical-ai-leadership.com. Response time: needs Viktor's answer. | live homepage ("It starts with a short discovery call."); `site/content/imprint.html` |
| Notable Clients | needs Viktor's answer; public repo: name only with the client's consent | no source |
| Customers Served | In-house talent acquisition teams and recruitment agencies. The number of customers needs Viktor's answer. | `site/public/llms.txt`, section "Who it is for" |
| Projects Delivered | needs Viktor's answer. Do not reuse the "5 live systems" line: it describes an earlier employer, not this service. | no source for this service |
| Competitors | needs Viktor's answer. Comparison pages are out of scope for this task. | no source |
| Social | LinkedIn: https://www.linkedin.com/in/viktormalyi/ | `site/content/about.json`, key `founder.linkedin` |

Count: 16 rows. 8 rows have a full source (Company Name, Type, Founder, Headquarters, Website, Core Offering, Services, Social). 2 rows have a partial source (Communication, Customers Served). 6 rows need Viktor's answer (Founded, Pricing, Contract Terms, Notable Clients, Projects Delivered, Competitors).

## 5. Pages versus the 9 page types

| # | Page type (Rob Hoffman) | Status | Address or reason |
|---|---|---|---|
| 1 | [Competitor] Alternatives | out of scope | Comparison pages are not part of this task. |
| 2 | [Competitor] vs [Competitor] | out of scope | Same reason. |
| 3 | [Competitor] Review | out of scope | Same reason. |
| 4 | Best [product] for X | out of scope | Same reason (best-of page). |
| 5 | How to export data from [Competitor] | does not apply | The site sells no product that has a data export. |
| 6 | [Software] for [role] | exists | The challenge pages name the reader: in-house teams, agencies, recruiters. For example `/challenges/ats-integration-with-ai/` (in-house), `/challenges/proving-ai-fluency-to-clients/` (agencies) and `/challenges/ai-training-for-recruiters/`. |
| 7 | [Software] with an MCP connection | exists | The site sells the connection of an ATS or CRM to the AI assistant. Pages: `/challenges/ats-integration-with-ai/` and `/challenges/recruitment-crm-and-ai/`. |
| 8 | Home page | exists | `/` (German: `/de/`) |
| 9 | Services/Product pages | exists | `/challenges/` and 11 challenge pages, for example `/challenges/ai-application-screening/` and `/challenges/hard-to-fill-roles/`. German twins are under `/de/recruiting-herausforderungen/`. |

## 6. Change list

There are 8 items. Items 1 to 5 are the proposals with text ready (group A). Item 6 is the set of fails where a standing rule says keep (group B). Items 7 and 8 need Viktor's answers (group C). Each fail fix comes before the About items.

Rules for all proposed text: plain words, no "X, not Y" form, no new adjectives, no build status. All new words come from live text or from the interview. All files are under `site/content/`. A change to copy also moves the date in `pages.json` (`lastModified`) at release.

### Group A: proposed text ready

**1. Home, hero subhead**
- Element: `home.json`, key `hero.leadHtml`.
- Now (live): "Recruiters now source candidates, write outreach, check applications and update hiring managers inside AI assistants like Claude and ChatGPT. We help your recruitment team get this work done in the AI assistant it already uses, with a custom AI building block for each task."
- Proposed: the same text, then one new sentence: "Each process shows the time it saved."
- Fixes: test 3.
- Word source: live FAQ answer on the homepage: "After launch, each process shows the time it saved, so you see the return in your own numbers."
- German twin: follows after approval (translation).

**2. Home, "how we work" step 2**
- Element: `home.json`, key `how.steps[1].html` (the live H3 is "We build it into your tools").
- Now (live): "We add AI to the processes your team already has, such as sourcing, outreach and screening. We connect your AI assistant to your ATS or CRM and the other tools you pay for, and build what is missing."
- Proposed: the same text, then one new sentence: "Your recruiters do this work in one place."
- Fixes: test 5.
- Word source: live text of the section "The AI assistant is becoming the place where your recruiters work": "sourcing, screening, outreach and updates for hiring managers can all happen in one place."
- German twin: follows after approval (translation).

**3. Home, problem section lead**
- Element: `home.json`, key `problem.leadHtml`.
- Now (live): "AI features in your ATS and big vendors' platforms are built for every team at once, and they do not connect. Most recruiters were never shown how to use AI on their own work, so each one tries it alone."
- Proposed: the same text, then one new sentence: "For a hard-to-fill role, the first shortlist takes weeks."
- Fixes: test 10 (names a cost in time). It also adds one buyer phrase for test 12, but test 12 stays FAIL until the term in item 6 is decided.
- Word source: `2026-12-04_page-interview.md`, answer 5 (Candidate sourcing), item 1: "the first shortlist takes weeks". The term "hard-to-fill role" is the approved site term.
- German twin: follows after approval (translation).

**4. About, value sentence**
- Element: `about.json`, key `founder.paragraphsHtml`: insert a new first paragraph.
- Now: the page has no value sentence. The first paragraph starts "I am a hands-on AI engineer and business owner with 18 years in tech".
- Proposed: "Practical AI Leadership is an independent AI consultancy for recruitment teams, run by Viktor Malyi. It helps in-house talent acquisition teams and recruitment agencies get their recruiting work done in the AI assistant they already use, such as Claude or ChatGPT."
- Fixes: About element 1.
- Word source: `site/public/llms.txt`, line 3 (live text), with the tail "with a custom AI building block for each task" left out.
- Note: this paragraph is in the third person. The rest of the page uses "I". Viktor decides if he accepts the mix.
- German twin: follows after approval (translation).

**5. About, key facts table**
- Element: `about.json`, a new key `keyFacts` (H2 "Key facts" and an HTML table). This also needs a small new block in the About page component, so it is a build task after approval.
- Now: the page has no key-facts block.
- Proposed: a table with the rows that have a full source in section 4: Company Name, Type, Founder, Headquarters, Website, Core Offering, Services, Social. The text of each cell is the "Draft value" in section 4. The rows Founded, Pricing, Contract Terms, Notable Clients, Customers Served, Projects Delivered, Competitors and the response time wait for item 8.
- Fixes: About element 7.
- Word source: each cell reuses live text (`llms.txt`, imprint, `about.json`). See the "Source" column in section 4.
- German twin: follows after approval (translation).

### Group B: test fails where a standing rule says keep

This is item 6. The rules come from the page rules (`2026-12-04_page-rules.md` points to the skill `consulting-pal-website-development`, file `references/page-rules.md`) and from the SEO pass (`2026-12-06_seo-pass.md`). The choice is for Viktor.

**6. Tests 1, 2, 4, 6, 7, 8, 11, 14, 15**

| Test | Standing rule | What the rule says | Choice for Viktor |
|---|---|---|---|
| 1 and 2 (headline) | Page rule 52 (home page) and the SEO pass: "Home H1 and FAQ questions stay as approved" | The H1 "Better hires and less manual work, with AI that fits how your recruitment team works." is approved. The search target of the home page ("ai in recruitment") sits in the title, not in the H1. | Keep the H1 and accept the 2 fails. Or ask for a new H1 draft. A new H1 needs a founder interview line about the problem, and `node scripts/render-og-image.mjs` must run again. |
| 4 (own term) | Page rule 4: one term in every section | "Custom AI building block" is used in 4 places on the homepage (6 in `home.json`), and also in `challenges-list.json`, the home meta description in `seo.json` and `llms.txt`. The interview says: call it a "custom solution". | Keep the term and accept the fail. Or rename it everywhere in one pass, including the German pages and the meta description. |
| 6 (proof) | Page rule 25 (one call to action: header, hero, end) and page rule 52 (order of the home page; no testimonials or logos until a recruiting client gives one) | The booking button is in the hero. The first proof is the first demo card, below. | Keep the order and accept the fail. Or let the hero demo film carry the proof next to the button (the film has its own session). Check the order in the page then. A customer result needs item 7. |
| 7 (button text) | Page rule 25: the button names the outcome as an action and never says "Book a call" | The button "Make AI work for your recruitment team" is approved. Test 7 judges the button alone, so a next-step line next to it cannot turn the test to PASS. | Keep the button. Add the next step in the line below it. Proposed line (`home.json`, key `hero.audience`): "For in-house TA teams and agencies. It starts with a short discovery call, where we pick the first task to hand to AI." Word source: live closing text, "In a short discovery call, we go through your team's current hiring work and pick the first task to hand to AI." |
| 8 (why this before why now) | Page rule 52: problem, then why the AI assistant, then the eight outcomes, then how we work | The order is approved. | Keep the order and accept the fail. Or move the "how we work" section before the why-now section. That changes the approved order and the German page. |
| 11, 14 and 15 (structure) | Page rule 52 (eight outcomes on one page; no logos or testimonials yet) | The eight outcome cards and the market cards are part of the approved page. | No change proposed. The three fails stay. |

### Group C: needs Viktor's answer

**7. Home page**
- Test 9: one line on who the service is not for, in your words. Page rule 17 bans a team-size line, so the line must name another fit.
- Test 10: one real cost of staying with the problem, in hours, money or lost clients. Item 3 uses only the interview line about the first shortlist.
- Test 6: one customer result, number from real work or case that you allow us to show. No such text is in the interview or the repo.

**8. About page**
- Key-facts rows with no source: Founded, Pricing (the concept doc bans prices; say what the row may say), Contract Terms, Notable Clients (public repo: name only with the client's consent), Customers Served (a number), Projects Delivered (a number) and Competitors.
- "What makes it different" (element 3): 5 differentiators with figures, and whether competitors may be named.
- "How it works" (element 6): response time, turnaround, and the steps after the first call.
- Team (element 5): whether to add a line on team composition and the origin of the company.

## 7. Open points

- Tests 11, 14 and 15 have no fix in this list, because the approved page structure is the reason (item 6).
- The About elements 2, 4, 6 and 8 have text on the page in plain paragraphs. A fix is a layout change: H3 headings, bullets, or a FAQ block. It needs the approved text of the live page and a build task. It is not in the list, because the list has a limit of 8 items. Viktor can ask for it as a second round.
- Test 13 is the only PASS. It is a judgement about how many adjectives carry a fact. A second reader may judge it differently.
- Page rule 51 says the About page is one portrait, Viktor's own history, then the approved LinkedIn text. Items 4 and 5 add blocks to it. Viktor must approve this change of the About structure.
- The hero film is a placeholder. Run test 6 again after the film ships.
- No index file in `docs/` lists the single concept docs. `docs/README.md` names the folder only. So no index line was added.
- The repo-hygiene test (`site/tests/repo-hygiene.test.mjs`) scans only the folder `site/`. This doc is outside it. It still uses no reference-site name, no analytics key and no customer or lead name.
- The people in the LinkedIn quote cards on the homepage are not named here.
- Release steps after approval: change the files under `site/content/`, run `just check` in `site/`, set `lastModified` in `pages.json`, then use the deploy skill. Production needs Viktor's written go.
