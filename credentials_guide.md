# Credentials Guide (Goat RWA)

This guide helps you fill **all required credentials** for this repo’s **`.env`** files and related setup.

## 0) What networks you can use (important)

You said you don’t have real ETH. In this project you have two practical options:

1. **Local Hardhat (recommended if you have 0 ETH)**  
   - No ETH needed.
   - Transactions run on `hardhat` locally (`http://127.0.0.1:8545`).
2. **Sepolia Testnet (requires Sepolia ETH, but you can get it from a faucet)**  
   - You will need an RPC URL and a deployer private key to deploy.
   - You can get test ETH from Sepolia faucets.

Pick one and follow the relevant section.

---

## 1) Project `.env` (frontend + backend)

Open: ```.env``` in the repo root.

The repo also has: ```.env.example``` (defaults template) and contract template: `contracts/.env.example`.

### 1.1 Required fields (for this codebase to run)

These are the key values used by the frontend + API routes:

- `DATABASE_URL="file:./dev.db"`  
  - This repo uses **SQLite** by default, so no cloud DB credentials are needed.

- Admin allowlist (for `/admin/*` pages)
  - `NEXT_PUBLIC_ADMIN_WALLETS=0x...`
  - If you leave this blank, the app uses a development bypass behavior.
  - For production, you should always set it.

- Contract addresses (used by the frontend to call contracts)
  - `NEXT_PUBLIC_USDT_ADDRESS`
  - `NEXT_PUBLIC_GOAT_RWA_NFT_ADDRESS`
  - `NEXT_PUBLIC_GOAT_TOKEN_ADDRESS`
  - `NEXT_PUBLIC_MARKETPLACE_ADDRESS`
  - `NEXT_PUBLIC_DIVIDEND_VAULT_ADDRESS`
  - `NEXT_PUBLIC_GOAT_GOVERNANCE_ADDRESS`
  - `NEXT_PUBLIC_TREASURY_ADDRESS`

In your current `.env`, these are already populated with **Hardhat local defaults** (so you can start testing immediately).

### 1.2 Optional fields (safe to leave blank)

- `ADMIN_API_KEY`  
  - Optional helper for admin API auth. The current admin guard uses wallet allowlist.

- `PINATA_JWT`  
  - Optional. If missing, IPFS uploads use a **dev placeholder CID** to keep UX working.

- `CRON_SECRET`  
  - Optional (used by `POST /api/cron/reindex` stub route).

- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`  
  - Not required right now because wallet connection is implemented using `window.ethereum` (injected wallets like MetaMask).

- `NEXT_PUBLIC_LOCAL_RPC`  
  - Default is `http://127.0.0.1:8545` for local Hardhat. You can keep it as-is.

---

## 2) Credentials for local testing (Hardhat) — no ETH needed

### 2.1 Start local chain

In `contracts/`:

```bash
npx hardhat node
```

Leave it running.

### 2.2 Deploy contracts to local Hardhat

In `contracts/`:

```bash
npx hardhat run scripts/deploy.ts --network hardhat
```

This prints addresses like:

- `NEXT_PUBLIC_USDT_ADDRESS`
- `NEXT_PUBLIC_GOAT_RWA_NFT_ADDRESS`
- `NEXT_PUBLIC_GOAT_TOKEN_ADDRESS`
- `NEXT_PUBLIC_MARKETPLACE_ADDRESS`
- `NEXT_PUBLIC_DIVIDEND_VAULT_ADDRESS`
- `NEXT_PUBLIC_GOAT_GOVERNANCE_ADDRESS`
- `NEXT_PUBLIC_TREASURY_ADDRESS`

Copy those values into your root `.env` (or rerun until they match defaults).

### 2.3 Seed database (Prisma)

From the repo root:

```bash
npx prisma migrate dev
npx prisma db seed
```

---

## 3) Credentials for Sepolia testnet (if you want public chain)

If you truly want to use Sepolia, you need credentials for:

1. **RPC**
2. **Deployer private key**
3. **Etherscan API key (optional, only for verification)**

These are in: `contracts/.env.example`

### 3.1 Get Sepolia RPC URL

Create an account in:

- Alchemy or Infura

Then set:

- `SEPOLIA_RPC_URL=https://.../v2/YOUR_API_KEY`

Example format:

```env
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
```

### 3.2 Get deployer private key

Hardhat deployer needs:

- `DEPLOYER_PRIVATE_KEY=your_deployer_private_key_here`

Funding the deployer:
- Go to [Sepolia Faucet](https://sepoliafaucet.com/)
- Send Sepolia ETH to your deployer wallet address.

### 3.3 Optional: Etherscan API key

Only needed if you run `npx hardhat run ...` and `verify`.

- `ETHERSCAN_API_KEY=your_etherscan_api_key_here`

---

## 4) Getting admin wallet allowlist values

You need `NEXT_PUBLIC_ADMIN_WALLETS`.

### 4.1 Local Hardhat admin

When you deploy locally, the script uses the first Hardhat signer as admin/deployer.

Commonly, your deploy output contains the deployer address. Put it into:

```env
NEXT_PUBLIC_ADMIN_WALLETS=0xf39f... (example)
```

If you redeploy, update it to the new deployer address.

### 4.2 Sepolia admin

Use the wallet address that you deployed with (deployer/admin).

---

## 5) IPFS / Pinata credentials (optional)

If you want “real” IPFS CIDs instead of placeholder hashes:

1. Create a Pinata account
2. Generate an API token / JWT
3. Set:

```env
PINATA_JWT=your_pinata_jwt_here
```

If you don’t set it, the app still works in dev mode with deterministic placeholders.

---

## 6) Quick checklist (copy/paste)

### Local Hardhat (0 ETH)
- Keep `.env` contract addresses as-is, OR redeploy and paste printed addresses
- Run:
  - `npx hardhat node`
  - `npx hardhat run scripts/deploy.ts --network hardhat`
  - `npx prisma migrate dev`
  - `npx prisma db seed`

### Sepolia
- Set `contracts/.env` values:
  - `SEPOLIA_RPC_URL`
  - `DEPLOYER_PRIVATE_KEY`
  - `ETHERSCAN_API_KEY` (optional)
- Get Sepolia test ETH for deployer via faucet
- Update root `.env` with real deployed contract addresses

