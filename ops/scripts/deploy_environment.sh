#!/bin/sh
# The guarded deploy of the PAL site Worker. One explicit environment; there is no default.
#
#   PAL_BUILD_COMMIT=<full sha> PAL_CLOUDFLARE_PREFLIGHT=<preflight.json> \
#     sh ops/scripts/deploy_environment.sh staging
#   ... plus PAL_STAGE_PASS_MANIFEST=<manifest> PAL_STAGE_PASS_SHA256=<digest> for production.
#
# Guard order: environment, clean detached worktree at the pushed origin/main SHA, PostHog settings freshness,
# production gate text, inputs (preflight, Stage PASS manifest), token for this environment, site checks, then the
# attempt record, build and upload. Every refusal before the attempt record leaves no attempt behind.
# The static build is site/out (see build_environment.sh). Variables and the full procedure: ops/README.md.
set -eu

environment=${1:-}
case "$environment" in staging|production) ;; *) echo "usage: $0 staging|production" >&2; exit 2;; esac
root=$(CDPATH='' cd -- "$(dirname "$0")/../.." && pwd)
cd "$root"
: "${PAL_BUILD_COMMIT:?PAL_BUILD_COMMIT (the full pushed commit) is required}"
: "${PAL_CLOUDFLARE_PREFLIGHT:?PAL_CLOUDFLARE_PREFLIGHT (the Cloudflare preflight path) is required}"
deploy_dir=site/cloudflare-deploy
build_output="$root/$deploy_dir/.cloudflare/output"
clean_build_output() {
  [ ! -d "$build_output" ] || find "$build_output" -delete
}
trap clean_build_output EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
trap 'exit 129' HUP

node ops/scripts/check-release-cleanliness.mjs "$environment" "$PAL_BUILD_COMMIT"
node ops/scripts/check-posthog-settings.mjs "$environment"
node ops/scripts/validate-deploy-inputs.mjs "$environment" "$PAL_CLOUDFLARE_PREFLIGHT" \
  "${PAL_STAGE_PASS_MANIFEST:-}" "${PAL_STAGE_PASS_SHA256:-}"

releases=ops/releases
attempt_ledger="$releases/$environment-deployment-attempts.jsonl"
mkdir -p "$releases"
node ops/scripts/release-state.mjs check-new-attempt "$attempt_ledger" "$PAL_CLOUDFLARE_PREFLIGHT"

# The Cloudflare token for this environment, from its own file. Chosen before any release step.
PAL_CF_LOADER_DIR="$root/ops/cf-cli"
. "$PAL_CF_LOADER_DIR/cf_token.sh"
pal_cf_use "$environment" || exit $?
PAL_CF_ACCOUNT_ID=$CLOUDFLARE_ACCOUNT_ID
export PAL_CF_ACCOUNT_ID

# The site checks and the build never see the Cloudflare token.
env -u CLOUDFLARE_API_TOKEN just --justfile site/Justfile --working-directory site check

started=$(node -e 'process.stdout.write(new Date().toISOString())')
attempt_id="$(date -u +%Y%m%dT%H%M%SZ)-$$"
attempt_dir="$releases/deployment-attempts/$environment/$attempt_id"
mkdir -p "$attempt_dir"
site_log="$attempt_dir/site-deploy.log"
incomplete="$attempt_dir/release-attempt.json"
preflight_copy="$attempt_dir/preflight.json"
cp "$PAL_CLOUDFLARE_PREFLIGHT" "$preflight_copy"
preflight_sha=$(shasum -a 256 "$preflight_copy" | awk '{print $1}')
node ops/scripts/release-state.mjs start "$incomplete" "$environment" "$PAL_BUILD_COMMIT" "$started" "$attempt_id" "$preflight_copy" "$preflight_sha"
node ops/scripts/release-state.mjs append-attempt "$attempt_ledger" "$incomplete" "$started"
echo "release attempt record: $incomplete"

now() { node -e 'process.stdout.write(new Date().toISOString())'; }
set +e
(
  env -u CLOUDFLARE_API_TOKEN sh ops/scripts/build_environment.sh "$environment" &&
    cd "$deploy_dir" &&
    { test -x node_modules/.bin/cf || npm ci --ignore-scripts --no-audit --no-fund; } &&
    CF_SEND_TELEMETRY=false ./node_modules/.bin/cf deploy --mode "$environment"
) >"$site_log" 2>&1
site_status=$?
set -e
if node ops/scripts/release-state.mjs component "$incomplete" site "$site_log" "$site_status"; then
  node ops/scripts/release-state.mjs append-attempt "$attempt_ledger" "$incomplete" "$(now)"
else
  node ops/scripts/release-state.mjs append-attempt "$attempt_ledger" "$incomplete" "$(now)"
  echo "upload failed; the attempt stays in $attempt_ledger. Take a new preflight before the next attempt." >&2
  exit 1
fi
echo "upload succeeded; Cloudflare identity recording and verification remain pending"
