"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"

export default function NewGovernanceProposalPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">新規提案</h1>
        <p className="text-sm text-muted-foreground">GoatGovernance.createProposal — 任意で実行ペイロード（calldata）を添付</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>提案内容</CardTitle>
          <CardDescription>締切は UNIX 時刻で指定</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label>タイトル / 概要</Label>
            <Input placeholder="修繕積立の引き上げ" />
          </div>
          <div className="grid gap-2">
            <Label>詳細</Label>
            <Textarea rows={5} placeholder="200USDT → 350USDT に変更する理由…" />
          </div>
          <div className="grid gap-2">
            <Label>投票締切（例: 7日後）</Label>
            <Input type="datetime-local" />
          </div>
          <div className="grid gap-2">
            <Label>実行コントラクト（任意）</Label>
            <Input placeholder="0x… target" />
          </div>
          <div className="grid gap-2">
            <Label>calldata（hex、任意）</Label>
            <Input placeholder="0x" />
          </div>
          <Button className="bg-primary w-fit" onClick={() => toast.message("createProposal(description, deadline, target, payload)")}>
            オンチェーンに作成
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
