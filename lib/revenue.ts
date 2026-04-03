/** Oracle revenue helpers — matches task sheet (10% mgmt, 5% SaaS); tax optional. */

export type DeductionInput = {
  grossUsd: number
  managementFeePct?: number
  saasFeePct?: number
  taxPct?: number
}

export function computeDeductions(input: DeductionInput) {
  const managementFeePct = input.managementFeePct ?? 10
  const saasFeePct = input.saasFeePct ?? 5
  const taxPct = input.taxPct ?? 0
  const gross = input.grossUsd
  const usdManagement = (gross * managementFeePct) / 100
  const usdSaas = (gross * saasFeePct) / 100
  const usdTax = (gross * taxPct) / 100
  const netUsd = gross - usdManagement - usdSaas - usdTax
  return { usdManagement, usdSaas, usdTax, netUsd }
}
