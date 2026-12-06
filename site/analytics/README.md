# Analytics and consent

Browser analytics for practical-ai-leadership.com. PostHog (EU cloud) stays off until the visitor presses Accept.
The choice stays in the visitor's browser; no server stores it.

## Files

| File                                                                                                 | Purpose                                                                                                                                                      |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `posthog-projects.json`                                                                              | Public project data per deployment (project id, public project token, hosts). The only file in `site/` that may hold a token. Production has no project yet. |
| `browser-event-schemas.json` (+ `.schema.json`)                                                      | The closed list of events and the properties each may carry. The sanitizer reads it.                                                                         |
| `acquisition-value-registry.json` (+ `.schema.json`)                                                 | Allowed link tags (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`), the 16 page addresses with their route keys, and the referrer-host list.      |
| `../lib/analytics-config.ts`                                                                         | Reads the build variables and checks the page host and the analytics host.                                                                                   |
| `../lib/analytics.ts`                                                                                | The PostHog start (all init flags), the `before_send` sanitizer, the internal-traffic marker.                                                                |
| `../lib/analytics-events.ts`                                                                         | Event names, the window events, typed capture helpers, the video and booking listeners.                                                                      |
| `../lib/analytics-consent-state.ts`                                                                  | Stores the choice in `localStorage`.                                                                                                                         |
| `../lib/analytics-registry.ts`                                                                       | Route keys, link-tag and referrer rules.                                                                                                                     |
| `../components/analytics-consent*.tsx`, `analytics-consent-copy.ts`, `analytics-settings-button.tsx` | Banner, loader and the footer "Analytics settings" button.                                                                                                   |

Build variables (public, read at build time): `NEXT_PUBLIC_PAL_POSTHOG_TOKEN`, `NEXT_PUBLIC_PAL_POSTHOG_HOST`,
`NEXT_PUBLIC_PAL_POSTHOG_UI_HOST` (must be `https://eu.posthog.com`), `NEXT_PUBLIC_PAL_DEPLOYMENT`
(`staging`, `production` or `local`). The analytics host may be `https://eu.i.posthog.com` or an `https` host under
`practical-ai-leadership.com` (a managed proxy). A loopback host is allowed only for `local`.

## Consent flow

1. First visit: the banner shows. No PostHog code is loaded and no request goes out.
2. Reject: the choice `rejected` is stored. PostHog is never loaded.
3. Accept: PostHog loads, starts and the choice `accepted` is stored. If PostHog cannot start, the banner shows an
   error and nothing is stored.
4. Later visits: a stored, unexpired choice is used. `accepted` starts PostHog without a banner.
5. The footer "Analytics settings" button (a `<button>`) opens the banner again. When analytics runs, the banner offers
   only "Reject analytics"; that stops PostHog and stores `withdrawn`.

Storage: key `pal-analytics-consent`, JSON `{choice, decided_at, expires_at, policy_version}`, lifetime 180 days. A
changed `policy_version` asks again.

## Events (closed list)

| Event                                                                              | Properties                                                             |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `booking_link_opened`                                                              | `placement`                                                            |
| `landing_cta_clicked`                                                              | `destination`, `placement`                                             |
| `ask_ai_prompt_opened`                                                             | `assistant` (`chatgpt`, `claude`, `perplexity`, `gemini`), `placement` |
| `demo_video_opened`                                                                | `film` (slug, `^[a-z0-9-]{1,64}$`)                                     |
| `analytics_settings_opened`                                                        | none                                                                   |
| `$pageview`, `$pageleave`, `$web_vitals`, `$autocapture`, `$$heatmap`, `$snapshot` | SDK events, filtered by the sanitizer                                  |
| `$set`                                                                             | only `{ $internal_or_test_user: true }`                                |

Every event carries `deployment`. Page events carry `route_key` (one of the 16 pages). Only `$pageview` carries
`$raw_user_agent`.

The page build raises two DOM signals. A home demo video tile dispatches `pal:video-play` on `window` when a visitor opens it (autoplaying hero films send nothing) with
`detail: { film }` (`VIDEO_PLAY_EVENT`). Booking links carry `data-booking` and `data-placement`. The consent loader
listens for both, so booking components must not capture the event again.

## Internal test traffic

After Accept, if `localStorage["pal-internal-traffic"] === "1"`, the site calls
`posthog.setPersonProperties({ $internal_or_test_user: true })` once per browser (remembered in
`pal-internal-traffic-sent`). No URL parameter switches this on.

## Tests

From the worktree or `site/` parent: `node --test site/tests/*.test.mjs` (Node 22.18 or newer strips the types; no
build step). The test for the pinned `posthog-js` 1.439.0 skips when `site/node_modules` is absent. Browser proof:
`site/tests/browser/consent.spec.ts` (Playwright, needs the built site with analytics on).
