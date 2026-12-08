# Production dashboard, PostHog project 389844 "PAL website" (2026-12-08)

Built with the PostHog MCP by the PAL session coordinator from the spec of tab "pal - website - analytics production".
Dashboard "PAL website - production", id 1192512, https://eu.posthog.com/project/389844/dashboard/1192512

| Group | Insight id | Short id | Name |
|---|---|---|---|
| Traffic sources | 8087045 | jC959jo0 | 1 Traffic: unique visitors by referring domain |
| Traffic sources | 8087046 | 4toYORLq | 1 Traffic: unique visitors by utm_source |
| Interest per challenge | 8087047 | NjdSJDAD | 2 Interest: views and unique visitors per challenge page |
| Interest per challenge | 8087048 | ibUeX1PC | 2 Interest: median time on page (seconds) per page |
| Path before a booking | 8087051 | InaqkE4y | 3 Booking: paths ending at a booking click (Paths insight) |
| Path before a booking | 8087049 | 6cwnctWa | 3 Booking: clicks by page and placement |
| Ask your AI | 8087050 | rCdY1KF7 | 4 Ask your AI: clicks by assistant |

Rules in every tile: deployment = production, internal traffic dropped (`$internal_or_test_user` is not true), last 30 days
through the dashboard date filter (`{filters}`, default -30d).

Notes:
- The 11 challenge route_key values (with `de_` variants for German): application_screening,
  candidate_ai_fluency_assessment, proving_ai_fluency_to_clients, ats_integration_with_ai, recruitment_crm_and_ai,
  candidate_outreach, hard_to_fill_roles, hard_to_fill_roles_for_agencies, team_ai_workflows,
  win_clients_recruitment_agency, ai_training_for_recruiters (read from Stage `$pageview`).
- `booking_link_opened` has no route_key, so booking clicks group by `$pathname` and `placement`.
- The Paths tile with only the test-account filter still showed the internal proof visit: the filter is cohort 373889
  "not in", and the cohort had not yet counted the new person. The tile also filters the person property directly.
- Every tile ran once without error. All were empty on 2026-12-08: production had only internal traffic.
- `utm_source` is not in the project's property list yet (no tagged visit so far).
