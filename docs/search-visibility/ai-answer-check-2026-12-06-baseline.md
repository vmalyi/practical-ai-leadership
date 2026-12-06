# AI-answer check, baseline before release 1 (2026-12-06)

Work package: P1-WP-14 (post-launch SEO and AI discovery). Taken on the evening of 2026-12-06, before release 1 went
live. At that time practical-ai-leadership.com still served the old GitHub Pages site (4 URLs: `/en/`, `/de/` and the
two imprint pages).

## Method

- 15 questions in plain words, the way a recruiter or TA leader asks an AI assistant: 2 about the brand
  (Practical AI Leadership, Viktor Malyi), 2 for the home page, and 11 that match the 11 challenge pages.
- Each question ran on 2 engines through DataForSEO: ChatGPT (API model gpt-4.1-mini with web search, US) and the
  Google AI Overview (live advanced SERP, US/en). 30 answers.
- The runner reuses the functions of the Sengi check (`ops/search-visibility/prompt_check.py` in the Sengi project)
  with PAL's own domain and names. Brand names match as whole words.
- Raw data, the questions and the runner: `~/.config/pal-website/search-visibility/prompt-checks/`
  (`pal-2026-12-06.json`, `prompts.json`, `run.py`).
- Cost: USD 0.14 (plus USD 0.01 for a one-question smoke test).

## Result

| Measure | Count (of 30 answers) |
|---|---|
| practical-ai-leadership.com cited as a source | 0 |
| "Practical AI Leadership" named | 3 (all on the two brand questions) |
| "Viktor Malyi" named | 2 (brand question only) |
| Any answer to a challenge question names PAL or Viktor | 0 of 26 |

What the brand answers say:

- **"What is Practical AI Leadership ...?"** ChatGPT reads the name as a general idea ("the application of AI ... by
  leaders"), not as a company. The Google AI Overview does the same and cites LinkedIn posts by other people and
  thehrdirector.com.
- **"Who is Viktor Malyi ...?"** Both engines know Viktor as the founder of sengi.ai. ChatGPT cites stork.ai,
  sengi.ai/blog and vmalyi.com/about. The AI Overview cites his LinkedIn profile, his X profile (x.com/victormalyy) and
  a LinkedIn article by him. Neither answer names Practical AI Leadership as his consultancy.

Sites the AI Overview cited for the challenge questions (for the next comparison): aeciq.com, clickup.com,
100hires.com, binary.so, experthire.io, mindhuntai.com, hirezapp.com, canto.so, clearcompany.com, eightfold.ai,
gem.com, bullhorn.com, goperfect.com, loxo.co, linkedin.com, reddit.com.

## How to read this

This is day 0. The new site was not yet live or indexed, so 0 citations is the expected start. The useful signal for
later checks:

1. Whether the brand question returns PAL as a company with the site as a source.
2. Whether "Who is Viktor Malyi" links him to Practical AI Leadership as well as to sengi.ai.
3. Whether any of the 11 challenge questions cites a PAL page.

## Next checks

- After 14 days: `site:practical-ai-leadership.com` on Google, Bing (through the Yahoo SERP endpoint) and Brave.
- After 30 days: run the same 15 questions with the same runner and compare with this file.
