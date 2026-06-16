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
import { Save, X, Trash2, Table, Upload, Download, FileText, TrendingUp } from "lucide-react"
import Link from "next/link"
import { Textarea } from "@/components/ui/textarea"

const breadcrumbItems: BreadcrumbItem[] = [
  { label: "Forward Curves", href: "/forward-curves" },
  { label: "Curve Detail", href: "/forward-curves/[id]" },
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

  const [priceDatasets, setPriceDatasets] = useState<Array<{ value: string; label: string }>>([])
  const [forwardCurves, setForwardCurves] = useState<Array<{ value: string; label: string }>>([])

  const [pastedData, setPastedData] = useState("")
  const [previewData, setPreviewData] = useState<any[]>([])
  const [stats, setStats] = useState({
    pointCount: 0,
    dateRangeStart: "",
    dateRangeEnd: "",
  })

  useEffect(() => {
    fetch("/api/price-datasets")
      .then((res) => res.json())
      .then((response) => {
        const datasets = response.data || []
        setPriceDatasets(datasets.map((d: any) => ({ value: d.dataset_id, label: d.name })))
      })
      .catch((error) => console.error("[v0] Error loading price datasets:", error))

    fetch("/api/forward-curves")
      .then((res) => res.json())
      .then((response) => {
        const curves = response.data || []
        setForwardCurves(curves.map((c: any) => ({ value: c.curve_id, label: c.name })))
      })
      .catch((error) => console.error("[v0] Error loading forward curves:", error))
  }, [])

  useEffect(() => {
    if (!isNew) {
      fetch(`/api/forward-curves/${id}`)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`)
          return res.json()
        })
        .then((response) => {
          const data = response.data
          setFormData({
            name: data.name || "",
            reference_date: data.reference_date || new Date().toISOString().split("T")[0],
            source_type: data.source_type || "imported",
            generation_method: data.generation_method || "",
            source_price_dataset_id: data.source_price_dataset_id || "",
            source_curve_id: data.source_curve_id || "",
            method: data.method || "linear",
            tenor_months: data.tenor_months || 12,
            interpolation: data.interpolation || "linear",
            status: data.status || "active",
          })
          setStats({
            pointCount: data.point_count || 0,
            dateRangeStart: data.date_range_start || "",
            dateRangeEnd: data.date_range_end || "",
          })
          // Load preview data
          return fetch(`/api/forward-curves/${id}/points?limit=20`)
        })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`)
          return res.json()
        })
        .then((response) => {
          setPreviewData(response.data || [])
        })
        .catch((error) => {
          console.error("[v0] Error fetching curve:", error)
        })
    }
  }, [id, isNew])

  const handleSave = async () => {
    console.log("[v0] Saving forward curve:", formData)
    router.push(returnTo || "/forward-curves")
  }

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this forward curve?")) {
      console.log("[v0] Deleting forward curve:", id)
      router.push(returnTo || "/forward-curves")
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
      <div className="container mx-auto max-w-3xl p-6 space-y-6">
        <Breadcrumb items={breadcrumbItems} />

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {isNew ? "New Forward Curve" : `Forward Curve: ${formData.name}`}
            </h1>
            <p className="text-muted-foreground">
              {isNew ? "Create a new forward curve" : "Edit curve details and manage curve points"}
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
            <Button onClick={handleSave}>
              <Save className="mr-2 h-4 w-4" />
              Save
            </Button>
          </div>
        </div>

        <Card className="p-6">
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">
                Name <span className="text-destructive">*</span>
              </Label>
              <div className="flex gap-2">
                <Input
                  id="name"
                  placeholder="e.g., TTF Q1 2025 Forward Curve"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="invisible pointer-events-none bg-transparent"
                  aria-hidden="true"
                >
                  <span className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="invisible pointer-events-none bg-transparent"
                  aria-hidden="true"
                >
                  <span className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">Descriptive name for this forward curve</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="source_type">
                Source Type <span className="text-destructive">*</span>
              </Label>
              <div className="flex gap-2">
                <Select
                  value={formData.source_type}
                  onValueChange={(value: "imported" | "generated") => {
                    setFormData({
                      ...formData,
                      source_type: value,
                      // Reset generation fields when switching to imported
                      generation_method: value === "imported" ? "" : formData.generation_method,
                      source_price_dataset_id: value === "imported" ? "" : formData.source_price_dataset_id,
                      source_curve_id: value === "imported" ? "" : formData.source_curve_id,
                    })
                  }}
                >
                  <SelectTrigger id="source_type" className="flex-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="imported">Import from File</SelectItem>
                    <SelectItem value="generated">Generate from Method</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="invisible pointer-events-none bg-transparent"
                  aria-hidden="true"
                >
                  <span className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="invisible pointer-events-none bg-transparent"
                  aria-hidden="true"
                >
                  <span className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                {formData.source_type === "imported"
                  ? "Upload curve data from a file"
                  : "Generate curve using a calculation method"}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reference_date">
                As-of Date <span className="text-destructive">*</span>
              </Label>
              <div className="flex gap-2">
                <Input
                  id="reference_date"
                  type="date"
                  value={formData.reference_date}
                  onChange={(e) => setFormData({ ...formData, reference_date: e.target.value })}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="invisible pointer-events-none bg-transparent"
                  aria-hidden="true"
                >
                  <span className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="invisible pointer-events-none bg-transparent"
                  aria-hidden="true"
                >
                  <span className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">Valuation date for this curve</p>
            </div>

            {formData.source_type === "generated" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="generation_method">
                    Generation Method <span className="text-destructive">*</span>
                  </Label>
                  <div className="flex gap-2">
                    <Select
                      value={formData.generation_method}
                      onValueChange={(value: "from_prices" | "from_curve" | "shape_applied") =>
                        setFormData({ ...formData, generation_method: value })
                      }
                    >
                      <SelectTrigger id="generation_method" className="flex-1">
                        <SelectValue placeholder="Select method..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="from_prices">From Price Data</SelectItem>
                        <SelectItem value="from_curve">From Another Curve</SelectItem>
                        <SelectItem value="shape_applied">Apply Shape/Pattern</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="invisible pointer-events-none bg-transparent"
                      aria-hidden="true"
                    >
                      <span className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="invisible pointer-events-none bg-transparent"
                      aria-hidden="true"
                    >
                      <span className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">Method used to generate the curve</p>
                </div>

                {formData.generation_method === "from_prices" && (
                  <div className="space-y-2">
                    <Label htmlFor="source_price_dataset">
                      Source Price Dataset <span className="text-destructive">*</span>
                    </Label>
                    <ReferenceSelect
                      referenceType="price-dataset"
                      value={formData.source_price_dataset_id}
                      onValueChange={(value) => setFormData({ ...formData, source_price_dataset_id: value })}
                      options={priceDatasets}
                      placeholder="Select price dataset..."
                      contextPath={contextPath || ""}
                      returnTo={`/forward-curves/${id}`}
                    />
                    <p className="text-sm text-muted-foreground">Price dataset to use for curve generation</p>
                  </div>
                )}

                {formData.generation_method === "from_curve" && (
                  <div className="space-y-2">
                    <Label htmlFor="source_curve">
                      Source Curve <span className="text-destructive">*</span>
                    </Label>
                    <ReferenceSelect
                      referenceType="forward-curve"
                      value={formData.source_curve_id}
                      onValueChange={(value) => setFormData({ ...formData, source_curve_id: value })}
                      options={forwardCurves.filter((c) => c.value !== id)} // Don't allow self-reference
                      placeholder="Select source curve..."
                      contextPath={contextPath || ""}
                      returnTo={`/forward-curves/${id}`}
                    />
                    <p className="text-sm text-muted-foreground">Existing curve to use as basis</p>
                  </div>
                )}
              </>
            )}

            <div className="space-y-2">
              <Label htmlFor="method">Method</Label>
              <div className="flex gap-2">
                <Select value={formData.method} onValueChange={(value) => setFormData({ ...formData, method: value })}>
                  <SelectTrigger id="method" className="flex-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="flat">Flat</SelectItem>
                    <SelectItem value="linear">Linear</SelectItem>
                    <SelectItem value="seasonal">Seasonal</SelectItem>
                    <SelectItem value="market_quotes">Market Quotes</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="invisible pointer-events-none bg-transparent"
                  aria-hidden="true"
                >
                  <span className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="invisible pointer-events-none bg-transparent"
                  aria-hidden="true"
                >
                  <span className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">Curve construction method</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tenor_months">Tenor (Months)</Label>
              <div className="flex gap-2">
                <Input
                  id="tenor_months"
                  type="number"
                  min="1"
                  max="60"
                  value={formData.tenor_months}
                  onChange={(e) => setFormData({ ...formData, tenor_months: Number.parseInt(e.target.value) })}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="invisible pointer-events-none bg-transparent"
                  aria-hidden="true"
                >
                  <span className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="invisible pointer-events-none bg-transparent"
                  aria-hidden="true"
                >
                  <span className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">Forward curve tenor in months (1-60)</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="interpolation">Interpolation</Label>
              <div className="flex gap-2">
                <Select
                  value={formData.interpolation}
                  onValueChange={(value) => setFormData({ ...formData, interpolation: value })}
                >
                  <SelectTrigger id="interpolation" className="flex-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="linear">Linear</SelectItem>
                    <SelectItem value="cubic">Cubic</SelectItem>
                    <SelectItem value="spline">Spline</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="invisible pointer-events-none bg-transparent"
                  aria-hidden="true"
                >
                  <span className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="invisible pointer-events-none bg-transparent"
                  aria-hidden="true"
                >
                  <span className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">Interpolation method between points</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <div className="flex gap-2">
                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger id="status" className="flex-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="invisible pointer-events-none bg-transparent"
                  aria-hidden="true"
                >
                  <span className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="invisible pointer-events-none bg-transparent"
                  aria-hidden="true"
                >
                  <span className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">Current status of this curve</p>
            </div>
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
