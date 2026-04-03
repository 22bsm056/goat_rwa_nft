# GitHub pull request checklist (handoff to CEO / reviewers)

## Repository hygiene

- [ ] `.env`, `.env.local`, `contracts/.env`, and any `*.pem` / secrets are **not** committed (see root `.gitignore`).
- [ ] No private keys, `DATABASE_URL` passwords, JWTs, or `NEXTAUTH_SECRET` in code or docs.
- [ ] `.env.example` and `contracts/.env.example` list **all** variables with **empty values** or comments only (no fake-looking JWTs, keys, or passwords — avoids GitHub secret-scanning false positives).

## What reviewers can run without your secrets

- [ ] `cd contracts && npm ci && npx hardhat test` — passes locally (no Sepolia needed).
- [ ] `npm ci && npx prisma generate && npm run build` — documents that DB migrations exist (`prisma/migrations/`).

## What requires your staging secrets (document only)

- Deploy to Sepolia: `docs/SEPOLIA_DEPLOY_AND_TEST_GUIDE.md`
- Production-like app: Postgres URL, optional Redis, Pinata JWT for real IPFS

## Suggested PR description (copy and fill)

**Title:** feat: Sepolia deployment path + epoch dividend vault + test runbook

**Summary**

- Smart contracts: ERC-1155 + SBT-gated marketplace mint-on-buy, epoch `DividendVault` with snapshot checkpoints on `GoatRWANFT`, GOAT + governance.
- Backend: Prisma migrations, oracle draft confirm/deposit APIs, optional Redis rate limits, indexer event kinds.
- Docs: `docs/SEPOLIA_DEPLOY_AND_TEST_GUIDE.md` for deploy + function-level testing.

**How to test**

1. `cd contracts && npx hardhat test`
2. Follow Sepolia guide for on-chain demo (deployer wallet + Postgres).

**Breaking changes**

- Redeploy required; `DividendVault` API changed (epoch-based claims vs old single pool).
- `NEXT_PUBLIC_SBT_CONTRACT_ADDRESS` required for strict production builds on configured chains.

## Optional for executive demo

- Short Loom or screenshots: marketplace buy + Etherscan claim tx.
- Link to Sepolia contracts on Etherscan after verify.
