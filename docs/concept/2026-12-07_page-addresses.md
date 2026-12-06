# Page addresses for release 1

Final public addresses of the 16 pages of practical-ai-leadership.com and the 301 targets of the 4 old addresses.
Set in P1-WP-01 on 2026-12-06. Every later package (build, redirects, canonical URLs, sitemap, structured data,
ask-your-AI prompts, analytics, tests) uses this list.

## Decision

Viktor, 2026-12-06, asked which address list to use: "Use the best SEO practices." The list below applies these
practices. It starts from the first of the three lists he was shown ("Match page names") and takes the slugs of the
keyword research where no later decision changed the page's term.

**Approval:** approved on 2026-12-06 by the PAL session coordinator under Viktor's delegation ("Use the best SEO
practices."), as proposed: all 16 addresses, the 8 prompt changes and the 4 redirects.

| Practice | Source | How the list follows it |
|---|---|---|
| Readable words that describe the page, hyphens between words, lower case | Google Search Central, "URL structure" | Each address uses the words searchers use for the page: the slug that the keyword research proposed (`projects/ai-consultancy/ai-consultancy-gtm/docs/website/research/seo-keywords.md`, singularity monorepo commit 97e430df7, 2 Dec), unless a later decision changed the page's term (SEO pass and page rules, 6 Dec); else the breadcrumb words |
| The address path mirrors the site hierarchy | Google Search Central, "Breadcrumb" structured data | Every challenge page sits under `/challenges/`, as in "Home › Recruitment challenges › page" |
| One canonical address per page, one format | Google Search Central, "Canonicalization" | Every address ends with `/` (as on sengi.ai, `trailingSlash: true`); the form without `/` redirects to it |
| The address uses the page's own term, not a term another site of ours targets | SEO pass 2026-12-06, ownership map | The two "Hard-to-fill roles" pages do not use "candidate sourcing", the term sengi.ai ranks for |
| Stable addresses; a changed address gets a 301 | Google Search Central, "Site moves" | Set before launch; old site addresses get a 301 |

## The 16 pages

| # | Page | Designed file (`docs/concept/design/`) | Breadcrumb | Address |
|---|---|---|---|---|
| 1 | Home | `index.html` | (none) | `/` |
| 2 | Recruitment challenges (list) | `challenges.html` | Home › Recruitment challenges | `/challenges/` |
| 3 | About | `about.html` | Home › About | `/about/` |
| 4 | Imprint | `imprint.html` | Home › Imprint | `/imprint/` |
| 5 | Privacy | `privacy.html` | Home › Privacy | `/privacy/` |
| 6 | Inbound application screening (in-house and agencies) | `01-application-screening.html` | … › Inbound application screening | `/challenges/ai-application-screening/` |
| 7 | Candidate AI fluency assessment (in-house) | `02-candidate-ai-fluency-in-house.html` | … › Candidate AI fluency assessment | `/challenges/candidate-ai-fluency-assessment/` |
| 8 | Proving AI fluency to clients (agencies) | `02-candidate-ai-fluency-assessment.html` | … › Proving AI fluency to clients | `/challenges/proving-ai-fluency-to-clients/` |
| 9 | ATS integration with AI (in-house) | `03-ats-and-ai-in-house.html` | … › ATS integration with AI | `/challenges/ats-integration-with-ai/` |
| 10 | Recruitment CRM and AI (agencies) | `03-ats-and-ai.html` | … › Recruitment CRM and AI | `/challenges/recruitment-crm-and-ai/` |
| 11 | Candidate outreach (in-house and agencies) | `04-candidate-outreach.html` | … › Candidate outreach | `/challenges/candidate-outreach/` |
| 12 | Hard-to-fill roles (in-house) | `05-candidate-sourcing-in-house.html` | … › Hard-to-fill roles | `/challenges/hard-to-fill-roles/` |
| 13 | Hard-to-fill roles (agencies) | `05-candidate-sourcing.html` | … › Hard-to-fill roles | `/challenges/hard-to-fill-roles-for-agencies/` |
| 14 | How your team works with AI (in-house and agencies) | `06-team-ai-workflows.html` | … › How your team works with AI | `/challenges/team-ai-workflows/` |
| 15 | Winning new clients for recruitment agencies | `07-winning-clients-for-agencies.html` | … › Winning new clients for recruitment agencies | `/challenges/win-clients-recruitment-agency/` |
| 16 | AI upskilling for your recruiters (in-house and agencies) | `08-ai-upskilling-for-recruiters.html` | … › AI upskilling for your recruiters | `/challenges/ai-training-for-recruiters/` |

