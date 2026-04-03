"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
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
import { Building2, Sun, Plus, MapPin, Settings } from "lucide-react"
import { demoProjects } from "@/lib/demo-data"

const statusMap = {
  active: { label: "稼働中", className: "bg-primary/20 text-primary" },
  pending: { label: "準備中", className: "bg-chart-3/20 text-chart-3" },
  completed: { label: "完了", className: "bg-muted text-muted-foreground" },
}

export default function PropertiesPage() {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-foreground">物件・NFT管理</h1>
          <p className="text-sm text-muted-foreground">新規物件登録・NFTミント設定・販売ステータス管理</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              新規物件登録
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-foreground">新規物件登録</DialogTitle>
              <DialogDescription>NFTミント設定を含む新規プロジェクトを登録します</DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="name" className="text-foreground">物件名</Label>
                <Input id="name" placeholder="例: タシケント市中心部マンション C棟" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="type" className="text-foreground">タイプ</Label>
                  <Select>
                    <SelectTrigger id="type">
                      <SelectValue placeholder="選択" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="real-estate">不動産</SelectItem>
                      <SelectItem value="solar">太陽光</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="location" className="text-foreground">所在地</Label>
                  <Input id="location" placeholder="例: タシケント市" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="value" className="text-foreground">総額 (USD)</Label>
                  <Input id="value" type="number" placeholder="450000" />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="nftCount" className="text-foreground">NFT発行数</Label>
                  <Input id="nftCount" type="number" placeholder="100" />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="description" className="text-foreground">説明</Label>
                <Textarea id="description" rows={3} placeholder="物件の詳細説明..." />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>キャンセル</Button>
              <Button onClick={() => setOpen(false)}>登録・ミント開始</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-card-foreground">登録物件一覧</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-border/50">
                <TableHead className="text-muted-foreground">物件名</TableHead>
                <TableHead className="text-muted-foreground">タイプ</TableHead>
                <TableHead className="text-muted-foreground">所在地</TableHead>
                <TableHead className="text-right text-muted-foreground">総額 (USD)</TableHead>
                <TableHead className="text-right text-muted-foreground">NFT数</TableHead>
                <TableHead className="text-right text-muted-foreground">月次収益</TableHead>
                <TableHead className="text-muted-foreground">ステータス</TableHead>
                <TableHead className="text-muted-foreground">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {demoProjects.map((project) => {
                const status = statusMap[project.status]
                return (
                  <TableRow key={project.id} className="border-border/50">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted">
                          {project.type === "real-estate" ? (
                            <Building2 className="h-4 w-4 text-chart-2" />
                          ) : (
                            <Sun className="h-4 w-4 text-chart-3" />
                          )}
                        </div>
                        <span className="text-sm font-medium text-card-foreground">{project.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-border/50 text-xs">
                        {project.type === "real-estate" ? "不動産" : "太陽光"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {project.location}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm text-card-foreground">
                      ${project.totalValue.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right text-sm text-card-foreground">
                      {project.nftCount}枚
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm text-primary">
                      ${project.monthlyRevenue.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={status.className}>
                        {status.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <Settings className="h-4 w-4" />
                        <span className="sr-only">設定</span>
                      </Button>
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
