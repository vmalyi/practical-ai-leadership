#!/bin/bash
# dns_import_baseline.sh BASELINE_TSV: create the baseline records in the PAL Cloudflare zone, all DNS only (not
# proxied), before the nameserver move (P1-WP-10 Step 10.1). BASELINE_TSV is the registrar probe output
# (name<TAB>type<TAB>value, from dns_probe.sh), kept outside the public repo under ~/.config/pal-website/dns-baseline/.
# Needs PAL_CF_ZONE_ID and the production token file (these are production records). Prints no token.
# Idempotent: a record with the same name, type and content is skipped. Refuses an empty baseline.
set -euo pipefail
baseline=${1:?usage: dns_import_baseline.sh BASELINE_TSV}
zone=${PAL_CF_ZONE_ID:?set PAL_CF_ZONE_ID}
token_file=${PAL_CF_CONFIG_DIR:-$HOME/.config/pal-website}/cloudflare-production.env
test -s "$baseline" || { echo "refused: baseline $baseline is empty or missing" >&2; exit 65; }
token=$(sed -n 's/^CLOUDFLARE_API_TOKEN=//p' "$token_file" | tail -n 1 | tr -d '"\r')
test -n "$token" || { echo "refused: no token in $token_file" >&2; exit 65; }
export PAL_TOKEN=$token PAL_ZONE=$zone
python3 -I - "$baseline" <<'PY'
import json, os, sys, urllib.request
api = f"https://api.cloudflare.com/client/v4/zones/{os.environ['PAL_ZONE']}/dns_records"
hdr = {"Authorization": "Bearer " + os.environ["PAL_TOKEN"], "Content-Type": "application/json"}
def call(url, data=None, method="GET"):
    req = urllib.request.Request(url, data=json.dumps(data).encode() if data else None, headers=hdr, method=method)
    with urllib.request.urlopen(req) as r:
        return json.load(r)
rows = [l.rstrip("\n").split("\t") for l in open(sys.argv[1]) if l.strip()]
if not rows:
    sys.exit("refused: no records in baseline")
existing = call(api + "?per_page=500")["result"]
have = {(r["name"], r["type"], r["content"] if r["type"] != "MX" else f'{r["priority"]} {r["content"]}') for r in existing}
for name, rtype, value in rows:
    name = name.rstrip(".")
    if rtype not in ("A", "AAAA", "CNAME", "MX", "TXT", "CAA"):
        sys.exit(f"refused: unexpected type {rtype} for {name}")
    body = {"type": rtype, "name": name, "ttl": 1, "proxied": False}
    if rtype == "MX":
        prio, host = value.split(" ", 1)
        body.update(priority=int(prio), content=host.rstrip("."))
        key = (name, rtype, f"{prio} {host.rstrip('.')}")
    elif rtype == "CNAME":
        body["content"] = value.rstrip(".")
        key = (name, rtype, body["content"])
    elif rtype == "TXT":
        body["content"] = value.strip('"')
        key = (name, rtype, value)
    else:
        body["content"] = value
        key = (name, rtype, value)
    if rtype not in ("A", "AAAA", "CNAME"):
        body.pop("proxied")
    if key in have or (rtype == "TXT" and (name, rtype, value.strip('"')) in have):
        print("skip (exists):", name, rtype); continue
    res = call(api, body, "POST")
    print("created:" if res.get("success") else "FAILED:", name, rtype, json.dumps(res.get("errors")) if not res.get("success") else "")
PY
