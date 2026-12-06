# Choose the Cloudflare API token for one purpose. Set PAL_CF_LOADER_DIR to this folder, source this file, then call
#
#   pal_cf_use read|staging|production
#
# Exit codes: 0 token supplied; 64 unknown purpose; 65 an identifier or a token is empty; 66 token file missing;
# 67 wrong token for the purpose (same value as another purpose's token, or Cloudflare does not confirm the expected
# token ID).
#
# Three tokens, one purpose each, each from its own file (no password manager, no keychain, no approval step):
#   read        $PAL_CF_CONFIG_DIR/cloudflare-read.env        read rights only
#   staging     $PAL_CF_CONFIG_DIR/cloudflare-staging.env     Stage writes and the Stage deploy
#   production  $PAL_CF_CONFIG_DIR/cloudflare-production.env  production writes and the production deploy
# Each file holds one line CLOUDFLARE_API_TOKEN=<value>. PAL_CF_CONFIG_DIR defaults to ~/.config/pal-website.
#
# Before choosing, the ambient CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID are removed. The chosen token must differ
# from the other two files' tokens, and Cloudflare's token check (`cf accounts tokens verify`) must say it is active
# and return the token ID recorded in ops/resource-identifiers.env for that purpose. An empty account ID, zone ID or
# token ID is refused. No token value is printed, logged or written.
# Limit: Cloudflare Workers rights are account-wide, so a Stage token could technically write production; these
# scripts are what keep it to Stage.

pal_cf_file_value() {
  # pal_cf_file_value NAME FILE: the last NAME= value in FILE, without quotes.
  test -r "$2" || return 0
  sed -n "s/^\(export \)\{0,1\}$1=//p" "$2" | tail -n 1 | tr -d '"'"'"'\r'
}

pal_cf_identifier() {
  # A non-secret value from ops/resource-identifiers.env (fixed place, never overridable).
  if test -z "${PAL_CF_LOADER_DIR:-}"; then
    echo "pal_cf_identifier: set PAL_CF_LOADER_DIR before sourcing cf_token.sh" >&2
    return 1
  fi
  sed -n "s/^$1=//p" "$PAL_CF_LOADER_DIR/../resource-identifiers.env" | tail -n 1 | tr -d '"'"'"'\r '
}

pal_cf_config_dir() {
  printf '%s' "${PAL_CF_CONFIG_DIR:-$HOME/.config/pal-website}"
}

pal_cf_token_file() {
  printf '%s/cloudflare-%s.env' "$(pal_cf_config_dir)" "$1"
}

pal_cf_token_id_key() {
  case "$1" in
    read) printf 'PAL_CF_READ_TOKEN_ID' ;;
    staging) printf 'PAL_CF_STAGING_TOKEN_ID' ;;
    production) printf 'PAL_CF_PRODUCTION_TOKEN_ID' ;;
  esac
}

_pal_cf_id_matches() {
  # _pal_cf_id_matches ANSWER EXPECTED_ID: the JSON answer is active and has EXPECTED_ID.
  printf '%s' "$1" | PAL_EXPECTED_ID=$2 node -e '
    let s = ""; process.stdin.on("data", (c) => (s += c)).on("end", () => {
      try { const a = JSON.parse(s); process.exit(a.id === process.env.PAL_EXPECTED_ID && a.status === "active" ? 0 : 1); }
      catch { process.exit(1); }
    });' >/dev/null 2>&1
}

