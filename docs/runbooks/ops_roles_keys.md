## Ops: roles and keys

### On-chain roles (recommended)

- **Safe multisig** (privileged owner)
  - Holds `DEFAULT_ADMIN_ROLE` on:
    - `GoatRWANFT`
    - `GoatMarketplace`
    - `DividendVault`
    - `GoatToken`
    - `GoatGovernance`
  - Can grant/revoke operational roles and pause/unpause.

- **Ops Admin** (routine ops; can be Safe module or a separate key)
  - `ADMIN_ROLE` on:
    - `GoatMarketplace` (listings, treasury updates via Safe if required)
    - `DividendVault` (deposit dividends)
    - `GoatRWANFT` (minting)

- **Oracle** (routine reporting, no fund movement)
  - `ORACLE_ROLE` on `DividendVault` (submit revenue signals)

### Key management rules

- Use hardware keys for Safe owners.
- Enforce transaction review policies (2-of-3 or 3-of-5 for production).
- Rotate keys on staff change or suspected compromise.

