# Goat RWA — Frontend & API Testing Guide

This document is a **step-by-step checklist** to verify the **Goat RWA** web app: pages, wallet flows, APIs, and admin features. Use it after **local Hardhat (31337)** or **Sepolia** is configured and `npm run dev` runs successfully.

---

## 1. Prerequisites (before testing)

| Item | Requirement |
|------|-------------|
| App | `npm run dev` — usually `http://localhost:3000` |
| Database | `DATABASE_URL` set; migrations applied (`npx prisma migrate dev` or `migrate deploy`) |
| Seed | `npx prisma db seed` so marketplace has demo properties |
| Auth | `NEXTAUTH_URL` and `NEXTAUTH_SECRET` set in `.env` |
| Wallet chain | `NEXT_PUBLIC_WALLET_CHAIN_ID` matches your network (e.g. `31337` local, `11155111` Sepolia) |
| Contracts | `NEXT_PUBLIC_*` addresses match your deploy (see `lib/contracts.ts` fallbacks for fresh local deploy) |

**Admin access (NextAuth):**

- Routes under `/admin` and `/api/admin/*` require a **JWT session with `role: ADMIN`** (middleware).
- Sign in with **email/password** on `/signin` (admin user must exist in DB).
- **Wallet-only “connect” on sign-in** currently redirects to `/dashboard` without creating a server session — **use email sign-in for admin UI tests**.

**Local dev admin wallet bypass (optional):**

- If `NEXT_PUBLIC_ADMIN_WALLETS` is **empty** and `NODE_ENV=development`, `lib/admin.ts` treats **any** connected wallet as allowlisted for admin UI helpers — **not** a substitute for NextAuth `ADMIN` role on protected routes.

---

## 2. Browser & tools

- **Chrome/Edge** with **MetaMask** (or another injected wallet).
- **Hardhat local:** network RPC `http://127.0.0.1:8545`, chain id **31337**, imported account #0 funded.
- Optional: **DevTools → Network** to inspect `/api/*` calls.

---

## 3. Public & investor pages (no admin login)

| Page | URL | What to verify |
|------|-----|----------------|
| Landing | `/` | Page loads; links to sign-in / dashboard work. |
| Sign-in | `/signin` | Tabs for email vs wallet; email form renders. |
| **Minimal RWA staking demo** | `/rwa-staking` | Only if `NEXT_PUBLIC_PROPERTY_NFT_ADDRESS`, `NEXT_PUBLIC_PROPERTY_STAKING_ADDRESS`, `NEXT_PUBLIC_USDC_ADDRESS` are set (Sepolia/minimal deploy). Mint / stake / claim / fund tabs. |

### 3.1 Health check (API)

```http
GET http://localhost:3000/api/health
```

**Expected:** `200` JSON `{ "ok": true }` if Postgres is reachable.

---

## 4. Investor dashboard (wallet + UI)

Connect the **wallet** from the sidebar (**`WalletConnectButton`**) on any dashboard route. Ensure MetaMask is on the **same chain** as `NEXT_PUBLIC_WALLET_CHAIN_ID`.

| Page | URL | Feature / how to test |
|------|-----|------------------------|
| Overview | `/dashboard` | Stats, charts, holdings table — **demo/demo-data** driven; verify layout and no console errors. |
| Marketplace | `/dashboard/marketplace` | Loads property cards from **`GET /api/properties`**. Tabs: 全て / 不動産 / 太陽光. |
| **Buy flow (on-chain)** | `/dashboard/marketplace` → **購入** | Opens **`MarketplaceBuyDialog`**: reads on-chain listing; **USDT approve** + **`buyFraction`**. Requires `marketplace` listing + KYC if SBT configured. |
| Transparency | `/dashboard/transparency` | Dividend / transparency UI (demo + API-backed where wired). |
| Governance | `/dashboard/governance` | Governance UI (demo / contract reads depending on config). |

### 4.1 Marketplace API (used by UI)

```http
GET http://localhost:3000/api/properties
```

**Expected:** `200` JSON `{ "properties": [ ... ] }` with `ACTIVE` / `ON_CHAIN` properties from Prisma.

**Rate limit:** 100 requests / minute / IP (429 if exceeded).

### 4.2 Dividend history (public)

```http
GET http://localhost:3000/api/dividends/history
```

**Expected:** `200` with history payload (or empty list if no data).

### 4.3 Wallet session (optional)

The app may POST wallet address to sync session:

```http
POST http://localhost:3000/api/wallet/session
```

**Expected:** Used by `useWalletSession` hook when a wallet is connected — verify no repeated errors in console.

---

## 5. Authentication (NextAuth)

| Step | Action | Expected |
|------|--------|----------|
| 1 | Open `/signin` | Tabs: Email / Wallet. |
| 2 | **Email** sign-in with valid admin credentials | Redirect to `/admin` (or success path). |
| 3 | Invalid password | Error alert (Japanese message). |

**Auth API (NextAuth):**

- Routes under `/api/auth/*` (catch-all: `[...nextauth]`).

---

## 6. Admin area (requires `ADMIN` session)

**Without** valid NextAuth admin session, visiting `/admin` redirects to `/signin`.

