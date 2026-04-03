# Security policy (Goat RWA)

## Supported versions

This repository is under active development. Only the latest `main` (or your production release branch) is supported.

## Reporting a vulnerability

- Do **not** open a public issue with exploit details.
- Contact the security owner for your company and share:
  - affected component (contracts / web / worker)
  - reproduction steps
  - impact assessment (funds at risk, data exposure)
  - recommended fix (if any)

## Security principles for this system

- **No privileged keys on servers** for irreversible actions (use Safe multisig where possible).
- **Least privilege**: separate roles for admin/oracle and rotate keys regularly.
- **Defense in depth**: on-chain controls (pause/roles) + off-chain controls (RBAC, rate limits, monitoring).
- **Reproducible deployments**: pinned compiler versions, verified contracts, documented release checklist.

