"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type Log = {
  id: string
  address: string
  action: string
  txHash: string | null
  createdAt: string
}

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<Log[]>([])

  useEffect(() => {
    void fetch("/api/admin/audit")
      .then((r) => r.json())
      .then((d) => setLogs(d.logs ?? []))
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">監査ログ</h1>
        <p className="text-sm text-muted-foreground">管理者アクションの記録（拡張: 失敗Txモニタと連携）</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>履歴</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>日時</TableHead>
                <TableHead>ウォレット</TableHead>
                <TableHead>アクション</TableHead>
                <TableHead>Tx</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((l) => (
                <TableRow key={l.id}>
                  <TableCell className="font-mono text-xs">{new Date(l.createdAt).toISOString()}</TableCell>
                  <TableCell className="font-mono text-xs">{l.address}</TableCell>
                  <TableCell>{l.action}</TableCell>
                  <TableCell className="font-mono text-xs">{l.txHash ?? "—"}</TableCell>
                </TableRow>
              ))}
              {logs.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-muted-foreground text-sm">
                    ログがありません
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
