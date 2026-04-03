"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"

export default function PropertyWizardPage() {
  const [step, setStep] = useState(1)

  const saveDraft = () => {
    toast.success("ドラフトを保存しました（DB: status DRAFT）")
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">マルチステップ作成</h1>
        <p className="text-sm text-muted-foreground">レビュー後に Mint &amp; 一次販売を実行。フェーズは親プロジェクトに紐付け可能。</p>
      </div>
      <Tabs value={String(step)} onValueChange={(v) => setStep(Number(v))}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="1">基本</TabsTrigger>
          <TabsTrigger value="2">財務</TabsTrigger>
          <TabsTrigger value="3">法務・メディア</TabsTrigger>
        </TabsList>
        <TabsContent value="1">
          <Card>
            <CardHeader>
              <CardTitle>Step 1 — 基本情報</CardTitle>
              <CardDescription>名称・タイプ・ロケーション</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              <div className="grid gap-2">
                <Label>プロジェクト名</Label>
                <Input placeholder="例: Solar Plant Phase-2" />
              </div>
              <div className="grid gap-2">
                <Label>親プロジェクト ID（任意）</Label>
                <Input placeholder="既存DBのUUID" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="2">
          <Card>
            <CardHeader>
              <CardTitle>Step 2 — 財務</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              <div className="grid gap-2">
                <Label>総額 USD</Label>
                <Input type="number" />
              </div>
              <div className="grid gap-2">
                <Label>目標 IRR %</Label>
                <Input type="number" step="0.1" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="3">
          <Card>
            <CardHeader>
              <CardTitle>Step 3 — 法務・メディア</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              <div className="grid gap-2">
                <Label>Prospectus / 図面（IPFS）</Label>
                <Input type="file" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      <div className="flex gap-2">
        <Button variant="outline" onClick={saveDraft}>
          ドラフト保存
        </Button>
        <Button className="bg-primary">最終レビューへ</Button>
      </div>
    </div>
  )
}
