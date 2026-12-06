#!/bin/bash
# www_redirect_rule.sh plan|apply|read: the zone redirect rule www.practical-ai-leadership.com -> apex, 301, keeping
# path and query (as on the reference site). P1-WP-10 prepares it; it acts only on proxied traffic, so it stays inert
# while the www record is a DNS-only CNAME to GitHub Pages. The cutover (P1-WP-11) makes www proxied.
#   plan   print the rule payload, no Cloudflare call
#   read   print the zone's dynamic-redirect entrypoint ruleset (read token)
#   apply  create or replace the rule set for this phase (production token); prints ids, never a token
set -euo pipefail
mode=${1:?usage: www_redirect_rule.sh plan|read|apply}
here=$(cd "$(dirname "$0")" && pwd)
zone=$(sed -n 's/^PAL_CF_ZONE_ID=//p' "$here/../resource-identifiers.env")
test -n "$zone" || { echo "refused: PAL_CF_ZONE_ID is empty" >&2; exit 65; }
payload='{"rules":[{"description":"www to apex, keep path and query (P1-WP-10)","expression":"(http.host eq \"www.practical-ai-leadership.com\")","action":"redirect","action_parameters":{"from_value":{"status_code":301,"target_url":{"expression":"concat(\"https://practical-ai-leadership.com\", http.request.uri.path)"},"preserve_query_string":true}},"enabled":true}]}'
url="https://api.cloudflare.com/client/v4/zones/$zone/rulesets/phases/http_request_dynamic_redirect/entrypoint"
token_of() { sed -n 's/^CLOUDFLARE_API_TOKEN=//p' "${PAL_CF_CONFIG_DIR:-$HOME/.config/pal-website}/cloudflare-$1.env" | tail -n 1; }
case "$mode" in
  plan) printf '%s\n' "$payload" ;;
  read) curl -sS -H "Authorization: Bearer $(token_of read)" "$url" ;;
  apply) curl -sS -X PUT -H "Authorization: Bearer $(token_of production)" -H "Content-Type: application/json" \
           --data "$payload" "$url" |
           python3 -I -c 'import json,sys;d=json.load(sys.stdin);print("success",d["success"],d.get("errors"));r=d.get("result") or {};print("ruleset",r.get("id"),[(x["id"],x["action"],x["expression"]) for x in r.get("rules",[])])' ;;
  *) echo "usage: www_redirect_rule.sh plan|read|apply" >&2; exit 2 ;;
esac
