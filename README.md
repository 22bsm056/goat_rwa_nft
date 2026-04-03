# Goat RWA Platform

Full-stack **Real World Asset (RWA)** demo: fractional property exposure as **ERC-1155** tokens, **USDT** settlement, **KYC via soulbound tokens (SBT)**, **epoch-based dividends**, and lightweight **on-chain governance**. The web app uses **Next.js** (App Router), **PostgreSQL** + **Prisma**, and optional **Redis** for workers and API rate limits.

**Run locally** on **Hardhat** (chain `31337`) or integrate with **Sepolia** using the deploy scripts and env vars.

| Doc | Purpose |
|-----|---------|
| [`start_guide.md`](start_guide.md) | Step-by-step: Hardhat node → deploy → DB → `npm run dev` |
| [`docs/SEPOLIA_DEPLOY_AND_TEST_GUIDE.md`](docs/SEPOLIA_DEPLOY_AND_TEST_GUIDE.md) | Sepolia deploy, env, and on-chain test checklist |
| [`docs/SEPOLIA_MINIMAL_RWA_STAKING.md`](docs/SEPOLIA_MINIMAL_RWA_STAKING.md) | **Minimal** ERC-721 sale + staking + **USDC** rewards demo on Sepolia (`/rwa-staking`) |
| [`docs/SEPOLIA_RUN.md`](docs/SEPOLIA_RUN.md) | Shorter Sepolia / MetaMask notes |
| [`docs/GITHUB_PR_CHECKLIST.md`](docs/GITHUB_PR_CHECKLIST.md) | PR hygiene (no secrets, what reviewers can run) |
| [`SECURITY.md`](SECURITY.md) | Security expectations and reporting |

---

## Features

### Investors

- **Marketplace** (`/dashboard/marketplace`): catalog from `GET /api/properties`; buy flow reads **`GoatMarketplace.listings(propertyId)`**, then **USDT `approve`** + **`buyFraction`** (fractions are **minted** to the buyer, not pulled from inventory).
- **KYC**: when `NEXT_PUBLIC_SBT_CONTRACT_ADDRESS` is set, the UI checks **`GoatSBT.isVerified`**; the NFT contract enforces verification on mint/transfer.
- **Governance** (`/dashboard/governance`): proposals and votes; GOAT token uses **ERC20Votes** checkpoints for snapshot-style weight; NFT leg uses current fraction totals (see contracts).
- **Transparency** (`/dashboard/transparency`): dividend history and related data from the DB / indexer.

### Admins

- **Properties**, **Oracle** (revenue drafts, expenses, documents), **Settings**, **Logs**, **Roles** under `/admin/*`.
- **NextAuth** session with role gating; admin APIs verify server-side (`lib/api-admin.ts`).
- **Revenue workflow**: `POST /api/admin/revenue/draft` → optional on-chain `DividendVault.submitRevenueData` → `POST /api/admin/revenue/[id]/finalize` and `.../deposit` to record tx hashes and epoch metadata.

---

## Smart contracts (`contracts/`)

Solidity **0.8.28**, **Hardhat**, **OpenZeppelin**. Deploy order and addresses are printed by [`contracts/scripts/deploy.ts`](contracts/scripts/deploy.ts).

| Contract | Role |
|----------|------|
| **MockUSDT** | Test USDT (6 decimals); used locally and optionally on Sepolia (`FORCE_MOCK_USDT`). |
| **GoatToken** | ERC-20 + **ERC20Votes** (governance weight + delegation). |
| **GoatSBT** | Non-transferable ERC-721; **`isVerified`**, **`mintSBT`**, **`revokeSBT`**. |
| **GoatRWANFT** | ERC-1155 supply; **`registerProperty`**, **`mintFromMarketplace`**, **`mintPropertyNFT`**; **balance/totalSupply checkpoints** for dividend snapshots; **SBT**-gated transfers when configured. |
| **GoatMarketplace** | **`listProperty`** (requires property **Active**); **`buyFraction`** → USDT to treasury + **mint** on NFT. |
| **DividendVault** | **Per-property epochs**: oracle **`submitRevenueData`**, **`depositDividend`**, holders **`claimDividend` / `claimAllDividends`** using snapshot blocks + **`balanceOfAt` / `totalSupplyAt`**. |
| **GoatGovernance** | Proposals, votes, optional payload execution. |
| **PropertyNFT / PropertyStaking** | Additional demo contracts + tests (legacy / lab). |

Post-deploy, the marketplace receives **`MINTER_ROLE`** on the NFT contract.

---

## Web app & API

