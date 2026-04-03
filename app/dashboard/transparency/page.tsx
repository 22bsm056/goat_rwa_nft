"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts"
import { Building2, Sun, FileText, CheckCircle2 } from "lucide-react"
import { demoRevenueEntries, demoDocuments, costBreakdownData, solarGenerationData } from "@/lib/demo-data"

const statusMap = {
  draft: { label: "下書き", className: "bg-muted text-muted-foreground" },
  confirmed: { label: "確定済", className: "bg-chart-2/20 text-chart-2" },
  distributed: { label: "分配済", className: "bg-primary/20 text-primary" },
}

export default function TransparencyPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-foreground">透明性レポート</h1>
        <p className="text-sm text-muted-foreground">全プロジェクトの収益・コスト・稼働状況のリアルタイム開示</p>
      </div>

      <Tabs defaultValue="financials">
        <TabsList>
          <TabsTrigger value="financials">収益・コスト</TabsTrigger>
          <TabsTrigger value="solar">太陽光データ</TabsTrigger>
          <TabsTrigger value="documents">証拠書類</TabsTrigger>
        </TabsList>

        <TabsContent value="financials" className="mt-4 flex flex-col gap-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold text-card-foreground">コスト内訳</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={costBreakdownData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {costBreakdownData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(220, 25%, 10%)",
                          border: "1px solid hsl(220, 20%, 18%)",
                          borderRadius: "8px",
                          color: "hsl(220, 10%, 93%)",
                        }}
                        formatter={(value: number) => [`$${value.toLocaleString()}`, undefined]}
                      />
                      <Legend
                        wrapperStyle={{ fontSize: 12, color: "hsl(220, 10%, 55%)" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold text-card-foreground">
                  配当計算式
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="rounded-lg bg-muted p-4 font-mono text-xs text-card-foreground leading-relaxed">
                  <p className="text-muted-foreground mb-2">{'// 配当原資の計算'}</p>
                  <p>Net Dividend =</p>
                  <p className="ml-4">Gross Revenue</p>
                  <p className="ml-4 text-destructive">{'- Management Fee (10%)'}</p>
                  <p className="ml-4 text-destructive">{'- SaaS Fee (5%)'}</p>
                  <p className="ml-4 text-destructive">{'- Land Cost (固定)'}</p>
                  <p className="ml-4 text-destructive">{'- Tax (4%)'}</p>
                  <p className="ml-4 text-destructive">{'- Repair Cost (実費)'}</p>
                  <div className="mt-3 border-t border-border pt-3">
                    <p className="text-primary">{'=> NFT保有比率に応じて分配'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-md border border-primary/20 bg-primary/5 p-3">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  <span className="text-xs text-card-foreground">
                    全ての計算はスマートコントラクトで自動実行されます
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold text-card-foreground">月次収益レポート</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="border-border/50">
                    <TableHead className="text-muted-foreground">プロジェクト</TableHead>
                    <TableHead className="text-muted-foreground">期間</TableHead>
                    <TableHead className="text-right text-muted-foreground">総収入(現地)</TableHead>
                    <TableHead className="text-right text-muted-foreground">総収入(USD)</TableHead>
                    <TableHead className="text-right text-muted-foreground">経費合計</TableHead>
                    <TableHead className="text-right text-muted-foreground">純配当(USD)</TableHead>
                    <TableHead className="text-muted-foreground">ステータス</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {demoRevenueEntries.map((entry) => {
                    const totalExpenses = entry.managementFee + entry.saasFee + entry.landCost + entry.taxAmount + entry.repairCost
                    const status = statusMap[entry.status]
                    return (
                      <TableRow key={entry.id} className="border-border/50">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {entry.projectName.includes("太陽光") ? (
                              <Sun className="h-4 w-4 text-chart-3" />
                            ) : (
                              <Building2 className="h-4 w-4 text-chart-2" />
                            )}
                            <span className="text-sm text-card-foreground">{entry.projectName}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-card-foreground">{entry.period}</TableCell>
                        <TableCell className="text-right font-mono text-sm text-card-foreground">
                          {entry.grossRevenueFiat.toLocaleString()} {entry.currency}
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm text-card-foreground">
                          ${entry.grossRevenueUSD.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm text-destructive">
                          -${totalExpenses.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm font-semibold text-primary">
                          ${entry.netDividendUSD.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={status.className}>
                            {status.label}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="solar" className="mt-4 flex flex-col gap-6">
          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold text-card-foreground">発電量推移（kWh）</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={solarGenerationData} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 20%, 18%)" />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: "hsl(220, 10%, 55%)", fontSize: 12 }}
                      axisLine={{ stroke: "hsl(220, 20%, 18%)" }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "hsl(220, 10%, 55%)", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(220, 25%, 10%)",
                        border: "1px solid hsl(220, 20%, 18%)",
                        borderRadius: "8px",
                        color: "hsl(220, 10%, 93%)",
                      }}
                      formatter={(value: number) => [`${value.toLocaleString()} kWh`, undefined]}
                    />
                    <Legend wrapperStyle={{ fontSize: 12, color: "hsl(220, 10%, 55%)" }} />
                    <Bar dataKey="generation" name="実績発電量" fill="hsl(38, 92%, 50%)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="forecast" name="予測値" fill="hsl(220, 20%, 25%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="border-border/50">
              <CardContent className="p-5 flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">今月発電量</span>
                <span className="text-2xl font-bold font-mono text-card-foreground">35,500 kWh</span>
                <span className="text-xs text-primary">+7.6% vs 予測</span>
              </CardContent>
            </Card>
            <Card className="border-border/50">
              <CardContent className="p-5 flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">売電単価</span>
                <span className="text-2xl font-bold font-mono text-card-foreground">310 UZS/kWh</span>
                <span className="text-xs text-muted-foreground">約 $0.024/kWh</span>
              </CardContent>
            </Card>
            <Card className="border-border/50">
              <CardContent className="p-5 flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">稼働率</span>
                <span className="text-2xl font-bold font-mono text-card-foreground">97.2%</span>
                <span className="text-xs text-primary">良好</span>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="documents" className="mt-4">
          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold text-card-foreground">証拠書類一覧</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="border-border/50">
                    <TableHead className="text-muted-foreground">プロジェクト</TableHead>
                    <TableHead className="text-muted-foreground">カテゴリ</TableHead>
                    <TableHead className="text-muted-foreground">ファイル名</TableHead>
                    <TableHead className="text-muted-foreground">アップロード日</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {demoDocuments.map((doc) => (
                    <TableRow key={doc.id} className="border-border/50">
                      <TableCell className="text-sm text-card-foreground">{doc.projectName}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="border-border/50 text-xs">{doc.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-sm text-card-foreground">
                          <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                          {doc.fileName}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{doc.uploadedAt}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
