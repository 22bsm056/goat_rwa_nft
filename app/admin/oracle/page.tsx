"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Database, Plus, Building2, Sun, ArrowRight, CheckCircle2, AlertCircle, Calculator } from "lucide-react"
import { demoProjects, demoRevenueEntries } from "@/lib/demo-data"
import { Toaster } from "@/components/ui/sonner"
import { toast } from "sonner"

const statusMap = {
  draft: { label: "下書き", className: "bg-chart-3/20 text-chart-3" },
  confirmed: { label: "確定済", className: "bg-chart-2/20 text-chart-2" },
  distributed: { label: "分配済", className: "bg-primary/20 text-primary" },
}

export default function OraclePage() {
  const [open, setOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState("")
  const [period, setPeriod] = useState("")
  const [grossFiat, setGrossFiat] = useState("")
  const [currency, setCurrency] = useState("UZS")
  const [exchangeRate, setExchangeRate] = useState("12765")
  const [managementFeeRate, setManagementFeeRate] = useState("10")
  const [saasFeeRate, setSaasFeeRate] = useState("5")
  const [landCost, setLandCost] = useState("")
  const [taxRate, setTaxRate] = useState("4")

  const grossUSD = grossFiat && exchangeRate
    ? (parseFloat(grossFiat) / parseFloat(exchangeRate))
    : 0
  const managementFee = grossUSD * (parseFloat(managementFeeRate) / 100)
  const saasFee = grossUSD * (parseFloat(saasFeeRate) / 100)
  const tax = grossUSD * (parseFloat(taxRate) / 100)
  const landCostNum = parseFloat(landCost) || 0
  const netDividend = grossUSD - managementFee - saasFee - landCostNum - tax

  const handleSaveDraft = () => {
    toast.success("収益データを下書きとして保存しました", {
      description: `プロジェクト: ${selectedProject || "未選択"} | 期間: ${period || "未入力"}`
    })
    setOpen(false)
  }

  const handleConfirm = (entryId: string) => {
    toast.success("収益データを確定しました", {
      description: "分配実行画面からスマートコントラクトへデポジットできます"
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <Toaster />
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Oracle: 収益入力</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Fiat（法定通貨）での収益データを入力し、スマートコントラクトに反映させます
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              新規収益入力
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-foreground">新規収益データ入力</DialogTitle>
              <DialogDescription>
                現地で発生した家賃や売電収入を入力してください。入力された数字がスマートコントラクトに反映され、USDT配当額が決まります。
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label className="text-foreground">対象プロジェクト</Label>
                  <Select value={selectedProject} onValueChange={setSelectedProject}>
                    <SelectTrigger>
                      <SelectValue placeholder="プロジェクトを選択" />
                    </SelectTrigger>
                    <SelectContent>
                      {demoProjects.filter(p => p.status === "active").map(p => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label className="text-foreground">対象期間</Label>
                  <Input
                    placeholder="例: 2026年2月"
                    value={period}
                    onChange={(e) => setPeriod(e.target.value)}
                  />
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-3">Fiat 収益データ</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label className="text-foreground">総収入（現地通貨）</Label>
                    <Input
                      type="number"
                      placeholder="108500000"
                      value={grossFiat}
                      onChange={(e) => setGrossFiat(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label className="text-foreground">通貨</Label>
                    <Select value={currency} onValueChange={setCurrency}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="UZS">UZS (ウズベキスタンスム)</SelectItem>
                        <SelectItem value="USD">USD (米ドル)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label className="text-foreground">為替レート (UZS/USD)</Label>
                    <Input
                      type="number"
                      placeholder="12765"
                      value={exchangeRate}
                      onChange={(e) => setExchangeRate(e.target.value)}
                      disabled={currency === "USD"}
                    />
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-3">控除項目設定</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label className="text-foreground">管理費率 (%)</Label>
                    <Input
                      type="number"
                      value={managementFeeRate}
                      onChange={(e) => setManagementFeeRate(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label className="text-foreground">SaaS利用料率 (%)</Label>
                    <Input
                      type="number"
                      value={saasFeeRate}
                      onChange={(e) => setSaasFeeRate(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label className="text-foreground">土地代 (USD/月)</Label>
                    <Input
                      type="number"
                      placeholder="200"
                      value={landCost}
                      onChange={(e) => setLandCost(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label className="text-foreground">税率 (%)</Label>
                    <Input
                      type="number"
                      value={taxRate}
                      onChange={(e) => setTaxRate(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <Separator />

              <Card className="border-primary/30 bg-primary/5">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Calculator className="h-4 w-4 text-primary" />
                    <span className="text-sm font-semibold text-card-foreground">自動計算プレビュー</span>
                  </div>
                  <div className="flex flex-col gap-2 font-mono text-sm">
                    <div className="flex justify-between">
                      <span className="text-card-foreground">総収入 (USD)</span>
                      <span className="text-card-foreground">${grossUSD.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>- 管理費 ({managementFeeRate}%)</span>
                      <span>-${managementFee.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>- SaaS利用料 ({saasFeeRate}%)</span>
                      <span>-${saasFee.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>- 土地代</span>
                      <span>-${landCostNum.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>- 税金 ({taxRate}%)</span>
                      <span>-${tax.toFixed(2)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-bold text-primary">
                      <span>分配可能額 (USDT)</span>
                      <span>${netDividend.toFixed(2)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>キャンセル</Button>
              <Button variant="secondary" onClick={handleSaveDraft}>下書き保存</Button>
              <Button onClick={handleSaveDraft}>確定して保存</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium text-card-foreground">Oracle機能について</span>
            <span className="text-xs text-muted-foreground leading-relaxed">
              ここに入力された収益・コストデータはオフチェーンのOracle情報としてスマートコントラクトに反映されます。
              「確定」操作後、分配実行画面から実際のUSDTデポジットを行うことで、投資家への配当が確定します。
              全ての入力は監査証跡として記録され、投資家の透明性レポートに反映されます。
            </span>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">全て ({demoRevenueEntries.length})</TabsTrigger>
          <TabsTrigger value="draft">下書き ({demoRevenueEntries.filter(e => e.status === "draft").length})</TabsTrigger>
          <TabsTrigger value="confirmed">確定済 ({demoRevenueEntries.filter(e => e.status === "confirmed").length})</TabsTrigger>
          <TabsTrigger value="distributed">分配済 ({demoRevenueEntries.filter(e => e.status === "distributed").length})</TabsTrigger>
        </TabsList>

        {["all", "draft", "confirmed", "distributed"].map(tab => (
          <TabsContent key={tab} value={tab} className="mt-4">
            <Card className="border-border/50">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border/50">
                      <TableHead className="text-muted-foreground">プロジェクト</TableHead>
                      <TableHead className="text-muted-foreground">期間</TableHead>
                      <TableHead className="text-right text-muted-foreground">総収入(現地)</TableHead>
                      <TableHead className="text-right text-muted-foreground">総収入(USD)</TableHead>
                      <TableHead className="text-right text-muted-foreground">管理費</TableHead>
                      <TableHead className="text-right text-muted-foreground">SaaS料</TableHead>
                      <TableHead className="text-right text-muted-foreground">土地代</TableHead>
                      <TableHead className="text-right text-muted-foreground">税額</TableHead>
                      <TableHead className="text-right text-muted-foreground">修繕費</TableHead>
                      <TableHead className="text-right text-muted-foreground">純配当</TableHead>
                      <TableHead className="text-muted-foreground">状態</TableHead>
                      <TableHead className="text-muted-foreground">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {demoRevenueEntries
                      .filter(e => tab === "all" || e.status === tab)
                      .map((entry) => {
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
                                <span className="text-xs text-card-foreground truncate max-w-[140px]">{entry.projectName}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-xs text-card-foreground">{entry.period}</TableCell>
                            <TableCell className="text-right font-mono text-xs text-card-foreground">
                              {entry.grossRevenueFiat.toLocaleString()}
                            </TableCell>
                            <TableCell className="text-right font-mono text-xs text-card-foreground">
                              ${entry.grossRevenueUSD.toLocaleString()}
                            </TableCell>
                            <TableCell className="text-right font-mono text-xs text-muted-foreground">
                              ${entry.managementFee}
                            </TableCell>
                            <TableCell className="text-right font-mono text-xs text-muted-foreground">
                              ${entry.saasFee}
                            </TableCell>
                            <TableCell className="text-right font-mono text-xs text-muted-foreground">
                              ${entry.landCost}
                            </TableCell>
                            <TableCell className="text-right font-mono text-xs text-muted-foreground">
                              ${entry.taxAmount}
                            </TableCell>
                            <TableCell className="text-right font-mono text-xs text-muted-foreground">
                              ${entry.repairCost}
                            </TableCell>
                            <TableCell className="text-right font-mono text-xs font-semibold text-primary">
                              ${entry.netDividendUSD.toLocaleString()}
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary" className={status.className + " text-xs"}>
                                {status.label}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {entry.status === "draft" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-7 text-xs gap-1"
                                  onClick={() => handleConfirm(entry.id)}
                                >
                                  <CheckCircle2 className="h-3 w-3" />
                                  確定
                                </Button>
                              )}
                              {entry.status === "confirmed" && (
                                <Badge variant="outline" className="border-chart-2/30 text-chart-2 text-xs">
                                  分配待ち
                                </Badge>
                              )}
                              {entry.status === "distributed" && (
                                <Badge variant="outline" className="border-primary/30 text-primary text-xs">
                                  完了
                                </Badge>
                              )}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