- **Framework**: Next.js (see `package.json` for version), React, Tailwind, shadcn-style UI under `components/`.
- **Auth**: NextAuth (credentials + **JWT** sessions); **`middleware.ts`** protects `/admin` and admin API routes.
- **Data**: **PostgreSQL** via Prisma (`prisma/schema.prisma`, migrations under `prisma/migrations/`).
- **Chain config**: `lib/contracts.ts` — ABIs in `lib/abis/`, addresses from **`NEXT_PUBLIC_*`** with localhost fallbacks matching a **fresh** `local:deploy` run (override with env after each redeploy).
- **Optional workers**: `workers/` — indexer (`indexerTask.ts`), reconciliation, BullMQ + **`REDIS_URL`**.
- **Rate limits**: `lib/rate-limit-redis.ts` — applied to selected API routes when Redis is configured.

---

## Quick start (local)

**Prerequisites**: Node.js **20+**, **PostgreSQL**, npm.

1. **Copy env template** (never commit real `.env`):

   ```powershell
   copy .env.example .env
   ```

   Set at least **`DATABASE_URL`**, **`NEXTAUTH_URL`**, **`NEXTAUTH_SECRET`**, **`NEXT_PUBLIC_WALLET_CHAIN_ID=31337`**, and contract addresses from deploy (or rely on `lib/contracts.ts` defaults after a fresh local deploy).

2. **Blockchain** — terminal A:

   ```powershell
   npm run local:node
   ```

3. **Deploy contracts** — terminal B:

   ```powershell
   npm run local:deploy
   ```

   Paste printed `NEXT_PUBLIC_*` into `.env` if your node state does not match repo defaults.

4. **Database & app**:

   ```powershell
   npx prisma migrate deploy
   npx prisma db seed
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). Import Hardhat account **#0** into MetaMask for local RPC `http://127.0.0.1:8545`, chain **31337**.

More detail: **`start_guide.md`**.

---

## NPM scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Next.js dev server (Turbopack) |
| `npm run build` | Prisma generate + production build |
| `npm run contracts:test` | Hardhat tests (`contracts/`) |
| `npm run contracts:compile` | Compile Solidity |
| `npm run local:node` | Start Hardhat JSON-RPC on `:8545` |
| `npm run local:deploy` | Deploy to `localhost` network |
| `npm run deploy:sepolia` | Deploy to Sepolia (needs `contracts/.env` key + RPC) |
| `npm run verify:sepolia` | Etherscan verify (env addresses required) |
| `npm run worker:indexer` | Run chain indexer (needs `INDEXER_*` + DB) |

---

## Environment variables

See **`.env.example`** in the repo root (all values empty; safe for Git). See **`contracts/.env.example`** for Sepolia deploy keys.

**Never commit**: `.env`, private keys, database passwords, `NEXTAUTH_SECRET`, `PINATA_JWT`, or `ADMIN_API_KEY`. See `.gitignore` and [`docs/GITHUB_PR_CHECKLIST.md`](docs/GITHUB_PR_CHECKLIST.md).

Typical **root** variables include: `DATABASE_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `NEXT_PUBLIC_*` contract addresses, `NEXT_PUBLIC_WALLET_CHAIN_ID`, optional `REDIS_URL`, `PINATA_JWT`, `ADMIN_API_KEY`, indexer `INDEXER_*`, and `CHAIN_ID`.

---

## Testing & CI

```powershell
npm run contracts:test
npm run build
npm run lint
```

GitHub Actions workflow: **`.github/workflows/ci.yml`** (adjust secrets for your org).

---

## Docker

`Dockerfile` and `docker-compose.yml` are provided for containerized runs; you still inject secrets at runtime (not baked into images).

---

## Project layout (short)

```
app/                 # Routes (UI + app/api/*)
components/          # React UI
contracts/           # Hardhat: Solidity, tests, deploy/verify scripts
docs/                # Runbooks, Sepolia guides, PR checklist
lib/                 # Auth, Prisma, contracts, IPFS, rate limit, wallet
prisma/              # schema.prisma, migrations, seed
workers/             # Indexer, reconcile, queue (optional)
middleware.ts        # Admin route protection
```

---

## Limitations & roadmap (honest scope)

- **Dividend claims** in the investor UI are not fully wired; claims are tested via contracts / explorer / scripts.
- **UUPS proxies**, **timelock**, and a standalone shared **AccessControl** root are **not** implemented (see architecture docs if you extend).
- Wallet UX uses **injected `window.ethereum`** + **ethers v6**; migrating to **Wagmi v2** + ConnectKit would be a separate effort.
- Production requires **audited contracts**, rotated secrets, and real **KYC** / ops processes beyond this demo.

---

## License / contributions

Private or team policy per your org. For external contributions, use pull requests and keep **`.env.example`** free of real secrets.
