#!/bin/sh
# Thin wrapper: live command verifier for one environment. See verify_environment.mjs for the arguments and exit codes.
#   sh ops/scripts/verify_environment.sh staging|production <attempt record> [--stage-pass <manifest> <sha256>]
# Stage: export CF_ACCESS_CLIENT_ID and CF_ACCESS_CLIENT_SECRET first (from ~/.config/pal-website/stage-access.env).
set -eu
case "${1:-}" in
  staging | production) ;;
  *) echo "usage: $0 staging|production <attempt record> [--stage-pass <manifest> <sha256>]" >&2; exit 2 ;;
esac
exec node "$(dirname "$0")/verify_environment.mjs" "$@"
