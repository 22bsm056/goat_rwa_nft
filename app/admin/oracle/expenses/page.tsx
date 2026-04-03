"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Wallet, Plus, Wrench, MapPin, Receipt, Building2, Sun } from "lucide-react"
import { demoProjects } from "@/lib/demo-data"
import { Toaster } from "@/components/ui/sonner"
import { toast } from "sonner"

interface ExpenseEntry {
  id: string
  projectId: string
  projectName: string
  type: ProjectType
  category: string
  amount: number
  currency: string
  amountUSD: number
  description: string
  period: string
  status: "pending" | "approved" | "rejected"
  createdAt: string
}

type ProjectType = "real-estate" | "solar"

const demoExpenses: ExpenseEntry[] = [
  {
    id: "exp-001",
    projectId: "proj-001",
    projectName: "タシケント市中心部マンション A棟",
    type: "real-estate",
    category: "修繕費",
    amount: 3187500,
    currency: "UZS",
    amountUSD: 250,
    description: "2階共用部分の水道管修繕",
    period: "2026年2月",
    status: "approved",
    createdAt: "2026-02-08",
  },
  {
    id: "exp-002",
    projectId: "proj-001",
    projectName: "タシケント市中心部マンション A棟",
    type: "real-estate",
    category: "土地代",
    amount: 2553000,
    currency: "UZS",
    amountUSD: 200,
    description: "月次土地利用料（GoatRWA分）",
    period: "2026年2月",
    status: "approved",
    createdAt: "2026-02-01",
  },
  {
    id: "exp-003",
    projectId: "proj-002",
    projectName: "サマルカンド太陽光発電所 Phase-1",
    type: "solar",
    category: "メンテナンス費",
    amount: 1531800,
    currency: "UZS",
    amountUSD: 120,
    description: "パネル清掃・点検費用",
    period: "2026年2月",
    status: "approved",
    createdAt: "2026-02-05",
  },
  {
    id: "exp-004",
    projectId: "proj-001",
    projectName: "タシケント市中心部マンション A棟",
    type: "real-estate",
    category: "納税額",
    amount: 4477140,
    currency: "UZS",
    amountUSD: 351,
    description: "固定資産税 2026年1月期分",
    period: "2026年2月",
    status: "pending",
    createdAt: "2026-02-10",
  },
  {
    id: "exp-005",
    projectId: "proj-003",
    projectName: "ブハラ住居棟 B棟",
    type: "real-estate",
    category: "土地代",
    amount: 2297700,
    currency: "UZS",
    amountUSD: 180,
    description: "月次土地利用料（GoatRWA分）",
    period: "2026年2月",
    status: "approved",
    createdAt: "2026-02-01",
  },
]

const categoryIcon: Record<string, typeof Wrench> = {
  "修繕費": Wrench,
  "土地代": MapPin,
  "納税額": Receipt,
  "メンテナンス費": Wrench,
}

const statusMap = {
  pending: { label: "承認待ち", className: "bg-chart-3/20 text-chart-3" },
  approved: { label: "承認済", className: "bg-primary/20 text-primary" },
  rejected: { label: "却下", className: "bg-destructive/20 text-destructive" },
}

export default function ExpensesPage() {
  const [open, setOpen] = useState(false)

  const totalExpenses = demoExpenses.filter(e => e.status === "approved").reduce((sum, e) => sum + e.amountUSD, 0)

  return (
    <div className="flex flex-col gap-6">
      <Toaster />
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Oracle: 経費入力</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            修繕費、土地代、現地納税額などの経費を入力します
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              新規経費入力
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-foreground">新規経費入力</DialogTitle>
              <DialogDescription>
                プロジェクトに紐づく経費を入力してください。この数字がスマートコントラクトの配当計算に反映されます。
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label className="text-foreground">対象プロジェクト</Label>
                <Select>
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
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label className="text-foreground">経費カテゴリ</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="選択" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="repair">修繕費</SelectItem>
                      <SelectItem value="land">土地代</SelectItem>
                      <SelectItem value="tax">現地納税額</SelectItem>
                      <SelectItem value="maintenance">メンテナンス費</SelectItem>
                      <SelectItem value="other">その他</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label className="text-foreground">対象期間</Label>
                  <Input placeholder="例: 2026年2月" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="flex flex-col gap-2">
                  <Label className="text-foreground">金額</Label>
                  <Input type="number" placeholder="3187500" />
                </div>
                <div className="flex flex-col gap-2">
                  <Label className="text-foreground">通貨</Label>
                  <Select defaultValue="UZS">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="UZS">UZS</SelectItem>
                      <SelectItem value="USD">USD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label className="text-foreground">USD換算額</Label>
                  <Input type="number" placeholder="250" />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label className="text-foreground">説明・備考</Label>
                <Textarea rows={2} placeholder="経費の詳細..." />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>キャンセル</Button>
              <Button onClick={() => {
                toast.success("経費データを登録しました")
                setOpen(false)
              }}>登録する</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border/50">
          <CardContent className="p-5 flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">今月承認済経費</span>
            <span className="text-2xl font-bold font-mono text-card-foreground">${totalExpenses.toLocaleString()}</span>
            <span className="text-xs text-muted-foreground">全プロジェクト合計</span>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-5 flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">承認待ち件数</span>
            <span className="text-2xl font-bold text-chart-3">
              {demoExpenses.filter(e => e.status === "pending").length}件
            </span>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-5 flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">経費登録件数</span>
            <span className="text-2xl font-bold text-card-foreground">{demoExpenses.length}件</span>
            <span className="text-xs text-muted-foreground">2026年2月分</span>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-card-foreground">経費一覧</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50">
                <TableHead className="text-muted-foreground">プロジェクト</TableHead>
                <TableHead className="text-muted-foreground">カテゴリ</TableHead>
                <TableHead className="text-muted-foreground">期間</TableHead>
                <TableHead className="text-right text-muted-foreground">金額(現地)</TableHead>
                <TableHead className="text-right text-muted-foreground">USD換算</TableHead>
                <TableHead className="text-muted-foreground">説明</TableHead>
                <TableHead className="text-muted-foreground">状態</TableHead>
                <TableHead className="text-muted-foreground">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {demoExpenses.map((expense) => {
                const status = statusMap[expense.status]
                const CatIcon = categoryIcon[expense.category] || Receipt
                return (
                  <TableRow key={expense.id} className="border-border/50">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {expense.type === "real-estate" ? (
                          <Building2 className="h-4 w-4 text-chart-2" />
                        ) : (
                          <Sun className="h-4 w-4 text-chart-3" />
                        )}
                        <span className="text-xs text-card-foreground truncate max-w-[130px]">{expense.projectName}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <CatIcon className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="text-xs text-card-foreground">{expense.category}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-card-foreground">{expense.period}</TableCell>
                    <TableCell className="text-right font-mono text-xs text-card-foreground">
                      {expense.amount.toLocaleString()} {expense.currency}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-semibold text-destructive">
                      -${expense.amountUSD.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">
                      {expense.description}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={status.className + " text-xs"}>
                        {status.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {expense.status === "pending" && (
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="default"
                            className="h-7 text-xs"
                            onClick={() => toast.success("経費を承認しました")}
                          >
                            承認
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs"
                            onClick={() => toast.error("経費を却下しました")}
                          >
                            却下
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
