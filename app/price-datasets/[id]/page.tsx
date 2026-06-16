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
import { Save, X, Trash2, Table, Upload, Download, FileText } from "lucide-react"
import Link from "next/link"
import { Textarea } from "@/components/ui/textarea"

export default function PriceDatasetDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { id } = params
  const isNew = id === "new"

  const contextPath = searchParams.get("contextPath")
  const returnTo = searchParams.get("returnTo")
  const returnLabel = searchParams.get("returnLabel")
  const fieldLabel = searchParams.get("fieldLabel") || "Price Data"

  const [formData, setFormData] = useState({
    name: "",
    source: "manual",
    time_of_day: "european-close",
    status: "active",
  })

  const [pastedData, setPastedData] = useState("")
  const [previewData, setPreviewData] = useState<any[]>([])
  const [stats, setStats] = useState({
    recordCount: 0,
    dateRangeStart: "",
    dateRangeEnd: "",
  })

  useEffect(() => {
    if (!isNew) {
      fetch(`/api/price-datasets/${id}`)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`)
          return res.json()
        })
        .then((response) => {
          const data = response.data
          setFormData({
            name: data.name || "",
            source: data.source || "manual",
            time_of_day: data.time_of_day || "european-close",
            status: data.status || "active",
          })
          setStats({
            recordCount: data.record_count || 0,
            dateRangeStart: data.date_range_start || "",
            dateRangeEnd: data.date_range_end || "",
          })
          // Load preview data
          return fetch(`/api/price-datasets/${id}/prices?limit=20`)
        })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`)
          return res.json()
        })
        .then((response) => {
          setPreviewData(response.data || [])
        })
        .catch((error) => {
          console.error("[v0] Error fetching dataset:", error)
        })
    }
  }, [id, isNew])

  const breadcrumbItems: BreadcrumbItem[] = []

  if (contextPath && returnTo && returnLabel) {
    const contextParts = contextPath.split(" > ")
    contextParts.forEach((part, index) => {
      if (index === 0) {
        breadcrumbItems.push({ label: part, href: "/market" })
      } else if (index === contextParts.length - 1) {
        breadcrumbItems.push({ label: part, href: returnTo })
      } else {
        breadcrumbItems.push({ label: part })
      }
    })
    breadcrumbItems.push({
      label: `${fieldLabel}: ${isNew ? "New" : formData.name || "Edit"}`,
    })
  } else {
    breadcrumbItems.push(
      { label: "Price Datasets", href: "/price-datasets" },
      { label: isNew ? "New Dataset" : formData.name || "Edit" },
    )
  }

  const handleSave = async () => {
    console.log("[v0] Saving price dataset:", formData)
    router.push(returnTo || "/price-datasets")
  }

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this price dataset?")) {
      console.log("[v0] Deleting price dataset:", id)
      router.push(returnTo || "/price-datasets")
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
        start_date: values[0],
        end_date: values[1] || values[0], // If no end_date, use start_date
        price: Number.parseFloat(values[2]),
        type: values[3] || "spot",
        source: values[4] || formData.source,
      }
    })

    setPreviewData(data.slice(0, 20))
    setStats({
      recordCount: data.length,
      dateRangeStart: data[0]?.start_date || "",
      dateRangeEnd: data[data.length - 1]?.end_date || "",
    })
  }

  const handlePasteData = () => {
    parseData(pastedData)
  }

  const downloadTemplate = (format: "csv" | "json") => {
    const csvTemplate = `start_date,end_date,price,type,source,timestamp
2024-12-01,2024-12-31,45.50,forward,ICE,2024-11-15T16:00:00Z
2025-01-01,2025-01-31,46.20,forward,ICE,2024-11-15T16:00:00Z
2024-01-15,2024-01-15,44.80,spot,Bloomberg,2024-01-15T16:00:00Z`

    const jsonTemplate = {
      market: "TTF",
      source: "ICE",
      time_of_day: "european-close",
      prices: [
        {
          start_date: "2024-12-01",
          end_date: "2024-12-31",
          price: 45.5,
          type: "forward",
          source: "ICE",
          timestamp: "2024-11-15T16:00:00Z",
          description: "Dec 2025 forward contract",
        },
        {
          start_date: "2025-01-01",
          end_date: "2025-01-31",
          price: 46.2,
          type: "forward",
          source: "ICE",
          timestamp: "2024-11-15T16:00:00Z",
          description: "Jan 2025 forward contract",
        },
        {
          start_date: "2024-01-15",
          end_date: "2024-01-15",
          price: 44.8,
          type: "spot",
          source: "Bloomberg",
          timestamp: "2024-01-15T16:00:00Z",
          description: "Day ahead spot",
        },
      ],
    }

    const content = format === "csv" ? csvTemplate : JSON.stringify(jsonTemplate, null, 2)
    const blob = new Blob([content], { type: format === "csv" ? "text/csv" : "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `price-data-template.${format}`
    a.click()
    URL.revokeObjectURL(url)
  }

  const viewCollectionUrl =
    contextPath && returnTo
      ? `/price-datasets?contextPath=${encodeURIComponent(contextPath)}&returnTo=${encodeURIComponent(returnTo)}`
      : "/price-datasets"

  return (
    <AppLayout>
      <div className="container mx-auto max-w-3xl p-6 space-y-6">
        <Breadcrumb items={breadcrumbItems} />

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {isNew ? "New Price Dataset" : `Price Dataset: ${formData.name}`}
            </h1>
            <p className="text-muted-foreground">
              {isNew ? "Create a new price dataset" : "Edit dataset details and manage price data"}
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
                  placeholder="e.g., Historical Spot Prices 2020-2024"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="flex-1"
                />
                <div className="w-10" />
                <div className="w-10" />
              </div>
              <p className="text-sm text-muted-foreground">Descriptive name for this dataset</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="source">Source</Label>
              <div className="flex gap-2">
                <Select value={formData.source} onValueChange={(value) => setFormData({ ...formData, source: value })}>
                  <SelectTrigger id="source" className="flex-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="manual">Manual</SelectItem>
                    <SelectItem value="ice">ICE</SelectItem>
                    <SelectItem value="bloomberg">Bloomberg</SelectItem>
                    <SelectItem value="refinitiv">Refinitiv</SelectItem>
                    <SelectItem value="api">API Feed</SelectItem>
                  </SelectContent>
                </Select>
                <div className="w-10" />
                <div className="w-10" />
              </div>
              <p className="text-sm text-muted-foreground">Data source or provider</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="time_of_day">Time of Day</Label>
              <div className="flex gap-2">
                <Select
                  value={formData.time_of_day}
                  onValueChange={(value) => setFormData({ ...formData, time_of_day: value })}
                >
                  <SelectTrigger id="time_of_day" className="flex-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="european-close">European Close</SelectItem>
                    <SelectItem value="us-close">US Close</SelectItem>
                    <SelectItem value="asian-close">Asian Close</SelectItem>
                    <SelectItem value="intraday">Intraday</SelectItem>
                  </SelectContent>
                </Select>
                <div className="w-10" />
                <div className="w-10" />
              </div>
              <p className="text-sm text-muted-foreground">Reference time for price data</p>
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
                    <SelectItem value="processing">Processing</SelectItem>
                  </SelectContent>
                </Select>
                <div className="w-10" />
                <div className="w-10" />
              </div>
              <p className="text-sm text-muted-foreground">Current status of this dataset</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Import Data</h3>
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
              <input type="file" accept=".csv,.json" onChange={handleFileUpload} className="hidden" id="file-upload" />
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
                placeholder="start_date,end_date,price,type,source,timestamp&#10;2024-12-01,2024-12-31,45.50,forward,ICE,2024-11-15T16:00:00Z&#10;2024-01-15,2024-01-15,44.80,spot,ICE,2024-01-15T16:00:00Z"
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

        {previewData.length > 0 && (
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold">Data Preview</h3>
                <p className="text-sm text-muted-foreground">
                  {stats.recordCount} records | {stats.dateRangeStart} to {stats.dateRangeEnd}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="mr-2 h-4 w-4" />
                  Export JSON
                </Button>
              </div>
            </div>

            <div className="border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-4 py-2 text-left text-sm font-medium">Start Date</th>
                    <th className="px-4 py-2 text-left text-sm font-medium">End Date</th>
                    <th className="px-4 py-2 text-left text-sm font-medium">Price</th>
                    <th className="px-4 py-2 text-left text-sm font-medium">Type</th>
                    <th className="px-4 py-2 text-left text-sm font-medium">Source</th>
                  </tr>
                </thead>
                <tbody>
                  {previewData.map((row, index) => (
                    <tr key={index} className="border-t">
                      <td className="px-4 py-2 text-sm">{row.start_date}</td>
                      <td className="px-4 py-2 text-sm">{row.end_date}</td>
                      <td className="px-4 py-2 text-sm">{row.price?.toFixed(2)}</td>
                      <td className="px-4 py-2 text-sm">{row.type}</td>
                      <td className="px-4 py-2 text-sm">{row.source}</td>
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
