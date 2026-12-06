# Cloudflare commands through `cf`

Run every Cloudflare read or change through [cf.sh](cf.sh), from any folder. Never call Wrangler or the Cloudflare API
directly. Uploads go only through `ops/scripts/deploy_environment.sh`.

- `ops/cf-cli/cf.sh read <cf arguments>`: inspection and evidence, with the read token.
- `ops/cf-cli/cf.sh operator staging <cf arguments>`: Stage writes with the Stage token. Refuses any argument that names a
  production resource (`pal-site-production`, `*-production`), exit 4.
- `ops/cf-cli/cf.sh operator production <cf arguments>`: production writes with the production token. Refuses any argument
  that names a Stage resource, exit 4.
- `ops/cf-cli/cf_env.sh read|staging|production <command>`: run a Node or Python command with that purpose's token in
  `CLOUDFLARE_API_TOKEN` (and `CLOUDFLARE_ACCOUNT_ID`).

Tokens come from `~/.config/pal-website/cloudflare-<read|staging|production>.env` (`CLOUDFLARE_API_TOKEN=...`). The
folder can be changed with `PAL_CF_CONFIG_DIR`. An ambient `CLOUDFLARE_API_TOKEN` is removed first. Refusal exit codes of
the loader (`cf_token.sh`): 64 unknown purpose; 65 an identifier or token is empty; 66 token file missing; 67 wrong token
(same value as another purpose's token, or Cloudflare's token check does not return the expected token ID).

Account, zone and token IDs come from `ops/resource-identifiers.env`. Empty values refuse every call.

| Task | Command |
|---|---|
| Token check | `cf.sh read accounts tokens verify` or, for personal tokens, `cf.sh read user tokens verify` (returns `id` and `status`) |
| Workers | `cf.sh read workers list`, `cf.sh read workers get pal-site-staging` |
| Deployments | `cf.sh read workers deployments list --worker pal-site-staging` |
| DNS records | `cf.sh read dns records list --zone practical-ai-leadership.com` |
| Access applications | `cf.sh read zero-trust access applications list` |
| Find a command | `cf.sh read cli search "<task, no names or IDs>"`, then `<command> --help` |

All output is JSON. The pinned `cf` (1.0.0-beta.23, see `package.json`) installs on first use with `npm ci`.
