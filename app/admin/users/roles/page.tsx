"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

export default function AdminRolesPage() {
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">管理者ロール</h1>
        <p className="text-sm text-muted-foreground">
          <code className="text-xs bg-muted px-1 py-0.5 rounded">grantRole</code> で ORACLE / ADMIN を付与（DividendVault,
          GoatRWANFT）。
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>アドレス追加</CardTitle>
          <CardDescription>接続ウォレットからトランザクションを送信する運用を想定</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label>ウォレット</Label>
            <Input placeholder="0x…" />
          </div>
          <Button
            className="bg-primary"
            onClick={() => toast.message("wagmi writeContract: grantRole(ORACLE_ROLE, address) をバインドしてください")}
          >
            Oracle を付与
          </Button>
          <Button
            variant="outline"
            onClick={() => toast.message("grantRole(ADMIN_ROLE, address) on GoatRWANFT / Marketplace")}
          >
            Admin を付与
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
