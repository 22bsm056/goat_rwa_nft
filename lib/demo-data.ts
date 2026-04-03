// Demo data for the Goat RWA Protocol Dashboard

export type ProjectType = "real-estate" | "solar"

export interface Project {
  id: string
  name: string
  type: ProjectType
  location: string
  status: "active" | "pending" | "completed"
  totalValue: number
  nftCount: number
  occupancyRate?: number
  monthlyRevenue: number
  imageUrl?: string
}

export interface NFTHolding {
  id: string
  projectId: string
  projectName: string
  type: ProjectType
  tokenId: string
  purchasePrice: number
  currentValue: number
  claimableRewards: number
  totalEarned: number
  purchaseDate: string
}

export interface RevenueEntry {
  id: string
  projectId: string
  projectName: string
  period: string
  grossRevenueFiat: number
  currency: string
  grossRevenueUSD: number
  managementFee: number
  saasFee: number
  landCost: number
  taxAmount: number
  repairCost: number
  netDividendUSD: number
  status: "draft" | "confirmed" | "distributed"
  createdAt: string
}

export interface Document {
  id: string
  projectId: string
  projectName: string
  category: string
  fileName: string
  fileType: "pdf" | "image"
  uploadedAt: string
  uploadedBy: string
}

export interface GovernanceProposal {
  id: string
  title: string
  description: string
  status: "active" | "passed" | "rejected" | "pending"
  votesFor: number
  votesAgainst: number
  totalVoters: number
  deadline: string
  category: string
}

// Demo Projects
export const demoProjects: Project[] = [
  {
    id: "proj-001",
    name: "タシケント市中心部マンション A棟",
    type: "real-estate",
    location: "タシケント市, ウズベキスタン",
    status: "active",
    totalValue: 450000,
    nftCount: 100,
    occupancyRate: 94,
    monthlyRevenue: 8500,
  },
  {
    id: "proj-002",
    name: "サマルカンド太陽光発電所 Phase-1",
    type: "solar",
    location: "サマルカンド州, ウズベキスタン",
    status: "active",
    totalValue: 320000,
    nftCount: 80,
    monthlyRevenue: 6200,
  },
  {
    id: "proj-003",
    name: "ブハラ住居棟 B棟",
    type: "real-estate",
    location: "ブハラ市, ウズベキスタン",
    status: "active",
    totalValue: 280000,
    nftCount: 60,
    occupancyRate: 87,
    monthlyRevenue: 5100,
  },
  {
    id: "proj-004",
    name: "ナヴォイ太陽光発電所 Phase-2",
    type: "solar",
    location: "ナヴォイ州, ウズベキスタン",
    status: "pending",
    totalValue: 510000,
    nftCount: 120,
    monthlyRevenue: 0,
  },
]

// Demo NFT Holdings
export const demoHoldings: NFTHolding[] = [
  {
    id: "nft-001",
    projectId: "proj-001",
    projectName: "タシケント市中心部マンション A棟",
    type: "real-estate",
    tokenId: "#0042",
    purchasePrice: 4500,
    currentValue: 5120,
    claimableRewards: 312.5,
    totalEarned: 1875,
    purchaseDate: "2025-03-15",
  },
  {
    id: "nft-002",
    projectId: "proj-001",
    projectName: "タシケント市中心部マンション A棟",
    type: "real-estate",
    tokenId: "#0078",
    purchasePrice: 4500,
    currentValue: 5120,
    claimableRewards: 312.5,
    totalEarned: 1875,
    purchaseDate: "2025-03-15",
  },
  {
    id: "nft-003",
    projectId: "proj-002",
    projectName: "サマルカンド太陽光発電所 Phase-1",
    type: "solar",
    tokenId: "#0015",
    purchasePrice: 4000,
    currentValue: 4350,
    claimableRewards: 187.25,
    totalEarned: 1123.5,
    purchaseDate: "2025-05-01",
  },
  {
    id: "nft-004",
    projectId: "proj-003",
    projectName: "ブハラ住居棟 B棟",
    type: "real-estate",
    tokenId: "#0033",
    purchasePrice: 4666,
    currentValue: 4900,
    claimableRewards: 215.0,
    totalEarned: 860,
    purchaseDate: "2025-07-20",
  },
]

