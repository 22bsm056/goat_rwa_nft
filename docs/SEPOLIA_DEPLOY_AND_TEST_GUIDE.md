# Sepolia: deploy, run the app, and test (CEO / PR handoff)

This guide gets **contracts on Sepolia**, **Next.js + Postgres** running locally, and lists **exact functions** to call (UI, APIs, or block explorer) so you can demo the stack before opening a GitHub pull request.

---

## 1. Prerequisites

| Item | Why |
|------|-----|
| **Node.js 20+** | App + Hardhat |
| **Sepolia ETH** | Pay gas (~0.05–0.2 ETH on testnet is plenty for many deploys) |
| **RPC URL** | Alchemy, Infura, or `https://ethereum-sepolia-rpc.publicnode.com` (rate-limited) |
| **PostgreSQL** | App APIs + Prisma (`DATABASE_URL`) — Supabase/Railway/local all work |
| **(Optional) Redis** | API rate limits + BullMQ workers; app runs without it (limits skipped) |

**Wallets for testing (recommended)**

- **Deployer** — deploys contracts; keep private key only in `contracts/.env` (never commit).
- **Treasury** — defaults to deployer; or set `TREASURY_ADDRESS` to another address.
- **Investor** — MetaMask account with Sepolia ETH + later USDT for buys.
- **Oracle** — optional `ORACLE_ADDRESS`; else deployer keeps `ORACLE_ROLE` on vault.

---

## 2. Deploy contracts to Sepolia

### 2.1 Configure `contracts/.env`

Copy `contracts/.env.example` → `contracts/.env` and set:

```env
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY
DEPLOYER_PRIVATE_KEY=0x...   # or without 0x — both usually work
ETHERSCAN_API_KEY=...        # optional but recommended for verify
```

**USDT on Sepolia (pick one)**

- **A)** Use a known Sepolia USDT/test stable address if you trust it:  
  `SEPOLIA_USDT_ADDRESS=0x...`
- **B)** **Simplest for demos:** deploy **MockUSDT** on Sepolia:  
  `FORCE_MOCK_USDT=true`  
  You (deployer) receive a large mint; you can `mint(to, amount)` to testers (6 decimals).

**Optional**

```env
TREASURY_ADDRESS=0x...   # where marketplace USDT goes (default: deployer)
SAFE_ADDRESS=0x...       # if set, admin roles move to Safe (you need Safe to sign later)
ORACLE_ADDRESS=0x...     # gets ORACLE_ROLE on DividendVault
```

### 2.2 Install and deploy

```bash
cd contracts
npm ci
npx hardhat compile
npx hardhat run scripts/deploy.ts --network sepolia
```

Copy **every** printed `NEXT_PUBLIC_*` line into the **project root** `.env` (or `.env.local`).

### 2.3 Verify on Etherscan (optional)

Set in `contracts/.env` the same addresses the deploy printed, plus:

```env
NEXT_PUBLIC_GOAT_RWA_NFT_ADDRESS=0x...
NEXT_PUBLIC_SBT_CONTRACT_ADDRESS=0x...
NEXT_PUBLIC_GOAT_TOKEN_ADDRESS=0x...
NEXT_PUBLIC_MARKETPLACE_ADDRESS=0x...
NEXT_PUBLIC_DIVIDEND_VAULT_ADDRESS=0x...
NEXT_PUBLIC_GOAT_GOVERNANCE_ADDRESS=0x...
NEXT_PUBLIC_USDT_ADDRESS=0x...
NEXT_PUBLIC_TREASURY_ADDRESS=0x...
DEPLOYER_ADDRESS=0xYourDeployer   # or SAFE_ADDRESS for constructor args
```

Then:

```bash
cd contracts
npx hardhat run scripts/verify.ts --network sepolia
```

---

## 3. Run the full app (Next.js + database)

### 3.1 Root `.env` or `.env.local`

Minimum for **UI + Sepolia**:

- All `NEXT_PUBLIC_*` contract addresses from deploy
- `NEXT_PUBLIC_WALLET_CHAIN_ID=11155111`
- `NEXTAUTH_URL=http://localhost:3000`
- `NEXTAUTH_SECRET=` (generate a random string)
- `DATABASE_URL=` (Postgres)

Apply schema:

```bash
cd ..   # repo root Goat-RWA-NFT
npm ci
npx prisma migrate deploy
# or: npx prisma db push
npm run dev
```

Open **http://localhost:3000**. Connect MetaMask to **Sepolia**.

### 3.2 Admin access

- Sign in via your app’s auth (e.g. bootstrap admin if enabled), **or**
- Use `ADMIN_API_KEY` and send `Authorization: Bearer ...` to admin APIs.

### 3.3 Optional: indexer (chain → Postgres events)

Set in root `.env`:

```env
CHAIN_ID=11155111
INDEXER_RPC_URL=https://...same or Alchemy...
INDEXER_MARKETPLACE_ADDRESS=<NEXT_PUBLIC_MARKETPLACE_ADDRESS>
INDEXER_DIVIDEND_VAULT_ADDRESS=<NEXT_PUBLIC_DIVIDEND_VAULT_ADDRESS>
INDEXER_RWA_NFT_ADDRESS=<NEXT_PUBLIC_GOAT_RWA_NFT_ADDRESS>
INDEXER_START_BLOCK=<block where you deployed>
REDIS_URL=redis://127.0.0.1:6379
```

