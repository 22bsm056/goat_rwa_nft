# Sepolia — Minimal ERC-721 staking demo (USDC rewards)

This doc covers the **minimal prototype** required by the issue brief:

- **NFT sale**: `PropertyNFT` (ERC-721)
- **NFT staking**: `PropertyStaking` (ERC-721 staking)
- **USDC rewards**: paid from the staking contract’s pre-funded balance (no custom reward token)
- **Frontend**: `/rwa-staking` page for mint / stake / unstake / claim

This is separate from the larger Goat platform contracts (USDT marketplace + DividendVault).

---

## 1) Deploy to Sepolia

Create `contracts/.env` from `contracts/.env.example` and set at minimum:

```env
SEPOLIA_RPC_URL=https://...
DEPLOYER_PRIVATE_KEY=...

# Optional:
# FORCE_MOCK_USDC=true
# SEPOLIA_USDC_ADDRESS=0x...   # if you have a USDC token address you trust on Sepolia
```

Deploy:

```bash
cd contracts
npm ci
npm run compile
npm run deploy:minimal:sepolia
```

**Windows:** if `npm ci` fails with **EPERM** on a `.node` file, see `contracts/README.md` (stop Node processes, delete `node_modules`, retry). Do **not** use bare `npx hardhat` before `npm ci` — it can install **Hardhat 3** and show an ESM error; use `npm run compile` / npm scripts instead.

Copy the printed `NEXT_PUBLIC_*` lines into the **repo root** `.env`.

---

## 2) Run the web UI

In repo root:

```bash
npm ci
npx prisma migrate deploy
npm run dev
```

Open:

- `http://localhost:3000/rwa-staking`

Connect MetaMask to **Sepolia** (chain id `11155111`).

---

## 3) Demo flow checklist

### Mint

- Ensure `saleActive` is true (deploy script enables it by default).
- Mint 1+ NFTs.

### Stake

- Select your token IDs → **Stake selected** (approval happens automatically).

### Fund rewards (admin/deployer)

- On the **Admin** tab: `Approve + fundRewards`
- This requires the connected wallet to be the staking contract owner (deployer by default).

### Claim / Unstake

- Claim rewards without unstaking, or
- Unstake selected (auto-claims first).

