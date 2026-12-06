# PAL website run-state

Parent: [Phase 1 Overview](../project_phases/P1_phase_overview.md)

Orchestrator: tab "pal - session coordinator" (transcript cd259a06-71e8-4ff8-8537-41ece29874f0), sub-orchestrator below
"sengi.ai - session coordinator". Method: skill `sengi-ai-session-orchestrator`, applied to PAL.

## Authority (founder's words)

- 2026-12-06, this tab: "my expectation is that you act completely autonomously as the sub orchestrator below the Sengi
  AI session coordinator, and you are taking care of the website … You are directly responsible for all sub sessions.
  You can spawn them as well … Steer the sessions, create them, rename them."
- 2026-12-06, this tab: release gate "Your written go, no key" (production deploys need Viktor's written go).
- 2026-12-06, this tab: "Push now" (first push of Phase 1 work, done: 2152d71..a617b98, then ce617b1).
- PAL sessions ask Viktor directly in their own tab (his rule, relayed by the Sengi coordinator 2026-12-06).

## Roster

| Session | Work package | Worktree | HEAD | Needs Stage/prod | State (2026-12-06 16:50Z) |
|---|---|---|---|---|---|
| pal - website - plan and page addresses | P1-WP-01 | websites/practical-ai-leadership/.claude-worktrees/pal-plan-addresses | ce617b1 | no | busy |
| pal - website - skills from the Sengi skills | P1-WP-02 | .claude-worktrees/pal-skills | ce617b1 | no | busy |
| pal - website - booking pages | P1-WP-04 | (to confirm) | ce617b1 | no | waiting (prompt open) |
| pal - website - animated demos | P1-WP-05 | .claude-worktrees/pal-site-concept (shared with this tab) | 0b208ec | no | busy; videos nearly done |

## Release train

- No Stage or production lane yet. First lane: P1-WP-11 after P1-WP-06 to P1-WP-10.
- Pushes of docs and demos to main are safe (no deploy workflow since P1-WP-03).

## Next to start

- P1-WP-06 to P1-WP-10: when P1-WP-01 has written their detailed files (one session each, in parallel where the
  dependencies allow).

## Pending founder questions

- None held here; sessions ask in their own tabs.

## Log

- 2026-12-06 16:50Z: tab renamed "pal - session coordinator"; worker contract sent to the 4 PAL sessions; check cron
  every ~30 min.
