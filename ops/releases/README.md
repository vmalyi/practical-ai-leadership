# Release records

Written by the release scripts in `../scripts/` and by the release procedure. Everything here is a record; the
scripts allow these paths to be uncommitted, because the deployed SHA is the pushed SHA and cannot hold its own
evidence.

- `gates-<environment>/<gate id>.txt`: Viktor's written words for one gate. Production needs
  `gates-production/written-go.txt` (not empty).
- `<environment>-deployment-attempts.jsonl`: the append-only attempt ledger (failed attempts stay).
- `deployment-attempts/<environment>/<attempt id>/`: one folder per attempt (record, event copies, preflight copy, deploy log).
- `<environment>-cloudflare-identities.jsonl`: deployment and version IDs recorded after each upload.
- The Cloudflare snapshots, the Stage PASS manifest and its checks, as the release procedure writes them.
