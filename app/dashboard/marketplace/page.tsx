"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Building2, MapPin, Sun } from "lucide-react"
import { MarketplaceBuyDialog } from "@/components/marketplace-buy-dialog"

type PropertyRow = {
  id: string
  name: string
  type: string
  location: string
  totalValuationUsd: number
  nftTotalSupply: number
  monthlyReturnPct: number | null
  currentSupplySold: number
  chainPropertyId: number | null
}

export default function MarketplacePage() {
  const [rows, setRows] = useState<PropertyRow[]>([])
  const [loading, setLoading] = useState(true)
  const [buy, setBuy] = useState<{ id: number; name: string } | null>(null)

  useEffect(() => {
    void fetch("/api/properties")
      .then((r) => r.json())
      .then((d) => setRows(d.properties ?? []))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">マーケットプレイス</h1>
        <p className="text-sm text-muted-foreground">RWA NFTの新規購入（一次販売）— DBとオンチェーンで同期</p>
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">全て</TabsTrigger>
          <TabsTrigger value="real-estate">不動産</TabsTrigger>
          <TabsTrigger value="solar">太陽光</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {loading ? (
              <p className="text-sm text-muted-foreground">読み込み中…</p>
            ) : (
              rows.map((p) => <ProjectCard key={p.id} project={p} onBuy={() => setBuy({ id: p.chainPropertyId ?? 1, name: p.name })} />)
            )}
          </div>
        </TabsContent>
        <TabsContent value="real-estate" className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {rows
              .filter((p) => p.type === "REAL_ESTATE")
              .map((p) => (
                <ProjectCard key={p.id} project={p} onBuy={() => setBuy({ id: p.chainPropertyId ?? 1, name: p.name })} />
              ))}
          </div>
        </TabsContent>
        <TabsContent value="solar" className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {rows
              .filter((p) => p.type === "SOLAR")
              .map((p) => (
                <ProjectCard key={p.id} project={p} onBuy={() => setBuy({ id: p.chainPropertyId ?? 1, name: p.name })} />
              ))}
          </div>
        </TabsContent>
      </Tabs>

      {buy && (
        <MarketplaceBuyDialog open={!!buy} onOpenChange={() => setBuy(null)} propertyId={buy.id} name={buy.name} />
      )}
    </div>
  )
}

function ProjectCard({ project, onBuy }: { project: PropertyRow; onBuy: () => void }) {
  const soldPercent =
    project.nftTotalSupply > 0
      ? Math.min(100, (project.currentSupplySold / project.nftTotalSupply) * 100)
      : 0

  const isSolar = project.type === "SOLAR"

  return (
    <Card className="border-border/60 overflow-hidden shadow-sm transition-shadow hover:shadow-md">
      <div className="relative h-40 bg-gradient-to-br from-muted to-secondary flex items-center justify-center">
        {isSolar ? (
          <Sun className="h-16 w-16 text-muted-foreground/30" />
        ) : (
          <Building2 className="h-16 w-16 text-muted-foreground/30" />
        )}
        <Badge className="absolute top-3 right-3 bg-primary/90 text-primary-foreground">一次販売</Badge>
      </div>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs border-border/50">
            {isSolar ? "太陽光" : "不動産"}
          </Badge>
        </div>
        <CardTitle className="text-lg text-card-foreground">{project.name}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3" />
          {project.location}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-muted-foreground">総額</span>
            <span className="text-sm font-semibold font-mono text-card-foreground">
              ${project.totalValuationUsd.toLocaleString()}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-muted-foreground">NFT発行数</span>
            <span className="text-sm font-semibold text-card-foreground">{project.nftTotalSupply}枚</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-muted-foreground">月次収益（目安）</span>
            <span className="text-sm font-semibold font-mono text-primary">
              {project.monthlyReturnPct != null ? `${project.monthlyReturnPct.toFixed(2)}%` : "—"}
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>販売進捗</span>
            <span>{soldPercent.toFixed(0)}%</span>
          </div>
          <Progress value={soldPercent} className="h-1.5" />
        </div>
        <Button className="w-full mt-1" onClick={onBuy}>
          今すぐ購入
        </Button>
      </CardContent>
    </Card>
  )
}
