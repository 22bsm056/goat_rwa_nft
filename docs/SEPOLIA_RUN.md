# Run on Sepolia (testnet)

## Why MetaMask shows “Unable to connect to Localhost 8545”

That network only works if **`npx hardhat node`** is running. If you are not running a local chain, **switch to Sepolia** in MetaMask (or use the in-app wallet menu: **Sepolia に切り替え**).

## 1) MetaMask

- Add / select **Sepolia** (chain id **11155111**).
- Get **Sepolia ETH** from a faucet (search “Sepolia faucet”).
- Import or use the same account you will deploy from.

## 2) Deploy contracts

In `contracts/` create `.env` (see `contracts/.env.example`):

- `SEPOLIA_RPC_URL` — Alchemy / Infura HTTPS URL  
- `DEPLOYER_PRIVATE_KEY` — key with Sepolia ETH (with or without `0x`)  
- `ETHERSCAN_API_KEY` — optional, for verify  
- `SAFE_ADDRESS` — for testing you can use your deployer address  
- `ORACLE_ADDRESS` — for testing you can use your deployer address  
- `SEPOLIA_USDT_ADDRESS` — a Sepolia USDT / test stablecoin you trust, **or** set `FORCE_MOCK_USDT=true` to deploy mock USDT on Sepolia (simpler for demos)

Deploy:

```bash
cd contracts
npm ci
npx hardhat run scripts/deploy.ts --network sepolia
```

Copy every printed `NEXT_PUBLIC_*` line into the **root** `.env`.

Optional verify:

```bash
npx hardhat run scripts/verify.ts --network sepolia
```

(Set `SAFE_ADDRESS` or `DEPLOYER_ADDRESS` for constructor args as the script expects.)

## 3) Root app `.env`

- Set all `NEXT_PUBLIC_*` contract addresses from deploy output.
- `NEXT_PUBLIC_WALLET_CHAIN_ID=11155111` so connect prompts Sepolia.
- Optional: `NEXT_PUBLIC_SEPOLIA_RPC_URL` — same RPC you use in MetaMask “add network” if needed.

## 4) List on marketplace (mint-on-buy)

Deploy already **grants `MINTER_ROLE` on `GoatRWANFT` to the marketplace** and sets `setMarketplace`. For each property id:

1. **`registerProperty(id, tokenURI)`** on `GoatRWANFT` (admin)
2. **`setPropertyStatus(id, 1)`** — `1` = **Active** (admin)
3. **`listProperty(id, pricePerFraction, totalFractions)`** on `GoatMarketplace` (admin)

Fractions are **minted to the buyer on purchase** (no inventory held by the marketplace contract).

**KYC:** `GoatRWANFT` enforces **`GoatSBT.isVerified(buyer)`** on mint when `NEXT_PUBLIC_SBT_CONTRACT_ADDRESS` is set. Mint **`mintSBT(buyer, kycUri)`** (MINTER on SBT) before the buyer calls `buyFraction`.

Set **`NEXT_PUBLIC_SBT_CONTRACT_ADDRESS`** from deploy output. Until listed (and KYC for buyers), the UI will show “not listed” / KYC messaging — that is expected.

## 5) USDT for buyers

Buyers need **USDT on Sepolia** (same token address as `NEXT_PUBLIC_USDT_ADDRESS`). If you used **MockUSDT** from deploy, **mint** USDT to your test wallet from the owner account.

## 6) Dividend epochs (`DividendVault`)

1. Oracle calls **`submitRevenueData(propertyId, netDividendUSDT)`** — opens epoch *N* using **`totalSupply` / balances at `block.number - 1`** (NFT checkpoints).  
2. Oracle or admin calls **`depositDividend(propertyId, N)`** with USDT allowance — funds that epoch.  
3. Holders call **`claimDividend(propertyId, N)`** or **`claimAllDividends([propertyIds])`**.

Off-chain: save a revenue **draft** via `POST /api/admin/revenue/draft`, then after step 1 call **`POST /api/admin/revenue/[id]/finalize`** with `submitTxHash` and `onChainEpochId`; after step 2 optionally **`POST /api/admin/revenue/[id]/deposit`** with `depositTxHash`.

Run **`npx prisma migrate deploy`** (or `db push`) so `OracleDraft` has the new on-chain columns.
