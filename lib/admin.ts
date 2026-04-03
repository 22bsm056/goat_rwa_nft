/** Admin allowlist from env (comma-separated lowercase addresses). */
export function parseAdminWallets(): string[] {
  const raw = process.env.ADMIN_WALLET_ALLOWLIST ?? process.env.NEXT_PUBLIC_ADMIN_WALLETS ?? ""
  return raw
    .split(",")
    .map((a) => a.trim().toLowerCase())
    .filter(Boolean)
}

export function isAllowlistedAdmin(address: string | undefined): boolean {
  if (!address) return false
  const list = parseAdminWallets()
  // Local dev: no allowlist → any connected wallet can open admin (set NEXT_PUBLIC_ADMIN_WALLETS for staging/prod).
  if (list.length === 0) {
    return process.env.NODE_ENV === "development"
  }
  return list.includes(address.toLowerCase())
}