// Demo Revenue Entries
export const demoRevenueEntries: RevenueEntry[] = [
  {
    id: "rev-001",
    projectId: "proj-001",
    projectName: "タシケント市中心部マンション A棟",
    period: "2026年1月",
    grossRevenueFiat: 108500000,
    currency: "UZS",
    grossRevenueUSD: 8500,
    managementFee: 850,
    saasFee: 425,
    landCost: 200,
    taxAmount: 340,
    repairCost: 0,
    netDividendUSD: 6685,
    status: "distributed",
    createdAt: "2026-02-01",
  },
  {
    id: "rev-002",
    projectId: "proj-001",
    projectName: "タシケント市中心部マンション A棟",
    period: "2026年2月",
    grossRevenueFiat: 112000000,
    currency: "UZS",
    grossRevenueUSD: 8780,
    managementFee: 878,
    saasFee: 439,
    landCost: 200,
    taxAmount: 351,
    repairCost: 250,
    netDividendUSD: 6662,
    status: "confirmed",
    createdAt: "2026-02-10",
  },
  {
    id: "rev-003",
    projectId: "proj-002",
    projectName: "サマルカンド太陽光発電所 Phase-1",
    period: "2026年1月",
    grossRevenueFiat: 79000000,
    currency: "UZS",
    grossRevenueUSD: 6200,
    managementFee: 620,
    saasFee: 310,
    landCost: 150,
    taxAmount: 248,
    repairCost: 0,
    netDividendUSD: 4872,
    status: "distributed",
    createdAt: "2026-02-01",
  },
  {
    id: "rev-004",
    projectId: "proj-002",
    projectName: "サマルカンド太陽光発電所 Phase-1",
    period: "2026年2月",
    grossRevenueFiat: 82500000,
    currency: "UZS",
    grossRevenueUSD: 6475,
    managementFee: 647,
    saasFee: 323,
    landCost: 150,
    taxAmount: 259,
    repairCost: 120,
    netDividendUSD: 4976,
    status: "draft",
    createdAt: "2026-02-12",
  },
  {
    id: "rev-005",
    projectId: "proj-003",
    projectName: "ブハラ住居棟 B棟",
    period: "2026年1月",
    grossRevenueFiat: 65000000,
    currency: "UZS",
    grossRevenueUSD: 5100,
    managementFee: 510,
    saasFee: 255,
    landCost: 180,
    taxAmount: 204,
    repairCost: 0,
    netDividendUSD: 3951,
    status: "distributed",
    createdAt: "2026-02-01",
  },
]

// Demo Documents
export const demoDocuments: Document[] = [
  {
    id: "doc-001",
    projectId: "proj-001",
    projectName: "タシケント市中心部マンション A棟",
    category: "賃貸借契約書",
    fileName: "lease_agreement_A_2025.pdf",
    fileType: "pdf",
    uploadedAt: "2025-03-01",
    uploadedBy: "管理者A",
  },
  {
    id: "doc-002",
    projectId: "proj-001",
    projectName: "タシケント市中心部マンション A棟",
    category: "家賃送金明細",
    fileName: "rent_remittance_jan2026.pdf",
    fileType: "pdf",
    uploadedAt: "2026-02-05",
    uploadedBy: "管理者A",
  },
  {
    id: "doc-003",
    projectId: "proj-001",
    projectName: "タシケント市中心部マンション A棟",
    category: "納税証明書",
    fileName: "tax_cert_2025.pdf",
    fileType: "pdf",
    uploadedAt: "2026-01-15",
    uploadedBy: "管理者B",
  },
  {
    id: "doc-004",
    projectId: "proj-002",
    projectName: "サマルカンド太陽光発電所 Phase-1",
    category: "売電明細",
    fileName: "power_sales_jan2026.pdf",
    fileType: "pdf",
    uploadedAt: "2026-02-03",
    uploadedBy: "管理者A",
  },
  {
    id: "doc-005",
    projectId: "proj-002",
    projectName: "サマルカンド太陽光発電所 Phase-1",
    category: "検針票",
    fileName: "meter_reading_jan2026.pdf",
    fileType: "pdf",
    uploadedAt: "2026-02-02",
    uploadedBy: "管理者A",
  },
  {
    id: "doc-006",
    projectId: "proj-002",
    projectName: "サマルカンド太陽光発電所 Phase-1",
    category: "メンテナンス完了報告",
    fileName: "maintenance_report_dec2025.pdf",
    fileType: "pdf",
    uploadedAt: "2025-12-28",
    uploadedBy: "管理者B",
  },
  {
    id: "doc-007",
    projectId: "proj-003",
    projectName: "ブハラ住居棟 B棟",
    category: "修繕報告書",
    fileName: "repair_report_feb2026.pdf",
    fileType: "pdf",
    uploadedAt: "2026-02-10",
    uploadedBy: "管理者A",
  },
]

