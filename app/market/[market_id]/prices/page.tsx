"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { AppLayout } from "@/components/app-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Save, X, Trash2, Upload, Download, FileText, FileJson } from "lucide-react"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function MarketPricesPage({
  params,
}: {
  params: { market_id: string }
}) {
  const { market_id } = params
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { data: marketData } = useSWR(`/api/markets/${market_id}`, fetcher)
  const { data: pricesData, mutate } = useSWR(`/api/markets/${market_id}/prices`, fetcher)

  const market = marketData?.data
  const prices = pricesData?.data || []

  const [formData, setFormData] = useState({
    name: "",
    source: "Manual",
    timeOfDay: "European Close",
    status: "Active",
  })

  const [pastedData, setPastedData] = useState("")
  const [dragActive, setDragActive] = useState(false)
  const [filterSource, setFilterSource] = useState("all")

  useEffect(() => {
    if (market) {
      setFormData((prev) => ({
        ...prev,
        name: `${market.name} Price Data`,
      }))
    }
  }, [market])

  const breadcrumbItems: BreadcrumbItem[] = [
    { label: "Markets", href: "/market" },
    { label: market?.name || "Loading...", href: `/market/${market_id}` },
    { label: "Price Data" },
  ]

  const stats = {
    totalRecords: prices.length,
    dateRange:
      prices.length > 0
        ? {
            start: new Date(Math.min(...prices.map((p: any) => new Date(p.price_date).getTime()))),
            end: new Date(Math.max(...prices.map((p: any) => new Date(p.price_date).getTime()))),
          }
        : null,
    sources: [...new Set(prices.map((p: any) => p.source).filter(Boolean))],
    lastUpdated:
      prices.length > 0
        ? new Date(Math.max(...prices.map((p: any) => new Date(p.created_at || p.source_timestamp).getTime())))
        : null,
  }

  const filteredPrices = filterSource === "all" ? prices : prices.filter((p: any) => p.source === filterSource)

  const downloadCSVTemplate = () => {
    const csvContent = `date,price,type,source,time_of_day
2024-01-01,45.50,spot,ICE,European Close
2024-01-02,46.20,spot,ICE,European Close
2024-01-03,44.80,forward,Bloomberg,European Close`

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "price_data_template.csv"
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const downloadJSONTemplate = () => {
    const jsonContent = {
      market: market?.code || "MARKET_CODE",
      prices: [
        { date: "2024-01-01", price: 45.5, type: "spot", source: "ICE", time_of_day: "European Close" },
        { date: "2024-01-02", price: 46.2, type: "spot", source: "ICE", time_of_day: "European Close" },
        { date: "2024-01-03", price: 44.8, type: "forward", source: "Bloomberg", time_of_day: "European Close" },
      ],
    }

    const blob = new Blob([JSON.stringify(jsonContent, null, 2)], { type: "application/json" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "price_data_template.json"
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const handleFileUpload = (file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      setPastedData(content)
      console.log("[v0] File uploaded:", file.name, "Size:", file.size)
    }
    reader.readAsText(file)
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0])
    }
  }

  const handleImport = async () => {
    if (!pastedData.trim()) {
      alert("Please paste or upload data first")
      return
    }

    console.log("[v0] Importing data:", pastedData.substring(0, 100) + "...")
    // TODO: Parse and validate data, then save to API
    alert("Import functionality will be implemented with API integration")
    mutate()
  }

  const handleExportCSV = () => {
    if (prices.length === 0) {
      alert("No data to export")
      return
    }

    const csvContent = [
      "date,price,type,source,time_of_day",
      ...prices.map(
        (p: any) => `${p.price_date},${p.price},${p.price_type || "spot"},${p.source || ""},${p.time_of_day || ""}`,
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${market?.code || "market"}_prices_${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const handleExportJSON = () => {
    if (prices.length === 0) {
      alert("No data to export")
      return
    }

    const jsonContent = {
      market: market?.code,
      exported_at: new Date().toISOString(),
      prices: prices.map((p: any) => ({
        date: p.price_date,
        price: p.price,
        type: p.price_type || "spot",
        source: p.source,
        time_of_day: p.time_of_day,
      })),
    }

    const blob = new Blob([JSON.stringify(jsonContent, null, 2)], { type: "application/json" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${market?.code || "market"}_prices_${new Date().toISOString().split("T")[0]}.json`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const handleSave = async () => {
    console.log("[v0] Saving price data metadata:", formData)
    // TODO: Save metadata to API
    router.push(`/market/${market_id}`)
  }

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete all price data for this market?")) {
      console.log("[v0] Deleting all price data for market:", market_id)
      // TODO: Delete from API
      router.push(`/market/${market_id}`)
    }
  }

  const handleCancel = () => {
    router.push(`/market/${market_id}`)
  }

  return (
    <AppLayout>
      <div className="container mx-auto max-w-5xl p-6 space-y-6">
        <Breadcrumb items={breadcrumbItems} />

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Price Data: {market?.name}</h1>
            <p className="text-muted-foreground">Manage historical and live price data from multiple sources</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleCancel}>
              <X className="mr-2 h-4 w-4" />
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete All
            </Button>
            <Button onClick={handleSave}>
              <Save className="mr-2 h-4 w-4" />
              Save
            </Button>
          </div>
        </div>

        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Dataset Information</h2>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name">Dataset Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., TTF Historical Prices"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="source">Primary Source</Label>
              <Select value={formData.source} onValueChange={(value) => setFormData({ ...formData, source: value })}>
                <SelectTrigger id="source">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Manual">Manual</SelectItem>
                  <SelectItem value="ICE">ICE</SelectItem>
                  <SelectItem value="Bloomberg">Bloomberg</SelectItem>
                  <SelectItem value="Refinitiv">Refinitiv</SelectItem>
                  <SelectItem value="API Feed">API Feed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="timeOfDay">Time of Day</Label>
              <Select
                value={formData.timeOfDay}
                onValueChange={(value) => setFormData({ ...formData, timeOfDay: value })}
              >
                <SelectTrigger id="timeOfDay">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="European Close">European Close</SelectItem>
                  <SelectItem value="US Close">US Close</SelectItem>
                  <SelectItem value="Asian Close">Asian Close</SelectItem>
                  <SelectItem value="Intraday">Intraday</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Processing">Processing</SelectItem>
                  <SelectItem value="Archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t grid grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Total Records</p>
              <p className="text-2xl font-semibold">{stats.totalRecords.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Date Range</p>
              <p className="text-lg font-medium">
                {stats.dateRange
                  ? `${stats.dateRange.start.toLocaleDateString()} - ${stats.dateRange.end.toLocaleDateString()}`
                  : "No data"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Sources</p>
              <p className="text-lg font-medium">{stats.sources.length > 0 ? stats.sources.join(", ") : "None"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Last Updated</p>
              <p className="text-lg font-medium">
                {stats.lastUpdated ? stats.lastUpdated.toLocaleDateString() : "Never"}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Import Data</h2>

          <div className="space-y-4">
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={downloadCSVTemplate}>
                <FileText className="mr-2 h-4 w-4" />
                Download CSV Template
              </Button>
              <Button variant="outline" size="sm" onClick={downloadJSONTemplate}>
                <FileJson className="mr-2 h-4 w-4" />
                Download JSON Template
              </Button>
            </div>

            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium mb-2">Drag & drop file here</p>
              <p className="text-sm text-muted-foreground mb-4">or click to browse</p>
              <p className="text-xs text-muted-foreground">Supports: CSV, JSON, Excel</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.json,.xlsx"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileUpload(e.target.files[0])
                  }
                }}
              />
              <Button variant="outline" className="mt-4 bg-transparent" onClick={() => fileInputRef.current?.click()}>
                Browse Files
              </Button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pastedData">Or paste data directly:</Label>
              <Textarea
                id="pastedData"
                placeholder="Paste CSV or JSON data here...&#10;&#10;Example CSV:&#10;date,price,type,source,time_of_day&#10;2024-01-01,45.50,spot,ICE,European Close&#10;2024-01-02,46.20,spot,ICE,European Close"
                value={pastedData}
                onChange={(e) => setPastedData(e.target.value)}
                rows={8}
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Format: date, price, type (spot/forward/settlement), source, time_of_day
              </p>
            </div>

            <Button onClick={handleImport} className="w-full">
              <Upload className="mr-2 h-4 w-4" />
              Validate & Import
            </Button>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Data Preview</h2>
            <div className="flex gap-2 items-center">
              <Label htmlFor="filterSource" className="text-sm">
                Filter by source:
              </Label>
              <Select value={filterSource} onValueChange={setFilterSource}>
                <SelectTrigger id="filterSource" className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sources</SelectItem>
                  {stats.sources.map((source) => (
                    <SelectItem key={source} value={source}>
                      {source}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {filteredPrices.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p className="text-lg mb-2">No price data yet</p>
              <p className="text-sm">Import data using the section above to get started</p>
            </div>
          ) : (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Source</TableHead>
                      <TableHead>Time of Day</TableHead>
                      <TableHead>Imported</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPrices.slice(0, 20).map((price: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell>{new Date(price.price_date).toLocaleDateString()}</TableCell>
                        <TableCell className="font-mono">
                          {market?.currency} {Number(price.price).toFixed(2)}
                        </TableCell>
                        <TableCell className="capitalize">{price.price_type || "spot"}</TableCell>
                        <TableCell>{price.source || "-"}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{price.time_of_day || "-"}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {price.source_timestamp
                            ? new Date(price.source_timestamp).toLocaleDateString()
                            : new Date(price.created_at).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              {filteredPrices.length > 20 && (
                <p className="text-sm text-muted-foreground mt-2">
                  Showing first 20 of {filteredPrices.length.toLocaleString()} records
                </p>
              )}

              <div className="flex gap-2 mt-4">
                <Button variant="outline" onClick={handleExportCSV}>
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
                <Button variant="outline" onClick={handleExportJSON}>
                  <Download className="mr-2 h-4 w-4" />
                  Export JSON
                </Button>
              </div>
            </>
          )}
        </Card>
      </div>
    </AppLayout>
  )
}