Notes on single rows:

- Row 6: the keyword research proposed `ai-application-screening` ("neutral between resume and CV").
- Row 7: the keyword research proposed `candidate-ai-skills-assessment`, but page rule 14 (6 Dec) fixes the term
  "AI fluency", so the address uses the breadcrumb words.
- Rows 8, 9, 10, 12, 13: these twin pages came after the keyword research. Their addresses use the SEO pass terms
  (6 Dec): the agency question "prove candidates' AI fluency to clients", the primary phrase "ats integration", the
  supporting word "recruitment crm" and the primary phrase "hard-to-fill roles". No address uses "candidate sourcing",
  the term sengi.ai ranks for.
- Row 13 has the same breadcrumb as row 12, so it gets the suffix `-for-agencies`.
- Rows 11 and 14: the keyword research kept these slugs.
- Row 15: the keyword research proposed `win-clients-recruitment-agency`; the primary phrase is "how to get clients for a
  recruitment agency".
- Row 16: the keyword research proposed `ai-training-for-recruiters` ("searchers say training"); the SEO pass keeps
  "ai training for recruiters" as the page's primary phrase.
- The home page address is `https://practical-ai-leadership.com/`, without `www`. The `www` host redirects to it
  (P1-WP-10).

## Changes to the designed pages

The ask-your-AI prompts in the designed pages contain draft addresses. The build (P1-WP-06) replaces 8 of them and
a test checks that every prompt contains its own page's address from this list:

| Designed file | Draft address in its prompt | Final address |
|---|---|---|
| `01-application-screening.html` | `/challenges/application-screening` | `/challenges/ai-application-screening/` |
| `02-candidate-ai-fluency-in-house.html` | `/challenges/candidate-ai-fluency` | `/challenges/candidate-ai-fluency-assessment/` |
| `02-candidate-ai-fluency-assessment.html` | `/challenges/candidate-ai-fluency-for-agencies` | `/challenges/proving-ai-fluency-to-clients/` |
| `03-ats-and-ai-in-house.html` | `/challenges/ats-and-ai` | `/challenges/ats-integration-with-ai/` |
| `05-candidate-sourcing-in-house.html` | `/challenges/candidate-sourcing` | `/challenges/hard-to-fill-roles/` |
| `05-candidate-sourcing.html` | `/challenges/candidate-sourcing-for-agencies` | `/challenges/hard-to-fill-roles-for-agencies/` |
| `07-winning-clients-for-agencies.html` | `/challenges/winning-clients-for-agencies` | `/challenges/win-clients-recruitment-agency/` |
| `08-ai-upskilling-for-recruiters.html` | `/challenges/ai-upskilling-for-recruiters` | `/challenges/ai-training-for-recruiters/` |

The other 3 challenge prompts keep their address; the build adds the closing `/`. The home prompt names the bare domain.

## Old addresses (301)

The old site (Next.js on GitHub Pages) had exactly these 4 addresses (`src/app/sitemap.ts` of the old site).

| Old address | 301 target | Note |
|---|---|---|
| `/en/` | `/` | English home of the old site |
| `/de/` | `/` | Until the German pages exist (P1-WP-12); then it points to the German home |
| `/en/imprint/` | `/imprint/` | |
| `/de/imprint/` | `/imprint/` | Until the German imprint exists (P1-WP-12) |

`/` itself is not redirected: it answers 200 with the new home page. The forms without the closing `/` (for example
`/en`) also answer 301 to the same target.
