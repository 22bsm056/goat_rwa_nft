"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Vote, Clock, CheckCircle2, XCircle, AlertCircle } from "lucide-react"
import { demoProposals } from "@/lib/demo-data"

const statusConfig = {
  active: { label: "投票中", icon: Clock, className: "bg-chart-2/20 text-chart-2" },
  passed: { label: "可決", icon: CheckCircle2, className: "bg-primary/20 text-primary" },
  rejected: { label: "否決", icon: XCircle, className: "bg-destructive/20 text-destructive" },
  pending: { label: "投票前", icon: AlertCircle, className: "bg-muted text-muted-foreground" },
}

export default function GovernancePage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-foreground">ガバナンス / DAO投票</h1>
        <p className="text-sm text-muted-foreground">NFT/Goat Token保有量に応じた投票権で提案に参加できます</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border/50">
          <CardContent className="p-5 flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">アクティブ提案</span>
            <span className="text-2xl font-bold text-card-foreground">
              {demoProposals.filter(p => p.status === "active").length}件
            </span>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-5 flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">あなたの投票力</span>
            <span className="text-2xl font-bold text-card-foreground">4.2%</span>
            <span className="text-xs text-muted-foreground">NFT 4枚 + 500 GOAT</span>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-5 flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">SBTステータス</span>
            <span className="text-2xl font-bold text-primary">認証済</span>
            <span className="text-xs text-muted-foreground">Soulbound Token #1042</span>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-4">
        {demoProposals.map((proposal) => {
          const config = statusConfig[proposal.status]
          const StatusIcon = config.icon
          const totalVotes = proposal.votesFor + proposal.votesAgainst
          const forPercent = totalVotes > 0 ? (proposal.votesFor / totalVotes) * 100 : 0
          const participationRate = totalVotes > 0 ? (totalVotes / proposal.totalVoters) * 100 : 0

          return (
            <Card key={proposal.id} className="border-border/50">
              <CardContent className="p-5">
                <div className="flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className={config.className}>
                          <StatusIcon className="mr-1 h-3 w-3" />
                          {config.label}
                        </Badge>
                        <Badge variant="outline" className="border-border/50 text-xs">{proposal.category}</Badge>
                      </div>
                      <h3 className="text-lg font-semibold text-card-foreground">{proposal.title}</h3>
                      <p className="text-sm text-muted-foreground">{proposal.description}</p>
                    </div>
                    {proposal.status === "active" && (
                      <div className="flex gap-2 shrink-0">
                        <Button size="sm" variant="default" className="gap-1">
                          <Vote className="h-3.5 w-3.5" />
                          賛成
                        </Button>
                        <Button size="sm" variant="outline" className="gap-1">
                          反対
                        </Button>
                      </div>
                    )}
                  </div>

                  {totalVotes > 0 && (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>賛成 {proposal.votesFor}票 ({forPercent.toFixed(1)}%)</span>
                        <span>反対 {proposal.votesAgainst}票</span>
                      </div>
                      <div className="flex h-2 overflow-hidden rounded-full bg-muted">
                        <div
                          className="bg-primary rounded-l-full transition-all"
                          style={{ width: `${forPercent}%` }}
                        />
                        <div
                          className="bg-destructive rounded-r-full transition-all"
                          style={{ width: `${100 - forPercent}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>投票率: {participationRate.toFixed(1)}% ({totalVotes}/{proposal.totalVoters})</span>
                        <span>期限: {proposal.deadline}</span>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
