#!/bin/sh
# Run the pinned cf CLI for the PAL site with one named token.
#
#   cf.sh read <cf arguments...>                    inspection and evidence reads, with the read token
#   cf.sh operator staging <cf arguments...>        guarded Stage writes; refuses any production resource name
#   cf.sh operator production <cf arguments...>     guarded production writes; refuses any Stage resource name
#
# Token files, refusals and the token-ID check are in cf_token.sh. The chosen token replaces any
# CLOUDFLARE_API_TOKEN already exported. cf telemetry is off. Uploads do not go through here: the guarded deploy
# script in ops/scripts does them.
set -eu

DIR=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
CF="$DIR/node_modules/.bin/cf"

usage() { echo "Usage: cf.sh read <cf arguments...> | cf.sh operator staging|production <cf arguments...>" >&2; exit 2; }
test "$#" -ge 2 || usage
mode=$1
shift
case "$mode" in
  read) purpose='read' ;;
  operator)
    purpose=${1:-}
    case "$purpose" in staging|production) ;; *) usage ;; esac
    shift
    test "$#" -ge 1 || usage
    ;;
  *) usage ;;
esac

PAL_CF_LOADER_DIR=$DIR
export PAL_CF_LOADER_DIR
. "$DIR/cf_token.sh"
pal_cf_use "$purpose" || exit $?

# A purpose never names the other environment's resources.
if test "$mode" = operator; then
  for argument in "$@"; do
    case "$purpose:$argument" in
      staging:*pal-site-production*|staging:*-production|staging:*-production-*)
        echo "Refusing: cf.sh operator staging holds the Stage token; '$argument' is a production resource. Use operator production." >&2
        exit 4 ;;
      production:*pal-site-staging*|production:*-staging|production:*-staging-*|production:staging.*)
        echo "Refusing: cf.sh operator production holds the production token; '$argument' is a Stage resource. Use operator staging." >&2
        exit 4 ;;
    esac
  done
fi

test -x "$CF" || (cd "$DIR" && npm ci --ignore-scripts --no-audit --no-fund >/dev/null) || {
  echo "Could not install the pinned cf CLI in $DIR" >&2
  exit 1
}

# cf loads the cloudflare.config.ts of its working directory even for plain API commands. Run it from this folder
# (no config) and make file arguments absolute first, so callers can stay in any directory.
caller=$(pwd)
absolute() {
  case "$1" in
    /*) printf '%s' "$1" ;;
    *) if test -e "$caller/$1"; then printf '%s/%s' "$caller" "$1"; else printf '%s' "$1"; fi ;;
  esac
}
count=$#
previous=
while test "$count" -gt 0; do
  argument=$1
  shift
  count=$((count - 1))
  case "$previous" in
    --dir|--persist-to|--secrets-file) argument=$(absolute "$argument") ;;
    *)
      case "$argument" in
        @*) argument="@$(absolute "${argument#@}")" ;;
      esac
      ;;
  esac
  set -- "$@" "$argument"
  previous=$argument
done

cd "$DIR"
CF_SEND_TELEMETRY=false exec "$CF" "$@"
