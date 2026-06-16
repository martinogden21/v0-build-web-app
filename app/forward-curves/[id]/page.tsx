"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { AppLayout } from "@/components/app-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ReferenceSelect } from "@/components/ui/reference-select"
import {
  Save,
  X,
  Trash2,
  Table,
  Upload,
  Download,
  FileText,
  TrendingUp,
  Calendar,
  Database,
  Settings,
  Activity,
} from "lucide-react"
import Link from "next/link"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"

const breadcrumbItems: BreadcrumbItem[] = [
  { label: "Forward Curves", href: "/forward-curves" },
  { label: "Curve Detail", href: "/forward-curves/[id]" },
]

const mockCurveData = {
  "ttf-q1-2025": {
    name: "TTF Q1 2025 Forward Curve",
    reference_date: "2024-11-15",
    source_type: "imported" as const,
    generation_method: "" as const,
    source_price_dataset_id: "",
    source_curve_id: "",
    method: "linear",
    tenor_months: 3,
    interpolation: "linear",
    status: "active",
    point_count: 90,
    date_range_start: "2024-12-01",
    date_range_end: "2025-03-31",
  },
  "ttf-full-year-2025": {
    name: "TTF Full Year 2025",
    reference_date: "2024-11-15",
    source_type: "generated" as const,
    generation_method: "from_prices" as const,
    source_price_dataset_id: "historical-2020-2024",
    source_curve_id: "",
    method: "seasonal",
    tenor_months: 12,
    interpolation: "cubic",
    status: "active",
    point_count: 365,
    date_range_start: "2025-01-01",
    date_range_end: "2025-12-31",
  },
  "nbp-q1-2025": {
    name: "NBP Q1 2025 Forward Curve",
    reference_date: "2024-11-15",
    source_type: "imported" as const,
    generation_method: "" as const,
    source_price_dataset_id: "",
    source_curve_id: "",
    method: "linear",
    tenor_months: 3,
    interpolation: "linear",
    status: "active",
    point_count: 90,
    date_range_start: "2024-12-01",
    date_range_end: "2025-03-31",
  },
}

const mockPreviewPoints = [
  { point_date: "2024-12-01", price: 45.5, days_from_ref: 16 },
  { point_date: "2024-12-15", price: 46.2, days_from_ref: 30 },
  { point_date: "2025-01-01", price: 47.8, days_from_ref: 47 },
  { point_date: "2025-01-15", price: 48.1, days_from_ref: 61 },
  { point_date: "2025-02-01", price: 46.9, days_from_ref: 78 },
  { point_date: "2025-02-15", price: 45.7, days_from_ref: 92 },
  { point_date: "2025-03-01", price: 44.2, days_from_ref: 106 },
  { point_date: "2025-03-15", price: 43.5, days_from_ref: 120 },
]

