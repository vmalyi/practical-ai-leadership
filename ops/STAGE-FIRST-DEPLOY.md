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
# The command verifier: all 16 pages, 8 redirects, 404, no "#" links, canonical and sitemap, SEO files, structured
# data, noindex, server: cloudflare + cf-ray. The Access headers go only to the Stage host. It writes a draft under
# ops/releases/staging-verification/ and stops at AWAITING_MANUAL_EVIDENCE (exit 0); FAIL exits 1, an Access login
# in place of the site is BLOCKED (exit 3).
set -a; . ~/.config/pal-website/stage-access.env; set +a
sh ops/scripts/verify_environment.sh staging "$ATTEMPT" | tee "$SCRATCH/verify-staging.json"
DRAFT=$(node -p 'JSON.parse(require("fs").readFileSync(0,"utf8")).draft' < "$SCRATCH/verify-staging.json")
set +a

# Unauthenticated request is sent to the Access login.
curl -sI https://staging.practical-ai-leadership.com/ > "$SCRATCH/access-unauthenticated.txt"
grep -i 'cloudflareaccess.com' "$SCRATCH/access-unauthenticated.txt"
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
  {"id": "stage-release-evidence", "status": "PASS", "evidence": "ops/releases/staging-evidence.json"},
  {"id": "stage-access-login", "status": "PASS", "evidence": "$SCRATCH/access-unauthenticated.txt"}
]
JSON
node ops/scripts/stage-pass-manifest.mjs create "$ATTEMPT" "$SCRATCH/checks.json" ops/releases/stage-pass-manifest.json
# prints the manifest SHA-256; production needs it as PAL_STAGE_PASS_SHA256
```

Production repeats the same with `sh ops/scripts/verify_environment.sh production "$ATTEMPT" --stage-pass <manifest> <sha256>`
(no Access headers) and `finalize` after the founder gate texts exist.

Then commit `ops/releases/` (evidence, ledgers, attempt folder, manifest) in the worktree.
