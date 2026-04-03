"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Upload, FileText, Image, Plus, Download, Eye, Trash2, AlertCircle, Building2, Sun } from "lucide-react"
import { demoProjects, demoDocuments } from "@/lib/demo-data"
import { Toaster } from "@/components/ui/sonner"
import { toast } from "sonner"

const categoryOptions = {
  "real-estate": [
    "賃貸借契約書",
    "家賃送金明細",
    "納税証明書",
    "修繕報告書",
  ],
  solar: [
    "売電明細",
    "検針票",
    "メンテナンス完了報告",
  ],
}

export default function OracleDocumentsPage() {
  const [open, setOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("")
  const [fileName, setFileName] = useState("")

  const selectedProjectData = demoProjects.find(p => p.id === selectedProject)
  const categories = selectedProjectData
    ? categoryOptions[selectedProjectData.type] || []
    : []

  const handleUpload = () => {
    toast.success("資料をアップロードしました", {
      description: `${selectedCategory} - ${fileName || "document.pdf"}`,
    })
    setOpen(false)
    setSelectedProject("")
    setSelectedCategory("")
    setFileName("")
  }

  const handleDelete = (docName: string) => {
    toast.success("資料を削除しました", { description: docName })
  }

  const projectDocCounts = demoProjects.reduce((acc, project) => {
    acc[project.id] = demoDocuments.filter(d => d.projectId === project.id).length
    return acc
  }, {} as Record<string, number>)

  return (
    <div className="flex flex-col gap-6">
      <Toaster />
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Oracle: 資料管理</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            プロジェクト毎の証拠書類（PDF/画像）をアップロード・管理します
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              新規アップロード
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-foreground">資料アップロード</DialogTitle>
              <DialogDescription>
                プロジェクトに紐付く証拠書類をアップロードします。PDF・画像ファイルに対応。
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label className="text-foreground">対象プロジェクト</Label>
                <Select value={selectedProject} onValueChange={(v) => { setSelectedProject(v); setSelectedCategory("") }}>
                  <SelectTrigger>
                    <SelectValue placeholder="プロジェクトを選択" />
                  </SelectTrigger>
                  <SelectContent>
                    {demoProjects.filter(p => p.status !== "pending").map(p => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2">
                <Label className="text-foreground">資料カテゴリ</Label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory} disabled={!selectedProject}>
                  <SelectTrigger>
                    <SelectValue placeholder="カテゴリを選択" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2">
                <Label className="text-foreground">ファイル選択</Label>
                <div className="border-2 border-dashed border-border rounded-lg p-8 flex flex-col items-center gap-3 bg-muted/30">
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground text-center">
                    ファイルをドラッグ&ドロップ
                    <br />
                    または
                  </p>
                  <Button variant="outline" size="sm" onClick={() => setFileName("sample_document.pdf")}>
                    ファイルを選択
                  </Button>
                  {fileName && (
                    <Badge variant="secondary" className="mt-2 gap-1">
                      <FileText className="h-3 w-3" />
                      {fileName}
                    </Badge>
                  )}
                  <p className="text-xs text-muted-foreground">
                    対応形式: PDF, JPG, PNG (最大 10MB)
                  </p>
                </div>
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>キャンセル</Button>
              <Button onClick={handleUpload} disabled={!selectedProject || !selectedCategory}>
                <Upload className="h-4 w-4 mr-2" />
                アップロード
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium text-card-foreground">資料管理について</span>
            <span className="text-xs text-muted-foreground leading-relaxed">
              アップロードされた資料は投資家の透明性レポートに反映されます。
              不動産: 賃貸借契約書、家賃送金明細、納税証明書、修繕報告書。
              太陽光: 売電明細、検針票、メンテナンス完了報告。
              全ての資料はブロックチェーン上にハッシュが記録され、改竄を防止します。
            </span>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border/50">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-card-foreground">{demoDocuments.length}</p>
              <p className="text-xs text-muted-foreground">総資料数</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-2/10">
              <Building2 className="h-5 w-5 text-chart-2" />
            </div>
            <div>
              <p className="text-2xl font-bold text-card-foreground">
                {demoDocuments.filter(d => {
                  const proj = demoProjects.find(p => p.id === d.projectId)
                  return proj?.type === "real-estate"
                }).length}
              </p>
              <p className="text-xs text-muted-foreground">不動産関連</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-3/10">
              <Sun className="h-5 w-5 text-chart-3" />
            </div>
            <div>
              <p className="text-2xl font-bold text-card-foreground">
                {demoDocuments.filter(d => {
                  const proj = demoProjects.find(p => p.id === d.projectId)
                  return proj?.type === "solar"
                }).length}
              </p>
              <p className="text-xs text-muted-foreground">太陽光関連</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">全て ({demoDocuments.length})</TabsTrigger>
          {demoProjects.filter(p => p.status !== "pending").map(proj => (
            <TabsTrigger key={proj.id} value={proj.id}>
              {proj.name.split(" ")[0]} ({projectDocCounts[proj.id] || 0})
            </TabsTrigger>
          ))}
        </TabsList>

        {["all", ...demoProjects.filter(p => p.status !== "pending").map(p => p.id)].map(tab => (
          <TabsContent key={tab} value={tab} className="mt-4">
            <Card className="border-border/50">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border/50">
                      <TableHead className="text-muted-foreground">プロジェクト</TableHead>
                      <TableHead className="text-muted-foreground">カテゴリ</TableHead>
                      <TableHead className="text-muted-foreground">ファイル名</TableHead>
                      <TableHead className="text-muted-foreground">種別</TableHead>
                      <TableHead className="text-muted-foreground">アップロード日</TableHead>
                      <TableHead className="text-muted-foreground">アップロード者</TableHead>
                      <TableHead className="text-muted-foreground">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {demoDocuments
                      .filter(d => tab === "all" || d.projectId === tab)
                      .map((doc) => {
                        const proj = demoProjects.find(p => p.id === doc.projectId)
                        return (
                          <TableRow key={doc.id} className="border-border/50">
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {proj?.type === "solar" ? (
                                  <Sun className="h-4 w-4 text-chart-3" />
                                ) : (
                                  <Building2 className="h-4 w-4 text-chart-2" />
                                )}
                                <span className="text-xs text-card-foreground truncate max-w-[160px]">{doc.projectName}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="text-xs border-border/50">
                                {doc.category}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1.5">
                                {doc.fileType === "pdf" ? (
                                  <FileText className="h-3.5 w-3.5 text-destructive" />
                                ) : (
                                  <Image className="h-3.5 w-3.5 text-chart-2" />
                                )}
                                <span className="text-xs font-mono text-card-foreground">{doc.fileName}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary" className="text-xs">
                                {doc.fileType === "pdf" ? "PDF" : "画像"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-xs text-card-foreground">{doc.uploadedAt}</TableCell>
                            <TableCell className="text-xs text-muted-foreground">{doc.uploadedBy}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                                  <Eye className="h-3.5 w-3.5" />
                                  <span className="sr-only">プレビュー</span>
                                </Button>
                                <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                                  <Download className="h-3.5 w-3.5" />
                                  <span className="sr-only">ダウンロード</span>
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                                  onClick={() => handleDelete(doc.fileName)}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  <span className="sr-only">削除</span>
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
