# Contracts (Hardhat)

This folder uses **Hardhat 2.28.6** (pinned). All npm scripts call the **local** CLI via  
`node ./node_modules/hardhat/internal/cli/bootstrap.js` so you never accidentally run **Hardhat 3** (which shows *“Hardhat only supports ESM projects”*).

Do **not** run bare `npx hardhat` when `node_modules` is missing — `npx` can download **Hardhat 3** from the internet.

## Install

From this directory:

```powershell
npm ci
```

### Windows: EPERM when deleting / reinstalling `node_modules`

If `npm ci` fails with **EPERM** / **unlink** on a `.node` file (e.g. `edr.win32-x64-msvc.node`):

1. Run the automated cleaner (stops `node.exe`, then uses `robocopy` to wipe `node_modules`, then `npm ci`):

   ```powershell
   npm run clean-install
   ```

2. If that still fails: close **Cursor/VS Code** and any terminal running Hardhat, pause **Defender** real-time scan for this folder, or add an exclusion for `Goat-RWA-NFT\contracts`.

## Commands (always use **local** Hardhat)

After `npm ci` succeeds:

| Task | Command |
|------|---------|
| Compile | `npm run compile` |
| Test | `npm test` |
| Deploy minimal (Sepolia) | `npm run deploy:minimal:sepolia` |

Avoid: `npx hardhat ...` when `node_modules` is missing or broken — use the scripts above instead.
