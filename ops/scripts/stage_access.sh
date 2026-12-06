#!/bin/sh
# Cloudflare Access for the Stage host (staging.practical-ai-leadership.com), idempotent.
#
#   ops/scripts/stage_access.sh plan     read token: what apply would create (no writes)
#   ops/scripts/stage_access.sh read     read token: what exists
#   ops/scripts/stage_access.sh apply    Stage token: service token, Access application, two policies
#   ops/scripts/stage_access.sh remove-plan  read token: what remove would delete (no writes)
#   ops/scripts/stage_access.sh remove   Stage token: delete the Access application and its policies (service token stays)
#
# The service token's client ID and secret go only to ~/.config/pal-website/stage-access.env (mode 600). Output has
# ids and names only. Stage only: the logic refuses any token that is not the Stage token for apply.
set -eu
mode=${1:-}
DIR=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
case "$mode" in
  plan|read|remove-plan) purpose='read' ;;
  apply|remove) purpose=staging ;;
  *) echo "Usage: stage_access.sh plan|read|apply|remove-plan|remove" >&2; exit 2 ;;
esac
exec "$DIR/../cf-cli/cf_env.sh" "$purpose" node "$DIR/stage_access.mjs" "$mode"
