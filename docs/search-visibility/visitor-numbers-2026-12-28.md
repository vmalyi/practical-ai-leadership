Parent: [README.md](../README.md)

---

# practical-ai-leadership.com: visitor numbers without our own tests, 2026-12-28

This note corrects the visitor numbers of the check of 22 December 2026. PostHog project 389844 ("PAL website"), data from
8 December 2026 (first day) to 28 December 2026, 07:00.

## Cause

Our release checks already carry the mark `$internal_or_test_user = true`. PostHog stores it on the person. The query of
the weekly check did not use it, so it counted our tests as visitors. The website needs no change.

## Numbers

| | All events | Our own tests (marked) | Without our tests |
|---|---|---|---|
| Page views | 182 | 166 | 16 |
| Opened booking links | 35 | 35 | 0 |
| Opened demo videos | 34 | 34 | 0 |

The 16 page views come from 3 people:

| Date | Device | Came from | Page views | Origin |
|---|---|---|---|---|
| 10 December | iPhone | LinkedIn | 8 | Probably outside; not proven |
| 11 December | Chrome on a Mac | first page view shows our own site | 2 | Probably Viktor: he talked about this page 4 minutes later |
| 21 December | Chrome on a Mac | first page view shows our own site | 6 | Not known |

So at most 2 outside visitors remain. This is too few to show a trend. Only visitors who accept analytics are counted.

The speed values of 22 December were mostly our tests. Without our tests, no page has 5 people, so there is no speed value
yet.

## Changes

- The query for PAL in the skill `meta-seo-aeo-weekly-check` now counts visitors without the marked people. It shows our
  own test views in a separate column. No data was deleted.

The Playwright suite already set the mark on each Stage and production run (`site/tests/browser/live-target.ts`).

## Proof

- Release checks on 8, 14, 19 and 20 December: no event without the mark on any of these days.
- Live check on production, 28 December, 07:42 to 07:48 (the consent, network and replay tests in Chrome, 111 of 111 passed,
  and one short test visit): 44 events arrived, 12 of them page views. All 44 have the mark.
- The new query, run after this live check, still shows 16 page views by 3 people. Our own test views went from 166 to 178.
- PostHog needed up to 5 minutes to show the new events. Wait before a read-back.
- The built-in test filter in the PostHog screens did not hide the 44 events a few minutes later. Its group "Internal / Test
  users" was last calculated on 27 December. The new query reads the mark directly, so it has no delay.

## Open

Viktor's own browsers do not have the mark, as far as the data shows. Each browser needs it once: open the website, run
`localStorage.setItem("pal-internal-traffic", "1")` in the browser console, reload the page. An iPhone has no console, so this step does not work there.
