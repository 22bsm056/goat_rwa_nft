# Start guide — run and test Goat RWA locally

This guide walks you from zero to a **working local stack**: Hardhat node → deploy contracts → Next.js app → MetaMask on chain **31337**.  
You do **not** need real mainnet ETH. Everything runs on your machine (or use Sepolia later — see `credentials_guide.md`).

---

## Prerequisites

- **Node.js** 18+ and **npm** installed  
- **MetaMask** browser extension  
- Two terminal windows (or tabs): one keeps the blockchain running, the other runs commands and the app

Project root (adjust if your path differs):

`C:\Users\Dell\Desktop\Goat_rwa\Goat-RWA-NFT`

---

## Step 1 — Install dependencies (once)

Open **PowerShell** in the project root:

```powershell
cd C:\Users\Dell\Desktop\Goat_rwa\Goat-RWA-NFT
npm ci
```

Install contract tooling:

```powershell
cd contracts
npm ci
cd ..
```

---

## Step 2 — Start the local blockchain (keep this running)

Open **Terminal A** (leave it open):

```powershell
cd C:\Users\Dell\Desktop\Goat_rwa\Goat-RWA-NFT\contracts
npx hardhat node
```

You should see:

`Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/`

Hardhat prints **test accounts** (Account #0, #1, …). These keys are **public** — only use them on **local** networks, never on mainnet.

---

## Step 3 — Deploy contracts (new terminal)

Open **Terminal B** (do not stop Terminal A):

```powershell
cd C:\Users\Dell\Desktop\Goat_rwa\Goat-RWA-NFT\contracts
npx hardhat run scripts/deploy.ts --network localhost
```

**Important:** use `--network localhost` so Hardhat talks to the node you started in Step 2 (same chain id **31337**).

Copy the printed lines at the end, for example:

- `NEXT_PUBLIC_USDT_ADDRESS=...`
- `NEXT_PUBLIC_GOAT_RWA_NFT_ADDRESS=...`
- etc.

---

## Step 4 — Update root `.env`

The app’s **default addresses for chain 31337** (`lib/contracts.ts`) match **`scripts/deploy.ts`** on a **fresh** `npx hardhat node` (same deployment order). You still need **`DATABASE_URL`**, **`NEXTAUTH_*`**, etc.

Optionally paste the deploy script’s printed `NEXT_PUBLIC_*` lines into **`.env`** if your local addresses differ (re-deploy, extra contracts, etc.).

Also set:

- `NEXT_PUBLIC_LOCAL_RPC=http://127.0.0.1:8545`
- `NEXT_PUBLIC_ADMIN_WALLETS=0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266`  
  (Account #0 — the default deployer on local Hardhat; use **lowercase** if your code checks allowlist that way)

Save the file. Restart the Next dev server after changing env vars (Step 7).

---
 
## Step 5 — Database (Prisma)

From **project root** (Terminal B or a new shell):

```powershell
cd C:\Users\Dell\Desktop\Goat_rwa\Goat-RWA-NFT
npx prisma migrate dev
npx prisma db seed
```

- `migrate dev` creates/updates SQLite (`dev.db` per `DATABASE_URL` in `.env`).
- `db seed` seeds demo properties for the marketplace UI.

---

## Step 6 — MetaMask: add network

1. Open MetaMask → **Settings** → **Networks** → **Add network** → **Add network manually**.
2. Fill in:

| Field | Value |
|--------|--------|
| **Network name** | `Hardhat Local` (any name you like) |
| **RPC URL** | `http://127.0.0.1:8545` |
| **Chain ID** | `31337` |
| **Currency symbol** | `ETH` |

3. Save.

**If MetaMask says “Could not fetch chain ID”:**  
- The RPC URL must include **`http://`** (not `127.0.0.1:8545` alone).  
- `npx hardhat node` must still be running in Terminal A.

---

## Step 7 — Import a test account (optional but useful)

Hardhat’s Account #0 is the deployer MetaMask can use to sign txs:

- **Address** (do **not** paste this into “private key” — MetaMask will say *invalid private key*):  
  `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`  
- **Private key** (local only — **never use on mainnet**): **66 characters** (`0x` + 64 hex digits). Paste **only** this line:  
  `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`

You cannot change an existing MetaMask account’s key; **Add account → Import account** (or **Add wallet → Private key**) adds a **new** account that matches Hardhat’s Account #0.

Switch MetaMask to **Hardhat Local** (31337). You should see a large test ETH balance.

---

## Step 8 — Start the Next.js app

From **project root**:

```powershell
cd C:\Users\Dell\Desktop\Goat_rwa\Goat-RWA-NFT
npm run dev
```

Open the URL shown (usually `http://localhost:3000`).

---

## Step 9 — What to test (success checklist)

| Check | What to do |
|--------|------------|
| **App loads** | Open `/` and `/dashboard/marketplace` |
| **Wallet** | Click **ウォレット接続** / connect; approve MetaMask on **chain 31337** |
| **Marketplace data** | `/dashboard/marketplace` should list seeded properties from the API |
| **On-chain buy** | Requires **marketplace listing** for that property id. If you see “not listed”, an admin must deploy flow: mint NFTs to the marketplace contract + `listProperty` (see contracts README or scripts — optional for first UI smoke test) |

---

## Step 10 — Production build (optional)

```powershell
cd C:\Users\Dell\Desktop\Goat_rwa\Goat-RWA-NFT
npm run build
npm run start
```

---

## Troubleshooting

| Problem | Fix |
|--------|-----|
| `Could not fetch chain ID` in MetaMask | Use `http://127.0.0.1:8545`; keep `npx hardhat node` running |
| Deploy fails with “connection refused” | Start Terminal A first; use `--network localhost` |
| Wrong contract addresses in UI | Re-run deploy, copy `NEXT_PUBLIC_*` into `.env`, restart `npm run dev` |
| `npm install` peer conflicts | Use `npm install --legacy-peer-deps` |
| Admin pages redirect home | Set `NEXT_PUBLIC_ADMIN_WALLETS` to your connected wallet (lowercase), or use dev mode behavior from `lib/admin.ts` |

---

## Quick command reference

```text
Terminal A:  cd contracts && npx hardhat node
Terminal B:  cd contracts && npx hardhat run scripts/deploy.ts --network localhost
             cd .. && npx prisma migrate dev && npx prisma db seed && npm run dev
```

---

For **Sepolia / testnet** credentials and keys, see **`credentials_guide.md`**.
