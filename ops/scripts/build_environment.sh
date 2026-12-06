#!/bin/sh
# Build the static site for one environment into site/out (run by deploy_environment.sh, never by hand for a release).
#   build_environment.sh staging|production
# Skeleton: unset stray NEXT_PUBLIC_* variables, set the per-environment values, build, add the environment headers,
# and refuse an empty build. PostHog values per environment come from site/analytics/posthog-projects.json (P1-WP-07)
# and are checked by site/analytics/check-env.mjs before the build; a missing file or a failed check stops the build.
set -eu

environment=${1:-}
case "$environment" in
  staging) origin="https://staging.practical-ai-leadership.com" ;;
  production) origin="https://practical-ai-leadership.com" ;;
  *) echo "usage: build_environment.sh staging|production" >&2; exit 2 ;;
esac
root=$(CDPATH='' cd -- "$(dirname "$0")/../.." && pwd)
cd "$root"
# The static build the Worker serves; site/cloudflare-deploy/wrangler.config.ts points at the same folder.
site_out=site/out

# A value left in the caller's shell must not reach the build.
for name in $(env | sed -n 's/^\(NEXT_PUBLIC_[A-Za-z0-9_]*\)=.*/\1/p'); do
  unset "$name"
done

projects=site/analytics/posthog-projects.json
check_env=site/analytics/check-env.mjs
test -f "$projects" || { echo "missing $projects: the analytics values cannot be set" >&2; exit 1; }
test -f "$check_env" || { echo "missing $check_env: the analytics values cannot be checked" >&2; exit 1; }
posthog_value() {
  node -e 'const d = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
    const p = d.projects.find((x) => x.deployment === process.argv[2]) || {};
    const v = process.argv[3] === "token" ? p.token : d[process.argv[3]];
    process.stdout.write(v == null ? "" : String(v));' "$projects" "$environment" "$1"
}
NEXT_PUBLIC_PAL_DEPLOYMENT="$environment"
NEXT_PUBLIC_PAL_SITE_ORIGIN="$origin"
export NEXT_PUBLIC_PAL_DEPLOYMENT NEXT_PUBLIC_PAL_SITE_ORIGIN
# TEMPORARY (until 2026-12-08): an entry with a non-empty "analytics_off" field, no project id and no token builds with
# no PostHog variable (analytics off on purpose, no banner). check-env.mjs enforces the same rule; any other missing
# token still stops the build.
analytics_off=$(node -e 'const d = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
  const p = d.projects.find((x) => x.deployment === process.argv[2]) || {};
  process.stdout.write(typeof p.analytics_off === "string" && p.analytics_off.trim() !== "" && p.token == null && p.project_id == null ? "yes" : "no");' "$projects" "$environment")
if [ "$analytics_off" != "yes" ]; then
  NEXT_PUBLIC_PAL_POSTHOG_TOKEN=$(posthog_value token)
  NEXT_PUBLIC_PAL_POSTHOG_HOST=$(posthog_value host)
  NEXT_PUBLIC_PAL_POSTHOG_UI_HOST=$(posthog_value ui_host)
  export NEXT_PUBLIC_PAL_POSTHOG_TOKEN NEXT_PUBLIC_PAL_POSTHOG_HOST NEXT_PUBLIC_PAL_POSTHOG_UI_HOST
fi
(cd site && node analytics/check-env.mjs "$environment")

just --justfile site/Justfile --working-directory site build

# The headers step belongs to the site (noindex header on Stage). A missing script stops the release.
headers=site/scripts/prepare_environment_headers.mjs
test -f "$headers" || { echo "missing $headers: the environment headers step cannot run" >&2; exit 1; }
(cd site && node scripts/prepare_environment_headers.mjs "$environment")

test -f "$site_out/index.html" || { echo "$site_out/index.html is missing: the build is empty" >&2; exit 1; }
echo "build for $environment: pass"