| Page | URL | Feature / how to test |
|------|-----|------------------------|
| Admin home | `/admin` | Overview cards / links. |
| Properties list | `/admin/properties` | Property list / navigation. |
| New property | `/admin/properties/new` | Onboarding instructions. |
| Create wizard | `/admin/properties/create` | Wizard flow. |
| Oracle — revenue | `/admin/oracle` | Revenue drafts / oracle UI. |
| Oracle — expenses | `/admin/oracle/expenses` | Expense UI. |
| Oracle — documents | `/admin/oracle/documents` | Document upload UI. |
| Oracle — distribution | `/admin/oracle/distribution` | Distribution UI. |
| Users & roles | `/admin/users/roles` | Role management UI. |
| Governance (admin) | `/admin/governance/new` | Proposal creation UI. |
| Settings | `/admin/settings` | Protocol settings (may call API). |
| Audit logs | `/admin/logs` | Audit log viewer. |

---

## 7. Admin API routes (protected by middleware + server-side admin checks)

Base URL: `http://localhost:3000`

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/admin/revenue/drafts` | List oracle revenue drafts. |
| `POST` | `/api/admin/revenue/draft` | Create/update revenue draft. |
| `POST` | `/api/admin/revenue/[id]/finalize` | Record finalize tx metadata after on-chain submit. |
| `POST` | `/api/admin/revenue/[id]/deposit` | Record deposit tx metadata. |
| `POST` | `/api/admin/expense` | POST expense record. |
| `POST` | `/api/admin/upload-doc` | Upload document (multipart). |
| `GET` | `/api/admin/audit` | Audit entries (query params as implemented). |

**Testing without browser:** use a REST client with **session cookie** from NextAuth or **admin API key** if your deployment uses `ADMIN_API_KEY` / `Authorization: Bearer` (see `lib/api-admin.ts`).

---

## 8. Settings API (admin middleware)

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/settings` | Read settings. |
| `PATCH` | `/api/settings` | Update settings. |

---

## 9. Cron / worker (usually not “frontend”)

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/api/cron/reindex` | Trigger reindex (often protected by `CRON_SECRET` header). |

---

## 10. End-to-end scenarios (recommended order)

### Scenario A — Smoke (no wallet)

1. Open `/` → OK  
2. `GET /api/health` → `{ ok: true }`  
3. `GET /api/properties` → JSON with `properties`  
4. Open `/dashboard/marketplace` → cards load; no infinite spinner  

### Scenario B — Investor + wallet (local Hardhat)

1. Start Hardhat node + deploy contracts (see `start_guide.md`).  
2. `.env`: `NEXT_PUBLIC_WALLET_CHAIN_ID=31337`, correct `NEXT_PUBLIC_*` addresses.  
3. MetaMask: **Hardhat Local**, account with ETH.  
4. Open `/dashboard/marketplace` → **Connect wallet** → chain matches.  
5. If property is listed on-chain and SBT allows (or SBT zero in dev), **購入** → approve USDT → buy.  

### Scenario C — Admin (email session)

1. Ensure admin user exists (seed or manual DB).  
2. `/signin` → email/password → land on `/admin`.  
3. Visit `/admin/oracle`, `/admin/properties`, `/admin/logs` → pages load without redirect to `/signin`.  

### Scenario D — Minimal RWA staking (optional)

1. Deploy minimal stack (`contracts/scripts/deploy-minimal.ts` on Sepolia) and set `NEXT_PUBLIC_PROPERTY_*` + `NEXT_PUBLIC_USDC_ADDRESS`.  
2. Open `/rwa-staking` → mint → stake → fund admin → claim.  

---

## 11. Known limitations (honest expectations)

| Area | Note |
|------|------|
| `/dashboard` overview | Uses **demo** holdings data (`lib/demo-data`), not full live portfolio. |
| **Claim all** on dashboard | **Claim** button may be **UI-only** — real claims require **on-chain** `DividendVault` calls (see `README.md`). |
| Marketplace buy | Requires **on-chain listing** (`listProperty`) and **KYC** when `NEXT_PUBLIC_SBT_CONTRACT_ADDRESS` is set. |
| Sign-in “wallet” button | May **not** establish NextAuth session — admin flows need **email** sign-in. |

---

## 12. Quick reference — URLs

| Area | URL |
|------|-----|
| Landing | `/` |
| Sign in | `/signin` |
| Investor dashboard | `/dashboard`, `/dashboard/marketplace`, `/dashboard/transparency`, `/dashboard/governance` |
| Admin | `/admin`, `/admin/properties`, `/admin/oracle`, … |
| Minimal staking demo | `/rwa-staking` |
| Health | `/api/health` |
| Properties | `/api/properties` |

---

## 13. Troubleshooting

| Symptom | Check |
|---------|--------|
| Marketplace empty | Run `npx prisma db seed`; DB must have `ACTIVE`/`ON_CHAIN` properties. |
| `/admin` redirects to sign-in | Log in with **email** admin user; wallet alone is not enough for `ADMIN` JWT. |
| `429` on `/api/properties` | Wait 1 minute; rate limit Redis may apply if `REDIS_URL` set. |
| Buy fails | Chain id, contract addresses, USDT balance/approve, SBT/KYC, listing active. |

---

*Last updated to match the repo’s App Router routes and `app/api/*/route.ts` handlers. Re-run `npx prisma db seed` after schema changes if lists look empty.*
