#!/bin/bash
# dns_probe.sh NAMESERVER [DOMAIN]: print the records one nameserver serves for a fixed list of names, as sorted
# "name<TAB>type<TAB>value" lines (no TTL, no NS, no SOA), so two runs can be compared with diff.
# Used for the P1-WP-10 zone move: once against the registrar nameserver (baseline), once against the assigned
# Cloudflare nameserver while the zone is pending, and once after the nameserver change.
# The authoritative list is the registrar's record page; this probe only checks it.
set -euo pipefail
ns=${1:?usage: dns_probe.sh NAMESERVER [DOMAIN]}
domain=${2:-practical-ai-leadership.com}
names=("" www mail smtp imap pop calendar drive docs sites start webmail autodiscover autoconfig _dmarc
  google._domainkey default._domainkey selector1._domainkey selector2._domainkey s1._domainkey s2._domainkey
  k1._domainkey mx._domainkey resend._domainkey send bounce em email links click track go cal book blog staging stage
  api app ftp _github-pages-challenge-vmalyi _github-challenge-vmalyi _domainconnect _acme-challenge _mta-sts mta-sts
  _smtp._tls _bimi default._bimi "pal-wildcard-probe-$RANDOM$RANDOM")
types=(A AAAA CNAME MX TXT CAA SRV)
out=$(for n in "${names[@]}"; do
  host=${n:+$n.}$domain
  for t in "${types[@]}"; do
    dig +noall +answer +norecurse @"$ns" "$host" "$t" | awk -v want="$t" -v owner="$host." '
      $1 == owner && $4 == want { v = ""; for (i = 5; i <= NF; i++) v = v (i > 5 ? " " : "") $i; print $1 "\t" $4 "\t" v }'
  done
done)
# A wildcard answers the random label; show it under one fixed name so runs stay comparable.
printf '%s\n' "$out" | sed -E 's/^pal-wildcard-probe-[0-9]+\./*./' | sed '/^$/d' | LC_ALL=C sort -u