export default function ForwardCurveDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { id } = params
  const isNew = id === "new"

  const contextPath = searchParams.get("contextPath")
  const returnTo = searchParams.get("returnTo")
  const returnLabel = searchParams.get("returnLabel")
  const fieldLabel = searchParams.get("fieldLabel") || "Forward Curve"

  const [formData, setFormData] = useState({
    name: "",
    reference_date: new Date().toISOString().split("T")[0],
    source_type: "imported" as "imported" | "generated",
    generation_method: "" as "" | "from_prices" | "from_curve" | "shape_applied",
    source_price_dataset_id: "",
    source_curve_id: "",
    method: "linear",
    tenor_months: 12,
    interpolation: "linear",
    status: "active",
  })

  const [priceDatasets] = useState<Array<{ value: string; label: string }>>([
    { value: "historical-2020-2024", label: "Historical Spot Prices 2020-2024" },
    { value: "ice-futures-2024", label: "ICE Futures 2024" },
    { value: "bloomberg-feed", label: "Bloomberg Live Feed" },
  ])

  const [forwardCurves] = useState<Array<{ value: string; label: string }>>([
    { value: "ttf-q1-2025", label: "TTF Q1 2025 Forward Curve" },
    { value: "ttf-full-year-2025", label: "TTF Full Year 2025" },
    { value: "nbp-q1-2025", label: "NBP Q1 2025 Forward Curve" },
  ])

  const [pastedData, setPastedData] = useState("")
  const [previewData, setPreviewData] = useState<any[]>([])
  const [stats, setStats] = useState({
    pointCount: 0,
    dateRangeStart: "",
    dateRangeEnd: "",
  })

  useEffect(() => {
    if (!isNew && mockCurveData[id as keyof typeof mockCurveData]) {
      const data = mockCurveData[id as keyof typeof mockCurveData]
      setFormData({
        name: data.name,
        reference_date: data.reference_date,
        source_type: data.source_type,
        generation_method: data.generation_method,
        source_price_dataset_id: data.source_price_dataset_id,
        source_curve_id: data.source_curve_id,
        method: data.method,
        tenor_months: data.tenor_months,
        interpolation: data.interpolation,
        status: data.status,
      })
      setStats({
        pointCount: data.point_count,
        dateRangeStart: data.date_range_start,
        dateRangeEnd: data.date_range_end,
      })
      setPreviewData(mockPreviewPoints)
    }
  }, [id, isNew])

  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async () => {
    if (!formData.name) {
      alert("Please enter a name for the forward curve")
      return
    }

    setIsSaving(true)
    try {
      const url = isNew ? "/api/forward-curves" : `/api/forward-curves/${id}`
      const method = isNew ? "POST" : "PUT"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          reference_date: formData.reference_date,
          source_type: formData.source_type,
          generation_method: formData.generation_method || null,
          source_price_dataset_id: formData.source_price_dataset_id || null,
          source_curve_id: formData.source_curve_id || null,
          method: formData.method,
          tenor_months: formData.tenor_months,
          interpolation: formData.interpolation,
          status: formData.status,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to save forward curve")
      }

      router.push(returnTo || "/forward-curves")
    } catch (error) {
      console.error("[v0] Error saving forward curve:", error)
      alert("Failed to save forward curve. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this forward curve?")) {
      try {
        const response = await fetch(`/api/forward-curves/${id}`, {
          method: "DELETE",
        })

        if (!response.ok) {
          throw new Error("Failed to delete forward curve")
        }

        router.push(returnTo || "/forward-curves")
      } catch (error) {
        console.error("[v0] Error deleting forward curve:", error)
        alert("Failed to delete forward curve. Please try again.")
      }
    }
  }

  const handleCancel = () => {
    if (returnTo) {
      router.push(returnTo)
    } else {
      router.back()
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result as string
      setPastedData(text)
      parseData(text)
    }
    reader.readAsText(file)
  }

  const parseData = (text: string) => {
    const lines = text.trim().split("\n")
    if (lines.length < 2) return

    const headers = lines[0].split(",")
    const data = lines.slice(1).map((line) => {
      const values = line.split(",")
      return {
        point_date: values[0],
        price: Number.parseFloat(values[1]),
      }
    })

    setPreviewData(data.slice(0, 20))
    setStats({
      pointCount: data.length,
      dateRangeStart: data[0]?.point_date || "",
      dateRangeEnd: data[data.length - 1]?.point_date || "",
    })
  }

  const handlePasteData = () => {
    parseData(pastedData)
  }

  const downloadTemplate = (format: "csv" | "json") => {
    const csvTemplate = `point_date,price
2024-12-01,45.50
2025-01-01,46.20
2025-02-01,46.80
2025-03-01,47.10`

    const jsonTemplate = {
      curve_name: "TTF Forward Curve",
      reference_date: "2024-11-15",
      method: "linear",
      interpolation: "linear",
      points: [
        { point_date: "2024-12-01", price: 45.5 },
        { point_date: "2025-01-01", price: 46.2 },
        { point_date: "2025-02-01", price: 46.8 },
        { point_date: "2025-03-01", price: 47.1 },
      ],
    }

    const content = format === "csv" ? csvTemplate : JSON.stringify(jsonTemplate, null, 2)
    const blob = new Blob([content], { type: format === "csv" ? "text/csv" : "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `forward-curve-template.${format}`
    a.click()
    URL.revokeObjectURL(url)
  }

  const viewCollectionUrl =
    contextPath && returnTo
      ? `/forward-curves?contextPath=${encodeURIComponent(contextPath)}&returnTo=${encodeURIComponent(returnTo)}`
      : "/forward-curves"

  return (
    <AppLayout>
      <div className="container mx-auto max-w-5xl p-6 space-y-6">
        <Breadcrumb items={breadcrumbItems} />

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{isNew ? "New Forward Curve" : formData.name}</h1>
            <p className="text-muted-foreground">
              {isNew ? "Create a new forward curve" : "Forward curve details and data"}
            </p>
          </div>
          <div className="flex gap-2">
            <Link href={viewCollectionUrl}>
              <Button variant="outline">
                <Table className="mr-2 h-4 w-4" />
                View Collection
              </Button>
            </Link>
            <Button variant="outline" onClick={handleCancel}>
              <X className="mr-2 h-4 w-4" />
              Cancel
            </Button>
            {!isNew && (
              <Button variant="destructive" onClick={handleDelete}>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            )}
            <Button onClick={handleSave} disabled={isSaving}>
              <Save className="mr-2 h-4 w-4" />
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>

        <Card className="p-6">
          <div className="space-y-1">
            {/* Name */}
            <div className="grid grid-cols-[200px_1fr] gap-4 py-3 border-b items-center">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <FileText className="h-4 w-4" />
                Name
              </div>
              <div className="text-sm">
                {isNew ? (
                  <Input
                    placeholder="e.g., TTF Q1 2025 Forward Curve"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                ) : (
                  <span className="font-medium">{formData.name || "Empty"}</span>
                )}
              </div>
            </div>

            {/* Reference Date */}
            <div className="grid grid-cols-[200px_1fr] gap-4 py-3 border-b items-center">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Calendar className="h-4 w-4" />
                As-of Date
              </div>
              <div className="text-sm">
                {isNew ? (
                  <Input
                    type="date"
                    value={formData.reference_date}
                    onChange={(e) => setFormData({ ...formData, reference_date: e.target.value })}
                  />
                ) : (
                  <span>{formData.reference_date}</span>
                )}
              </div>
            </div>

            {/* Source Type */}
            <div className="grid grid-cols-[200px_1fr] gap-4 py-3 border-b items-center">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Database className="h-4 w-4" />
                Source Type
              </div>
              <div className="text-sm">
                {isNew ? (
                  <Select
                    value={formData.source_type}
                    onValueChange={(value: "imported" | "generated") => {
                      setFormData({
                        ...formData,
                        source_type: value,
                        generation_method: value === "imported" ? "" : formData.generation_method,
                        source_price_dataset_id: value === "imported" ? "" : formData.source_price_dataset_id,
                        source_curve_id: value === "imported" ? "" : formData.source_curve_id,
                      })
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="imported">Import from File</SelectItem>
                      <SelectItem value="generated">Generate from Method</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge variant={formData.source_type === "imported" ? "secondary" : "default"}>
                    {formData.source_type === "imported" ? "Imported" : "Generated"}
                  </Badge>
                )}
              </div>
            </div>

            {/* Generation Method (only if generated) */}
            {formData.source_type === "generated" && (
              <div className="grid grid-cols-[200px_1fr] gap-4 py-3 border-b items-center">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Settings className="h-4 w-4" />
                  Generation Method
                </div>
                <div className="text-sm">
                  {isNew ? (
                    <Select
                      value={formData.generation_method}
                      onValueChange={(value: "from_prices" | "from_curve" | "shape_applied") =>
                        setFormData({ ...formData, generation_method: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select method..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="from_prices">From Price Data</SelectItem>
                        <SelectItem value="from_curve">From Another Curve</SelectItem>
                        <SelectItem value="shape_applied">Apply Shape/Pattern</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <span className="capitalize">{formData.generation_method.replace(/_/g, " ")}</span>
                  )}
                </div>
              </div>
            )}

            {/* Source Price Dataset (only if from_prices) */}
            {formData.source_type === "generated" && formData.generation_method === "from_prices" && (
              <div className="grid grid-cols-[200px_1fr] gap-4 py-3 border-b items-center">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Database className="h-4 w-4" />
                  Source Price Dataset
                </div>
                <div className="text-sm">
                  {isNew ? (
                    <ReferenceSelect
                      referenceType="price-dataset"
                      value={formData.source_price_dataset_id}
                      onValueChange={(value) => setFormData({ ...formData, source_price_dataset_id: value })}
                      options={priceDatasets}
                      placeholder="Select price dataset..."
                      contextPath={contextPath || ""}
                      returnTo={`/forward-curves/${id}`}
                    />
                  ) : (
                    <Link
                      href={`/price-datasets/${formData.source_price_dataset_id}`}
                      className="text-primary hover:underline"
                    >
                      {priceDatasets.find((d) => d.value === formData.source_price_dataset_id)?.label ||
                        formData.source_price_dataset_id}
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* Source Curve (only if from_curve) */}
            {formData.source_type === "generated" && formData.generation_method === "from_curve" && (
              <div className="grid grid-cols-[200px_1fr] gap-4 py-3 border-b items-center">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <TrendingUp className="h-4 w-4" />
                  Source Curve
                </div>
                <div className="text-sm">
                  {isNew ? (
                    <ReferenceSelect
                      referenceType="forward-curve"
                      value={formData.source_curve_id}
                      onValueChange={(value) => setFormData({ ...formData, source_curve_id: value })}
                      options={forwardCurves.filter((c) => c.value !== id)}
                      placeholder="Select source curve..."
                      contextPath={contextPath || ""}
                      returnTo={`/forward-curves/${id}`}
                    />
                  ) : (
                    <Link href={`/forward-curves/${formData.source_curve_id}`} className="text-primary hover:underline">
                      {forwardCurves.find((c) => c.value === formData.source_curve_id)?.label ||
                        formData.source_curve_id}
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* Method */}
            <div className="grid grid-cols-[200px_1fr] gap-4 py-3 border-b items-center">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Settings className="h-4 w-4" />
                Method
              </div>
              <div className="text-sm">
                {isNew ? (
                  <Select
                    value={formData.method}
                    onValueChange={(value) => setFormData({ ...formData, method: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="flat">Flat</SelectItem>
                      <SelectItem value="linear">Linear</SelectItem>
                      <SelectItem value="seasonal">Seasonal</SelectItem>
                      <SelectItem value="market_quotes">Market Quotes</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <span className="capitalize">{formData.method}</span>
                )}
              </div>
            </div>

            {/* Tenor */}
            <div className="grid grid-cols-[200px_1fr] gap-4 py-3 border-b items-center">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Calendar className="h-4 w-4" />
                Tenor (Months)
              </div>
              <div className="text-sm">
                {isNew ? (
                  <Input
                    type="number"
                    min="1"
                    max="60"
                    value={formData.tenor_months}
                    onChange={(e) => setFormData({ ...formData, tenor_months: Number.parseInt(e.target.value) })}
                  />
                ) : (
                  <span>{formData.tenor_months} months</span>
                )}
              </div>
            </div>

            {/* Interpolation */}
            <div className="grid grid-cols-[200px_1fr] gap-4 py-3 border-b items-center">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <TrendingUp className="h-4 w-4" />
                Interpolation
              </div>
              <div className="text-sm">
                {isNew ? (
                  <Select
                    value={formData.interpolation}
                    onValueChange={(value) => setFormData({ ...formData, interpolation: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="linear">Linear</SelectItem>
                      <SelectItem value="cubic">Cubic</SelectItem>
                      <SelectItem value="spline">Spline</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <span className="capitalize">{formData.interpolation}</span>
                )}
              </div>
            </div>

            {/* Status */}
            <div className="grid grid-cols-[200px_1fr] gap-4 py-3 items-center">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Activity className="h-4 w-4" />
                Status
              </div>
              <div className="text-sm">
                {isNew ? (
                  <Select
                    value={formData.status}
                    onValueChange={(value) => setFormData({ ...formData, status: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge variant={formData.status === "active" ? "default" : "secondary"}>{formData.status}</Badge>
                )}
              </div>
            </div>

            {/* Data Stats (only if not new) */}
            {!isNew && stats.pointCount > 0 && (
              <>
                <div className="grid grid-cols-[200px_1fr] gap-4 py-3 border-t items-center">
                  <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    <Database className="h-4 w-4" />
                    Point Count
                  </div>
                  <div className="text-sm">
                    <span>{stats.pointCount} points</span>
                  </div>
                </div>

                <div className="grid grid-cols-[200px_1fr] gap-4 py-3 items-center">
                  <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    Date Range
                  </div>
                  <div className="text-sm">
                    <span>
                      {stats.dateRangeStart} to {stats.dateRangeEnd}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        </Card>

        {formData.source_type === "imported" && (
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Import Curve Data</h3>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => downloadTemplate("csv")}>
                  <Download className="mr-2 h-4 w-4" />
                  Download CSV Template
                </Button>
                <Button variant="outline" size="sm" onClick={() => downloadTemplate("json")}>
                  <Download className="mr-2 h-4 w-4" />
                  Download JSON Template
                </Button>
              </div>

              <div className="border-2 border-dashed rounded-lg p-8 text-center">
                <input
                  type="file"
                  accept=".csv,.json"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-sm font-medium">Drag & drop file here or click to browse</p>
                  <p className="text-xs text-muted-foreground mt-1">Supports: CSV, JSON</p>
                </label>
              </div>

              <div className="space-y-2">
                <Label htmlFor="paste-data">Or paste data directly:</Label>
                <Textarea
                  id="paste-data"
                  placeholder="point_date,price&#10;2024-12-01,45.50&#10;2025-01-01,46.20&#10;2025-02-01,46.80"
                  value={pastedData}
                  onChange={(e) => setPastedData(e.target.value)}
                  rows={6}
                  className="font-mono text-sm"
                />
                <Button onClick={handlePasteData} size="sm">
                  <FileText className="mr-2 h-4 w-4" />
                  Validate & Import
                </Button>
              </div>
            </div>
          </Card>
        )}

        {formData.source_type === "generated" && formData.generation_method && (
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Generation Preview</h3>
            <div className="space-y-4">
              <div className="bg-muted p-4 rounded-lg">
                <p className="text-sm text-muted-foreground mb-2">
                  {formData.generation_method === "from_prices" &&
                    "Curve will be generated from selected price dataset"}
                  {formData.generation_method === "from_curve" && "Curve will be derived from selected source curve"}
                  {formData.generation_method === "shape_applied" &&
                    "Curve will be generated using shape/pattern parameters"}
                </p>
                <Button size="sm">
                  <TrendingUp className="mr-2 h-4 w-4" />
                  Generate Curve
                </Button>
              </div>
            </div>
          </Card>
        )}

        {previewData.length > 0 && (
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold">Curve Data Preview</h3>
                <p className="text-sm text-muted-foreground">
                  {stats.pointCount} points | {stats.dateRangeStart} to {stats.dateRangeEnd}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <TrendingUp className="mr-2 h-4 w-4" />
                  View Chart
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
              </div>
            </div>

            <div className="border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-4 py-2 text-left text-sm font-medium">Date</th>
                    <th className="px-4 py-2 text-left text-sm font-medium">Price</th>
                    <th className="px-4 py-2 text-left text-sm font-medium">Days from Ref</th>
                  </tr>
                </thead>
                <tbody>
                  {previewData.map((row, index) => (
                    <tr key={index} className="border-t">
                      <td className="px-4 py-2 text-sm">{row.point_date}</td>
                      <td className="px-4 py-2 text-sm">{row.price?.toFixed(2)}</td>
                      <td className="px-4 py-2 text-sm">{row.days_from_ref || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </AppLayout>
  )
}
