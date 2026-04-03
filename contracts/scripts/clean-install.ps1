# Windows: remove contracts/node_modules when Remove-Item fails with EPERM on .node native addons.
# Run from contracts folder: npm run clean-install

$ErrorActionPreference = "Continue"
$contractsRoot = Split-Path -Parent $PSScriptRoot
$nm = Join-Path $contractsRoot "node_modules"

Write-Host "[clean-install] contracts root: $contractsRoot"

if (-not (Test-Path (Join-Path $contractsRoot "package.json"))) {
  Write-Error "Run this from the contracts folder (package.json not found)."
  exit 1
}

Write-Host "[clean-install] Stopping Node processes (releases locks on native .node files)..."
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

if (Test-Path $nm) {
  Write-Host "[clean-install] Removing node_modules (robocopy empty-dir mirror trick)..."
  $empty = Join-Path $env:TEMP ("nm-empty-" + [guid]::NewGuid().ToString("N"))
  New-Item -ItemType Directory -Path $empty -Force | Out-Null
  try {
    & cmd.exe /c "robocopy `"$empty`" `"$nm`" /MIR /R:0 /W:0 >nul"
  } catch {}
  Remove-Item -LiteralPath $empty -Recurse -Force -ErrorAction SilentlyContinue
  Start-Sleep -Seconds 1
  # Second pass: classic Windows delete (handles leftover empty dirs)
  & cmd.exe /c "if exist `"$nm`" rmdir /s /q `"$nm`""
  Start-Sleep -Seconds 1
  if (Test-Path $nm) {
    Remove-Item -LiteralPath $nm -Recurse -Force -ErrorAction SilentlyContinue
  }
}

if (Test-Path $nm) {
  Write-Host "[clean-install] ERROR: Could not delete node_modules. Close Cursor/VS Code, pause antivirus for this folder, or reboot, then retry."
  exit 1
}

Write-Host "[clean-install] Running npm ci..."
Set-Location $contractsRoot
npm ci
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Write-Host "[clean-install] Done. Try: npm run compile"