// Demo Governance Proposals
export const demoProposals: GovernanceProposal[] = [
  {
    id: "gov-001",
    title: "A棟エレベーター修繕積立金の増額",
    description: "タシケントA棟のエレベーター老朽化に伴い、修繕積立金を月額200USDTから350USDTに増額する提案。",
    status: "active",
    votesFor: 67,
    votesAgainst: 12,
    totalVoters: 100,
    deadline: "2026-03-01",
    category: "修繕",
  },
  {
    id: "gov-002",
    title: "新規物件：フェルガナ太陽光発電所の追加",
    description: "フェルガナ州に500kW規模の太陽光発電所を新規追加する提案。推定IRR 12%。",
    status: "active",
    votesFor: 45,
    votesAgainst: 30,
    totalVoters: 120,
    deadline: "2026-03-15",
    category: "新規投資",
  },
  {
    id: "gov-003",
    title: "SaaS手数料率の見直し",
    description: "現行のSaaS手数料5%を4%に引き下げる提案。",
    status: "passed",
    votesFor: 89,
    votesAgainst: 11,
    totalVoters: 100,
    deadline: "2026-01-31",
    category: "手数料",
  },
  {
    id: "gov-004",
    title: "B棟屋上太陽光パネル設置",
    description: "ブハラB棟の屋上スペースに10kWの太陽光パネルを設置し、共用部の電気代を削減する提案。",
    status: "pending",
    votesFor: 0,
    votesAgainst: 0,
    totalVoters: 60,
    deadline: "2026-04-01",
    category: "設備投資",
  },
]

// Monthly revenue chart data
export const monthlyRevenueData = [
  { month: "2025/09", realEstate: 12800, solar: 5900, total: 18700 },
  { month: "2025/10", realEstate: 13200, solar: 6100, total: 19300 },
  { month: "2025/11", realEstate: 13500, solar: 5500, total: 19000 },
  { month: "2025/12", realEstate: 13100, solar: 4800, total: 17900 },
  { month: "2026/01", realEstate: 13600, solar: 6200, total: 19800 },
  { month: "2026/02", realEstate: 13880, solar: 6475, total: 20355 },
]

// Solar generation data (kWh)
export const solarGenerationData = [
  { month: "2025/09", generation: 42000, forecast: 40000 },
  { month: "2025/10", generation: 38000, forecast: 37000 },
  { month: "2025/11", generation: 30000, forecast: 31000 },
  { month: "2025/12", generation: 25000, forecast: 26000 },
  { month: "2026/01", generation: 32000, forecast: 30000 },
  { month: "2026/02", generation: 35500, forecast: 33000 },
]

// Cost breakdown for charts
export const costBreakdownData = [
  { name: "管理費", value: 2048, color: "hsl(200, 65%, 50%)" },
  { name: "SaaS利用料", value: 1024, color: "hsl(152, 60%, 42%)" },
  { name: "土地代", value: 530, color: "hsl(38, 92%, 50%)" },
  { name: "納税額", value: 844, color: "hsl(0, 72%, 51%)" },
  { name: "修繕費", value: 370, color: "hsl(262, 52%, 55%)" },
]
