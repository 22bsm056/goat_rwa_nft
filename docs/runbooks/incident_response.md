## Incident response runbook

### 0) Stop the bleed (first 5 minutes)

- **Pause** protocol contracts if applicable:
  - `GoatMarketplace.pause()` (Safe / default admin)
  - `GoatRWANFT.pause()` (Safe / default admin)
- Disable worker jobs and API write paths:
  - stop `worker` service
  - restrict `/api/admin/*` via WAF / maintenance mode

### 1) Preserve evidence

- Snapshot logs (web + worker), DB snapshot, and chain tx hashes.
- Record affected addresses and block numbers.

### 2) Triage

- Determine scope: contracts vs API vs infrastructure.
- Identify whether funds left treasury/vault.

### 3) Recovery

- Rotate secrets: DB password, Redis password, Auth secret, RPC keys.
- Rotate privileged roles if keys suspected compromised.

### 4) Postmortem

- Document root cause, timeline, mitigations, and follow-up actions.

