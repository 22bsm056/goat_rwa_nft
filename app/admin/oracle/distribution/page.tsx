"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
} from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import {
  Sun,
  Building2,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Wallet,
  ShieldCheck,
  Zap,
  Loader2,
} from "lucide-react"
import { demoProjects, demoRevenueEntries } from "@/lib/demo-data"
import { Toaster } from "@/components/ui/sonner"
import { toast } from "sonner"

export default function OracleDistributionPage() {
  const [confirmedEntryId, setConfirmedEntryId] = useState<string | null>(null)
  const [executing, setExecuting] = useState(false)
  const [step, setStep] = useState(0)

  const confirmedEntries = demoRevenueEntries.filter(e => e.status === "confirmed")
  const distributedEntries = demoRevenueEntries.filter(e => e.status === "distributed")
  const totalPending = confirmedEntries.reduce((sum, e) => sum + e.netDividendUSD, 0)
  const totalDistributed = distributedEntries.reduce((sum, e) => sum + e.netDividendUSD, 0)

  const handleExecute = (entryId: string) => {
    setConfirmedEntryId(entryId)
  }

  const executeDistribution = () => {
    setExecuting(true)
    setStep(1)

    const steps = [
      { delay: 1200, step: 2, msg: "Oracle データ検証完了" },
      { delay: 2400, step: 3, msg: "スマートコントラクトへの USDT デポジット完了" },
      { delay: 3600, step: 4, msg: "分配トランザクション送信完了" },
    ]

    steps.forEach(({ delay, step: s, msg }) => {
      setTimeout(() => {
        setStep(s)
        if (s === 4) {
          toast.success("分配が正常に完了しました", {
            description: "トランザクションはブロックチェーン上で確認可能です",
          })
          setTimeout(() => {
            setExecuting(false)
            setConfirmedEntryId(null)
            setStep(0)
          }, 1500)
        }
      }, delay)
    })
  }

  const selectedEntry = demoRevenueEntries.find(e => e.id === confirmedEntryId)

  return (
    <div className="flex flex-col gap-6">
      <Toaster />
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-primary" />
          <h1 className="text-2xl font-bold text-foreground">Oracle: 分配実行</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          確定済み収益データに基づき、スマートコントラクトへUSDTをデポジットし配当を実行します
        </p>
      </div>

      <Card className="border-chart-3/20 bg-chart-3/5">
        <CardContent className="p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-chart-3 shrink-0 mt-0.5" />
          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium text-card-foreground">分配実行の注意事項</span>
            <span className="text-xs text-muted-foreground leading-relaxed">
              分配を実行すると、スマートコントラクトにUSDTがデポジットされ、NFT保有者に配当が分配されます。
              この操作は取り消しできません。実行前に収益データと控除内容を必ず確認してください。
              実行にはマルチシグ承認（2/3）が必要です。
            </span>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border/50">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-3/10">
              <Wallet className="h-5 w-5 text-chart-3" />
            </div>
            <div>
              <p className="text-2xl font-bold font-mono text-card-foreground">${totalPending.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">分配待ち合計 (USDT)</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <CheckCircle2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold font-mono text-card-foreground">${totalDistributed.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">分配済み合計 (USDT)</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-2/10">
              <ShieldCheck className="h-5 w-5 text-chart-2" />
            </div>
            <div>
              <p className="text-2xl font-bold text-card-foreground">{confirmedEntries.length}件</p>
              <p className="text-xs text-muted-foreground">実行可能な確定データ</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-card-foreground">確定済み - 分配待ちデータ</CardTitle>
          <CardDescription>確定された収益データの一覧です。「分配実行」をクリックしてスマートコントラクトへデポジットします。</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50">
                <TableHead className="text-muted-foreground">プロジェクト</TableHead>
                <TableHead className="text-muted-foreground">期間</TableHead>
                <TableHead className="text-right text-muted-foreground">総収入(USD)</TableHead>
                <TableHead className="text-right text-muted-foreground">控除合計</TableHead>
                <TableHead className="text-right text-muted-foreground">分配額(USDT)</TableHead>
                <TableHead className="text-muted-foreground">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {confirmedEntries.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    現在、分配待ちの確定済みデータはありません
                  </TableCell>
                </TableRow>
              ) : (
                confirmedEntries.map((entry) => {
                  const deductions = entry.managementFee + entry.saasFee + entry.landCost + entry.taxAmount + entry.repairCost
                  return (
                    <TableRow key={entry.id} className="border-border/50">
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {entry.projectName.includes("太陽光") ? (
                            <Sun className="h-4 w-4 text-chart-3" />
                          ) : (
                            <Building2 className="h-4 w-4 text-chart-2" />
                          )}
                          <span className="text-xs text-card-foreground truncate max-w-[180px]">{entry.projectName}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-card-foreground">{entry.period}</TableCell>
                      <TableCell className="text-right font-mono text-xs text-card-foreground">${entry.grossRevenueUSD.toLocaleString()}</TableCell>
                      <TableCell className="text-right font-mono text-xs text-muted-foreground">-${deductions.toLocaleString()}</TableCell>
                      <TableCell className="text-right font-mono text-xs font-semibold text-primary">${entry.netDividendUSD.toLocaleString()}</TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          className="h-8 text-xs gap-1.5"
                          onClick={() => handleExecute(entry.id)}
                        >
                          <ArrowRight className="h-3.5 w-3.5" />
                          分配実行
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-card-foreground">分配完了履歴</CardTitle>
          <CardDescription>過去に実行された分配の履歴です。</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50">
                <TableHead className="text-muted-foreground">プロジェクト</TableHead>
                <TableHead className="text-muted-foreground">期間</TableHead>
                <TableHead className="text-right text-muted-foreground">分配額(USDT)</TableHead>
                <TableHead className="text-muted-foreground">TxHash</TableHead>
                <TableHead className="text-muted-foreground">ステータス</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {distributedEntries.map((entry, i) => (
                <TableRow key={entry.id} className="border-border/50">
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {entry.projectName.includes("太陽光") ? (
                        <Sun className="h-4 w-4 text-chart-3" />
                      ) : (
                        <Building2 className="h-4 w-4 text-chart-2" />
                      )}
                      <span className="text-xs text-card-foreground truncate max-w-[180px]">{entry.projectName}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-card-foreground">{entry.period}</TableCell>
                  <TableCell className="text-right font-mono text-xs font-semibold text-primary">${entry.netDividendUSD.toLocaleString()}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    0x{["a3f2c8", "b7d1e9", "c5a4f6"][i % 3]}...{["9e2f", "4b8c", "7d1a"][i % 3]}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="bg-primary/20 text-primary text-xs gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      完了
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!confirmedEntryId} onOpenChange={(open) => { if (!executing) { setConfirmedEntryId(open ? confirmedEntryId : null) } }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-foreground">分配実行確認</DialogTitle>
            <DialogDescription>
              以下の内容でスマートコントラクトへUSDTをデポジットします。
            </DialogDescription>
          </DialogHeader>

          {selectedEntry && (
            <div className="flex flex-col gap-4">
              <Card className="border-border/50">
                <CardContent className="p-4 flex flex-col gap-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">プロジェクト</span>
                    <span className="text-card-foreground font-medium">{selectedEntry.projectName}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">対象期間</span>
                    <span className="text-card-foreground">{selectedEntry.period}</span>
                  </div>
                  <Separator className="my-1" />
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">総収入</span>
                    <span className="font-mono text-card-foreground">${selectedEntry.grossRevenueUSD.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>控除合計</span>
                    <span className="font-mono">
                      -${(selectedEntry.managementFee + selectedEntry.saasFee + selectedEntry.landCost + selectedEntry.taxAmount + selectedEntry.repairCost).toLocaleString()}
                    </span>
                  </div>
                  <Separator className="my-1" />
                  <div className="flex justify-between text-sm font-bold">
                    <span className="text-primary">デポジット額</span>
                    <span className="font-mono text-primary">${selectedEntry.netDividendUSD.toLocaleString()} USDT</span>
                  </div>
                </CardContent>
              </Card>

              {executing && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    {step >= 1 ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                    <span className={`text-sm ${step >= 1 ? "text-card-foreground" : "text-muted-foreground"}`}>マルチシグ承認中...</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {step >= 2 ? <CheckCircle2 className="h-4 w-4 text-primary" /> : step >= 1 ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /> : <div className="h-4 w-4 rounded-full border border-border" />}
                    <span className={`text-sm ${step >= 2 ? "text-card-foreground" : "text-muted-foreground"}`}>Oracle データ検証中...</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {step >= 3 ? <CheckCircle2 className="h-4 w-4 text-primary" /> : step >= 2 ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /> : <div className="h-4 w-4 rounded-full border border-border" />}
                    <span className={`text-sm ${step >= 3 ? "text-card-foreground" : "text-muted-foreground"}`}>USDT デポジット中...</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {step >= 4 ? <CheckCircle2 className="h-4 w-4 text-primary" /> : step >= 3 ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /> : <div className="h-4 w-4 rounded-full border border-border" />}
                    <span className={`text-sm ${step >= 4 ? "text-card-foreground" : "text-muted-foreground"}`}>トランザクション確認...</span>
                  </div>
                  <Progress value={step * 25} className="h-2 mt-1" />
                </div>
              )}
            </div>
          )}

          <DialogFooter className="gap-2">
            {!executing && (
              <>
                <Button variant="outline" onClick={() => setConfirmedEntryId(null)}>キャンセル</Button>
                <Button onClick={executeDistribution} className="gap-2">
                  <ShieldCheck className="h-4 w-4" />
                  分配を実行
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