Run worker (separate terminal):

```bash
npm run worker:indexer
# or the queue worker if you use BullMQ schedule
```

---

## 4. On-chain test flows (function checklist)

Use **MetaMask → Etherscan “Write contract”**, **Hardhat console**, or small scripts. Property IDs are **uint256** (e.g. `1`).

### 4.1 KYC (SBT) — required for mint-on-buy when SBT is set

| Step | Contract | Function | Who |
|------|----------|----------|-----|
| Mint KYC to investor | `GoatSBT` | `mintSBT(investor, "ipfs://...")` | `MINTER_ROLE` (deployer/Safe) |

Check: `GoatSBT.isVerified(investor)` → true.

### 4.2 List a property for primary sale

| Step | Contract | Function | Notes |
|------|----------|----------|--------|
| Register metadata | `GoatRWANFT` | `registerProperty(propertyId, "ipfs://...")` | `ADMIN_ROLE` |
| Set active | `GoatRWANFT` | `setPropertyStatus(propertyId, 1)` | `1` = Active |
| List sale | `GoatMarketplace` | `listProperty(propertyId, pricePerFraction6dec, totalFractions)` | USDT has **6** decimals |

**Marketplace** already has `MINTER_ROLE` on the NFT from deploy.

### 4.3 Investor buy

| Step | Contract | Function |
|------|----------|----------|
| Fund USDT | `MockUSDT` or USDT | `mint` (if mock) or faucet |
| Approve | USDT | `approve(marketplace, amount)` |
| Buy | `GoatMarketplace` | `buyFraction(propertyId, amount)` |

Verify: `GoatRWANFT.balanceOf(investor, propertyId)` increases.

### 4.4 Dividend epoch (oracle path)

**Important:** mine at least **one block** after supply changes before opening an epoch (snapshot uses `block.number - 1`).

| Step | Contract | Function |
|------|----------|----------|
| Open epoch | `DividendVault` | `submitRevenueData(propertyId, netUsdt6dec)` — `ORACLE_ROLE` |
| Note epoch id | `DividendVault` | `currentEpochId(propertyId)` → e.g. `1` |
| Fund epoch | `DividendVault` | `depositDividend(propertyId, epochId)` — approve vault first, oracle or `DEFAULT_ADMIN_ROLE` |
| Claim | `DividendVault` | `claimDividend(propertyId, epochId)` or `claimAllDividends([propertyId])` |

**App:** after saving a revenue draft, call **`POST /api/admin/revenue/[id]/finalize`** with `submitTxHash` + `onChainEpochId`; after deposit, **`POST /api/admin/revenue/[id]/deposit`** with `depositTxHash`.

**UI gap:** there is **no** investor “Claim” button yet — test claims via explorer/script.

### 4.5 Governance (GOAT + NFT weight)

| Step | Contract | Function |
|------|----------|----------|
| Mint GOAT | `GoatToken` | `mint(voter, amount)` — `MINTER_ROLE` |
| Create proposal | `GoatGovernance` | `createProposal(description, votingDeadlineUnix, target, payload)` |
| Vote | `GoatGovernance` | `castVote(proposalId, support)` |
| Execute | `GoatGovernance` | `executeProposal(proposalId)` — after deadline, if passed |

---

## 5. What you can test in the **web UI** today

| Area | Route / action |
|------|----------------|
| Marketplace | `/dashboard/marketplace` — listing read from chain; buy modal (approve + buy) |
| Wallet | Connect + switch to Sepolia |
| Admin | `/admin/oracle`, properties, documents, settings, logs (needs admin session) |
| APIs | `GET /api/properties`, admin routes with auth |

**Not wired in UI yet:** dividend **claim** transactions (use Etherscan/console).

---

## 6. Quick verification commands (repo root)

```bash
cd contracts && npx hardhat test          # 46 contract tests (local Hardhat)
cd .. && npm run build                    # Next.js + Prisma client
```

---

## 7. Troubleshooting

| Symptom | Fix |
|---------|-----|
| `ProviderError: insufficient funds` | Top up Sepolia ETH on deployer |
| Buy reverts `KYC` | `mintSBT` for buyer on `GoatSBT` |
| `not active` on list | `setPropertyStatus(id, 1)` |
| `no supply snap` on `submitRevenueData` | Mint first; wait **≥1 block**; then submit |
| `CLIENT_FETCH_ERROR` / auth | `NEXTAUTH_URL` + `NEXTAUTH_SECRET`; same origin |
| Strict env errors on Sepolia | Set **all** `NEXT_PUBLIC_*` from deploy (including **SBT**) |

---

## 8. Before GitHub (no secrets in PR)

- Commit **no** `.env`, `.env.local`, or `contracts/.env`.
- Commit **yes**: `.env.example`, `contracts/.env.example`, this doc, migration SQL.
- Rotate any key that ever appeared in a committed file or screenshot.

See also: `docs/GITHUB_PR_CHECKLIST.md`.
