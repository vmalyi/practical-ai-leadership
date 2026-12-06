#!/bin/sh
# Cloudflare Access for the Stage host (staging.practical-ai-leadership.com), idempotent.
#
#   ops/scripts/stage_access.sh plan     read token: what apply would create (no writes)
#   ops/scripts/stage_access.sh read     read token: what exists
#   ops/scripts/stage_access.sh apply    Stage token: service token, Access application, two policies
#
# The service token's client ID and secret go only to ~/.config/pal-website/stage-access.env (mode 600). Output has
# ids and names only. Stage only: the logic refuses any token that is not the Stage token for apply.
set -eu
mode=${1:-}
DIR=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
case "$mode" in
  plan|read) purpose='read' ;;
  apply) purpose=staging ;;
  *) echo "Usage: stage_access.sh plan|read|apply" >&2; exit 2 ;;
esac
exec "$DIR/../cf-cli/cf_env.sh" "$purpose" node "$DIR/stage_access.mjs" "$mode"
