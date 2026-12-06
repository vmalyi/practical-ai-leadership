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

## 3. Access for the Stage host

```sh
ops/scripts/stage_access.sh read     # refuses "Zero Trust not set up" until the founder billing step is done
ops/scripts/stage_access.sh plan     # what apply would create, no writes
ops/scripts/stage_access.sh apply    # Stage token; secrets go only to ~/.config/pal-website/stage-access.env
```

If the service token exists but the file is missing, the script stops: the secret is shown once, so rotate the token
in the dashboard (delete `pal-site-stage-checks`) and run `apply` again. Verify (the Access application protects the host
once the Custom Domain exists in step 4, so run this check after the deploy):

```sh
set -a; . ~/.config/pal-website/stage-access.env; set +a
curl -sI https://staging.practical-ai-leadership.com/ | grep -iE '^HTTP|^location'          # 302 to ...cloudflareaccess.com
curl -sI -H "CF-Access-Client-Id: $CF_ACCESS_CLIENT_ID" -H "CF-Access-Client-Secret: $CF_ACCESS_CLIENT_SECRET" \
  https://staging.practical-ai-leadership.com/ | grep -iE '^HTTP|^server|^cf-ray'            # 200
```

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

Now run the Access verification from step 3.

## 5. Live checks and the Stage PASS manifest

```sh
# Redirect test against Stage (the Access headers are sent only to the Stage host).
set -a; . ~/.config/pal-website/stage-access.env; set +a
( cd site && PAL_SITE_URL=https://staging.practical-ai-leadership.com \
    npx playwright test --project=chrome tests/browser/redirects.spec.ts ) | tee "$SCRATCH/redirect-test.txt"

# Response headers: server: cloudflare and a cf-ray.
curl -sI -H "CF-Access-Client-Id: $CF_ACCESS_CLIENT_ID" -H "CF-Access-Client-Secret: $CF_ACCESS_CLIENT_SECRET" \
  https://staging.practical-ai-leadership.com/ > "$SCRATCH/response-headers.txt"
grep -i '^server: cloudflare' "$SCRATCH/response-headers.txt" && grep -i '^cf-ray' "$SCRATCH/response-headers.txt"
set +a

# Unauthenticated request is sent to the Access login.
curl -sI https://staging.practical-ai-leadership.com/ > "$SCRATCH/access-unauthenticated.txt"
grep -i 'cloudflareaccess.com' "$SCRATCH/access-unauthenticated.txt"

cat > "$SCRATCH/checks.json" <<JSON
[
  {"id": "stage-redirects", "status": "PASS", "evidence": "$SCRATCH/redirect-test.txt"},
  {"id": "stage-cloudflare-headers", "status": "PASS", "evidence": "$SCRATCH/response-headers.txt"},
  {"id": "stage-access-login", "status": "PASS", "evidence": "$SCRATCH/access-unauthenticated.txt"}
]
JSON
# Write PASS only after reading each evidence file. P1-WP-11 decides the full check list.

node ops/scripts/stage-pass-manifest.mjs create "$ATTEMPT" "$SCRATCH/checks.json" ops/releases/stage-pass-manifest.json
# prints the manifest SHA-256; production needs it as PAL_STAGE_PASS_SHA256
```

Then commit `ops/releases/` (evidence, ledgers, attempt folder, manifest) in the worktree.
