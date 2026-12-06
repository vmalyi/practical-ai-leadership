#!/bin/sh
# Run one command with the Cloudflare token of one purpose.
#
#   ops/cf-cli/cf_env.sh read|staging|production <command...>
#
# For Node and Python scripts that read CLOUDFLARE_API_TOKEN from the environment. The token choice and its refusals
# are those of cf_token.sh; the command also gets CLOUDFLARE_ACCOUNT_ID and PAL_CF_TOKEN_SCOPE.
set -eu

PAL_CF_LOADER_DIR=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
. "$PAL_CF_LOADER_DIR/cf_token.sh"
test "$#" -ge 2 || { echo "Usage: cf_env.sh read|staging|production <command...>" >&2; exit 2; }
target=$1
shift
pal_cf_use "$target" || exit $?
exec "$@"
