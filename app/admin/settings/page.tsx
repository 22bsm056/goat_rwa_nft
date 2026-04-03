"use client"

import { useEffect, useState } from "react"
import { useWallet } from "@/lib/wallet-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

export default function AdminSettingsPage() {
  const { address } = useWallet()
  const [mgmt, setMgmt] = useState(10)
  const [saas, setSaas] = useState(5)
  const [tax, setTax] = useState(0)
  const [treasury, setTreasury] = useState("")

  useEffect(() => {
    void fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          setMgmt(d.settings.managementFeePct)
          setSaas(d.settings.saasFeePct)
          setTax(d.settings.taxRatePct)
          setTreasury(d.settings.treasuryAddress ?? "")
        }
      })
  }, [])

  const save = async () => {
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        managementFeePct: mgmt,
        saasFeePct: saas,
        taxRatePct: tax,
        treasuryAddress: treasury || null,
      }),
    })
    if (!res.ok) toast.error("保存に失敗（管理者認証が必要な場合があります）")
    else toast.success("保存しました")
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">プロトコル設定</h1>
        <p className="text-sm text-muted-foreground">オフチェーンOracle計算に使用。Treasury は GoatMarketplace.setTreasury と同期してください。</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>手数料・税率</CardTitle>
          <CardDescription>Management / SaaS / Tax（%）</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label>Management %</Label>
            <Input type="number" value={mgmt} onChange={(e) => setMgmt(Number(e.target.value))} />
          </div>
          <div className="grid gap-2">
            <Label>SaaS %</Label>
            <Input type="number" value={saas} onChange={(e) => setSaas(Number(e.target.value))} />
          </div>
          <div className="grid gap-2">
            <Label>Tax %</Label>
            <Input type="number" value={tax} onChange={(e) => setTax(Number(e.target.value))} />
          </div>
          <div className="grid gap-2">
            <Label>Treasury（マルチシグ）</Label>
            <Input value={treasury} onChange={(e) => setTreasury(e.target.value)} placeholder="0x…" />
          </div>
          <Button className="w-fit bg-primary" onClick={() => void save()}>
            保存
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
