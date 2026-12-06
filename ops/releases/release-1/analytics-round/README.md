# Release 1: open items for the 8 December analytics-on round

- `iphone-cookie-fix.patch`: untested fix for the iPhone cookie race. `stopAnalytics()` sets
  `disable_persistence: true` before `reset(true)`, so a PostHog cookie is not written again after Reject. Apply it
  with `git apply`, run the consent specs on Stage for all 3 projects, then release it.
- Stage `booking_link_opened` failure (consent.spec "event bodies carry only the allowed properties: /"): no PostHog
  `/e/` request after Accept and a booking click; cause unknown. Must pass in that round (decision A in `record.md`).
- Production PostHog project, analytics specs on production, finalized evidence manifest (`release-evidence.mjs finalize`).
