<#
  Creates a distributable ZIP of Goat-RWA-NFT including .env / secrets, but excluding
  anything recreated by npm install, Prisma, or Hardhat.

  Run from anywhere:
    powershell -ExecutionPolicy Bypass -File scripts/create-handoff-zip.ps1

  Recipient (after extract):
    cd Goat-RWA-NFT
    npm ci
    cd contracts && npm ci && cd ..
    npx prisma generate
    npm run dev

  Optional DB: npm run db:seed (if .env has ADMIN_BOOTSTRAP_*)
#>

$ErrorActionPreference = "Stop"
$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$zipName = "Goat-RWA-NFT-handoff-$timestamp.zip"
$zipPath = Join-Path ([Environment]::GetFolderPath("Desktop")) $zipName
$staging = Join-Path $env:TEMP "goat-rwa-handoff-$timestamp"
$inner = Join-Path $staging "Goat-RWA-NFT"

try {
  New-Item -ItemType Directory -Path $inner -Force | Out-Null

  # /E = subdirs; /XD = exclude these dir names anywhere in tree
  # /XF = exclude files; robocopy 0-7 = OK for our purposes
  $args = @(
    $ProjectRoot, $inner,
    "/E",
    "/XD", "node_modules", ".next", "out", ".turbo", "coverage", ".git", ".cursor", ".vercel",
    "artifacts", "cache", "typechain-types",
    "/XF", "*.tsbuildinfo", "next-env.d.ts", "*.log",
    "/NFL", "/NDL", "/NJH", "/NJS", "/NC", "/NS"
  )
  & robocopy @args | Out-Null
  if ($LASTEXITCODE -ge 8) {
    throw "robocopy failed with exit code $LASTEXITCODE"
  }

  if (Test-Path $zipPath) { Remove-Item -LiteralPath $zipPath -Force }
  Compress-Archive -LiteralPath $inner -DestinationPath $zipPath -CompressionLevel Optimal -Force

  Write-Host ""
  Write-Host "Handoff ZIP created (includes .env if present; node_modules and build outputs omitted):"
  Write-Host "  $zipPath"
  Write-Host ""
}
finally {
  if (Test-Path $staging) {
    Remove-Item -LiteralPath $staging -Recurse -Force -ErrorAction SilentlyContinue
  }
}
