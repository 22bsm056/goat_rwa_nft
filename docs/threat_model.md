## Threat model (staging → production)

This document is a starting point for a formal security review. Update it as you add features (KYC gating, fiat rails, custody, secondary markets).

### Assets to protect

- **User funds**: ERC-20 stablecoins and any treasury balances.
- **Fraction ownership**: ERC-1155 balances representing RWA fractions.
- **Dividend vault balances**: USDT held by `DividendVault`.
- **Admin/oracle authority**: roles (`DEFAULT_ADMIN_ROLE`, `ADMIN_ROLE`, `ORACLE_ROLE`, token minter) and Safe ownership.
- **Off-chain integrity**: property catalog, documents, oracle drafts, audit logs, indexer state.
- **Secrets**: deployer keys, Safe owners’ keys, NextAuth secret, database credentials, Redis credentials, RPC keys.

### Trust boundaries

- **Wallet ↔ Web**: untrusted client; every request and tx must be validated.
- **Web/API ↔ DB**: trusted network boundary; enforce auth and least privilege for DB credentials.
- **Worker ↔ Chain**: read-only by default; never store private keys here unless explicitly required (hybrid ops).
- **Safe ↔ Chain**: privileged authority; treat Safe owners as the strongest trust boundary.

### Primary attacker models

- **External attacker**: attempts to drain funds, bypass admin, exploit smart contract or API bugs, or poison indexer data.
- **Compromised admin laptop**: attempts to sign malicious Safe transactions or leak credentials.
- **Compromised backend/worker**: attempts to modify DB records, forge sessions, or feed incorrect data to users.
- **Malicious insider**: tries to misuse admin/oracle privileges.

### Top risks and required mitigations

1. **Role compromise (admin/oracle)**\n+   - Safe multisig owns `DEFAULT_ADMIN_ROLE`.\n+   - Split duties: oracle can submit signals; Safe/admin controls deposits/listings.\n+   - Rotate keys; enable Safe spending policies; mandatory transaction review.\n+\n+2. **Marketplace accounting errors / sold-out logic**\n+   - Unit tests + invariant tests.\n+   - Monitoring: indexer compares on-chain sold vs DB.\n+\n+3. **Dividend accounting / claim correctness**\n+   - Unit tests + invariant tests; deposit/claim events indexed.\n+\n+4. **Off-chain admin API abuse**\n+   - Server-side auth + RBAC.\n+   - Rate limiting; request validation; audit log required for state-changing routes.\n+\n+5. **Document spoofing**\n+   - Store hash/cid; display immutable CID; keep provenance and audit logs.\n+\n+6. **Indexer drift / chain reorgs**\n+   - Idempotent storage keyed by `(chainId, txHash, logIndex)`.\n+   - Confirmations policy for production; reorg handling strategy.\n+\n+7. **Supply-chain dependency risk**\n+   - Lockfile control; CI builds; vulnerability scanning.\n+
### Security testing checklist (pre-audit)

- Contracts: `hardhat test` + coverage + basic invariants (sold never exceeds total, vault never underflows, etc.)\n+- Web/API: auth bypass tests, RBAC tests, input validation tests\n+- Infra: secret scanning, least-privilege DB credentials, backups\n+