pal_cf_verify_id() {
  # pal_cf_verify_id TOKEN EXPECTED_ID PURPOSE: Cloudflare must say active and return EXPECTED_ID.
  _pal_cf_bin=$PAL_CF_LOADER_DIR/node_modules/.bin/cf
  test -x "$_pal_cf_bin" || (cd "$PAL_CF_LOADER_DIR" && npm ci --ignore-scripts --no-audit --no-fund >/dev/null) || {
    echo "Refusing $3: the pinned cf CLI is missing, so the token ID cannot be checked" >&2
    return 67
  }
  # Account-owned tokens verify at the account endpoint, personal (user) tokens at the user endpoint (the PAL tokens
  # are user tokens). Either answer must be active and carry the expected ID.
  _pal_cf_answer=$(cd "$PAL_CF_LOADER_DIR" && CLOUDFLARE_API_TOKEN=$1 CLOUDFLARE_ACCOUNT_ID=$PAL_CF_ACCOUNT_ID_CHECKED \
    CF_SEND_TELEMETRY=false "$_pal_cf_bin" accounts tokens verify 2>/dev/null) || _pal_cf_answer=
  if ! _pal_cf_id_matches "$_pal_cf_answer" "$2"; then
    _pal_cf_answer=$(cd "$PAL_CF_LOADER_DIR" && CLOUDFLARE_API_TOKEN=$1 CF_SEND_TELEMETRY=false \
      "$_pal_cf_bin" user tokens verify 2>/dev/null) || _pal_cf_answer=
  fi
  if _pal_cf_id_matches "$_pal_cf_answer" "$2"; then
    unset _pal_cf_answer
    return 0
  fi
  unset _pal_cf_answer
  echo "Refusing $3: Cloudflare does not confirm the supplied token as the active $3 token (ID in resource-identifiers.env)" >&2
  return 67
}

pal_cf_use() {
  _pal_cf_target=${1:-}
  case "$_pal_cf_target" in
    read|staging|production) ;;
    *)
      echo "pal_cf_use: the purpose must be read, staging or production" >&2
      return 64
      ;;
  esac
  # An ambient token is never used: the file for this purpose is the only source.
  unset CLOUDFLARE_API_TOKEN CLOUDFLARE_ACCOUNT_ID PAL_CF_TOKEN_SCOPE
  for _pal_cf_key in PAL_CF_ACCOUNT_ID PAL_CF_ZONE_ID; do
    if test -z "$(pal_cf_identifier "$_pal_cf_key")"; then
      echo "Refusing: $_pal_cf_key is empty in ops/resource-identifiers.env; the zone must be on Cloudflare first" >&2
      return 65
    fi
  done
  PAL_CF_ACCOUNT_ID_CHECKED=$(pal_cf_identifier PAL_CF_ACCOUNT_ID)
  _pal_cf_id_key=$(pal_cf_token_id_key "$_pal_cf_target")
  _pal_cf_expected=$(pal_cf_identifier "$_pal_cf_id_key")
  if test -z "$_pal_cf_expected"; then
    echo "Refusing $_pal_cf_target: $_pal_cf_id_key is empty in ops/resource-identifiers.env" >&2
    return 65
  fi
  _pal_cf_file=$(pal_cf_token_file "$_pal_cf_target")
  test -r "$_pal_cf_file" || {
    echo "Refusing $_pal_cf_target: the token file $_pal_cf_file is missing" >&2
    return 66
  }
  _pal_cf_token=$(pal_cf_file_value CLOUDFLARE_API_TOKEN "$_pal_cf_file")
  test -n "$_pal_cf_token" || {
    echo "Refusing $_pal_cf_target: CLOUDFLARE_API_TOKEN is empty in $_pal_cf_file" >&2
    return 65
  }
  for _pal_cf_other in read staging production; do
    test "$_pal_cf_other" != "$_pal_cf_target" || continue
    _pal_cf_other_value=$(pal_cf_file_value CLOUDFLARE_API_TOKEN "$(pal_cf_token_file "$_pal_cf_other")")
    if test -n "$_pal_cf_other_value" && test "$_pal_cf_other_value" = "$_pal_cf_token"; then
      echo "Refusing $_pal_cf_target: the token is the same as the $_pal_cf_other token" >&2
      unset _pal_cf_token _pal_cf_other_value
      return 67
    fi
  done
  unset _pal_cf_other_value
  pal_cf_verify_id "$_pal_cf_token" "$_pal_cf_expected" "$_pal_cf_target" || {
    unset _pal_cf_token
    return 67
  }
  CLOUDFLARE_API_TOKEN=$_pal_cf_token
  CLOUDFLARE_ACCOUNT_ID=$PAL_CF_ACCOUNT_ID_CHECKED
  PAL_CF_TOKEN_SCOPE=$_pal_cf_target
  export CLOUDFLARE_API_TOKEN CLOUDFLARE_ACCOUNT_ID PAL_CF_TOKEN_SCOPE
  unset _pal_cf_token
}
