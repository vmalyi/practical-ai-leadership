# First Stage deploy: command sequence

Run every command from the worktree root (a detached worktree at the pushed `origin/main` SHA). The Stage Worker is served
only on its Custom Domain `staging.practical-ai-leadership.com`; `workers.dev` is off by design. So the zone must be
**active** first. There is no fallback for the custom domain while the zone is pending. Nothing below runs until the
founder has moved the nameservers.

```sh
cd <worktree root>
export PATH="$HOME/.local/bin:/opt/homebrew/bin:$PATH"
SCRATCH=ops/releases/evidence            # evidence folder (committed after the run)
```

## 1. After the nameserver change: DNS and zone state

```sh
# Records served by the assigned Cloudflare nameserver and by public resolvers; compare with the registrar baseline.
for ns in imani.ns.cloudflare.com 1.1.1.1 8.8.8.8 9.9.9.9; do
  ops/scripts/dns_probe.sh "$ns" > "/tmp/probe-$ns.tsv"
  echo "== $ns"; diff ~/.config/pal-website/dns-baseline/2026-12-06/registrar-probe.tsv "/tmp/probe-$ns.tsv"
done
```

Expected: no difference, except one extra row from Cloudflare, a `_domainconnect` TXT. Any other difference stops the
release; do not continue. Public resolvers may lag for a while after the change; repeat until they match.

```sh
# The zone must say "active" (a pending zone cannot serve the Custom Domain).
ops/cf-cli/cf.sh read zones get --zone practical-ai-leadership.com | grep '"status"'
```

## 2. Mail check (founder, by hand)

Send a test mail to viktor@practical-ai-leadership.com from another account, and one from it to another account. Both
must arrive. The snapshot guards later check that the MX and TXT records stay byte-identical, but only a real mail proves
delivery.

## 3. No login on the Stage host

Stage has no Cloudflare Access login. Viktor decided this on 2026-12-06. Stage stays out of search engines through
`X-Robots-Tag: noindex, nofollow` on every answer (written by `site/scripts/prepare_environment_headers.mjs`); its
robots.txt is the same file as on production (it allows crawling and names the sitemap): a disallow would hide the noindex header from crawlers, and a per-environment file could leak to production. `ops/scripts/stage_access.sh remove` deletes the Access application
and its policies. The service token `pal-site-stage-checks` is kept unused.

## 4. Preflight, deploy, post-deploy snapshot, identity

```sh
# Preflight, at most 120 seconds old when the deploy starts. Prints the snapshot path.
PREFLIGHT=$(ops/cf-cli/cf_env.sh read node ops/scripts/cloudflare-snapshot.mjs preflight staging "$SCRATCH")
echo "$PREFLIGHT"

PAL_BUILD_COMMIT=$(git rev-parse HEAD) PAL_CLOUDFLARE_PREFLIGHT="$PREFLIGHT" \
  sh ops/scripts/deploy_environment.sh staging
# prints "release attempt record: <path>"; set it:
ATTEMPT=$(ls -d ops/releases/deployment-attempts/staging/* | sort | tail -1)/release-attempt.json

POST=$(ops/cf-cli/cf_env.sh read node ops/scripts/cloudflare-snapshot.mjs post-deploy staging "$SCRATCH")
node ops/scripts/record_cloudflare_identity.mjs "$ATTEMPT" "$POST" \
  ops/releases/staging-cloudflare-identities.jsonl ops/releases/staging-deployment-attempts.jsonl
```

## 5. Live checks and the Stage PASS manifest

```sh
# The command verifier: all 16 pages in English and German (32 addresses), 6 redirects, 404, no "#" links, canonical and sitemap, SEO files, structured
# data, noindex, robots.txt allows crawling and names the sitemap, server: cloudflare + cf-ray. No login and no secrets are needed. It writes a
# draft under ops/releases/staging-verification/ and stops at AWAITING_MANUAL_EVIDENCE (exit 0); FAIL exits 1.
# An Access login in place of the site is BLOCKED (exit 3).
sh ops/scripts/verify_environment.sh staging "$ATTEMPT" | tee "$SCRATCH/verify-staging.json"
DRAFT=$(node -p 'JSON.parse(require("fs").readFileSync(0,"utf8")).draft' < "$SCRATCH/verify-staging.json")
```

Then do the browser and analytics checks by hand and write the manual files, take a fresh post-deploy snapshot, and finalize
(schemas in `ops/releases/EVIDENCE-SCHEMAS.md`):

```sh
POST=$(ops/cf-cli/cf_env.sh read node ops/scripts/cloudflare-snapshot.mjs post-deploy staging "$SCRATCH")
node ops/scripts/release-evidence.mjs finalize --draft "$DRAFT" --browser "$SCRATCH/browser.json" \
  --analytics "$SCRATCH/analytics.json" --first-error "$SCRATCH/first-error.json" \
  --cloudflare-snapshot "$POST" --out ops/releases/staging-evidence.json
node ops/scripts/release-evidence.mjs validate --manifest ops/releases/staging-evidence.json \
  --environment staging --commit "$(git rev-parse HEAD)"

# The Stage PASS manifest lists the validated evidence. Write PASS only after validate printed PASS.
cat > "$SCRATCH/checks.json" <<JSON
[
  {"id": "stage-release-evidence", "status": "PASS", "evidence": "ops/releases/staging-evidence.json"}
]
JSON
node ops/scripts/stage-pass-manifest.mjs create "$ATTEMPT" "$SCRATCH/checks.json" ops/releases/stage-pass-manifest.json
# prints the manifest SHA-256; production needs it as PAL_STAGE_PASS_SHA256
```

Production repeats the same with `sh ops/scripts/verify_environment.sh production "$ATTEMPT" --stage-pass <manifest> <sha256>`
and `finalize` after the founder gate texts exist.

Then commit `ops/releases/` (evidence, ledgers, attempt folder, manifest) in the worktree.
