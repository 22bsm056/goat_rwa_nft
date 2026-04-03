"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"

const schema = z.object({
  name: z.string().min(2),
  type: z.enum(["REAL_ESTATE", "SOLAR"]),
  location: z.string().min(2),
  totalValuationUsd: z.coerce.number().positive(),
  nftTotalSupply: z.coerce.number().int().positive(),
  yieldTargetPct: z.coerce.number().optional(),
})

type FormValues = z.infer<typeof schema>

export default function NewPropertyPage() {
  const [file, setFile] = useState<File | null>(null)
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { type: "REAL_ESTATE", name: "", location: "", totalValuationUsd: 100000, nftTotalSupply: 100 },
  })

  const onSubmit = async (data: FormValues) => {
    toast.info("IPFSへメタデータをアップロードし、ウォレットで mintPropertyNFT → listProperty を実行してください（本番は統合フロー）。")
    console.log(data, file)
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">物件・NFTオンボード</h1>
        <p className="text-sm text-muted-foreground">メタデータと画像をIPFSに載せ、オンチェーンでミント・一次販売を開始します。</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>基本情報</CardTitle>
          <CardDescription>Property Name / Type / Location / Valuation / Supply</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid gap-2">
              <Label>物件名</Label>
              <Input {...form.register("name")} />
            </div>
            <div className="grid gap-2">
              <Label>タイプ</Label>
              <Select value={form.watch("type")} onValueChange={(v) => form.setValue("type", v as "REAL_ESTATE" | "SOLAR")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="REAL_ESTATE">不動産</SelectItem>
                  <SelectItem value="SOLAR">太陽光</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>所在地</Label>
              <Input {...form.register("location")} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>評価総額 (USD)</Label>
                <Input type="number" {...form.register("totalValuationUsd")} />
              </div>
              <div className="grid gap-2">
                <Label>NFT総供給</Label>
                <Input type="number" {...form.register("nftTotalSupply")} />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>目標利回り (%)</Label>
              <Input type="number" step="0.1" {...form.register("yieldTargetPct")} />
            </div>
            <div className="grid gap-2">
              <Label>画像 / 資料</Label>
              <Input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            </div>
            <Button type="submit" className="w-full sm:w-auto bg-primary">
              Mint &amp; List（ガイド）
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
