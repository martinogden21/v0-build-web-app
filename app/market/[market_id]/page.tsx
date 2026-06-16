"use client"
import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { AppLayout } from "@/components/app-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb"
import { ReferenceSelect } from "@/components/ui/reference-select"
import {
  X,
  Trash2,
  Building2,
  Tag,
  MapPin,
  Ruler,
  DollarSign,
  Activity,
  Database,
  TrendingUp,
  Save,
  Loader2,
} from "lucide-react"

export default function MarketDetailPage({
  params,
}: {
  params: { market_id: string }
}) {
  const { market_id } = params
  const router = useRouter()
  const searchParams = useSearchParams()
  const isNew = market_id === "new"

  const contextPath = searchParams.get("contextPath")
  const returnTo = searchParams.get("returnTo")

  const [isLoading, setIsLoading] = useState(!isNew)
  const [formData, setFormData] = useState({
    name: "",
    market_type: "",
    region: "",
    unit: "",
    currency: "",
    status: "active",
  })

  // Fetch market data from API
  useEffect(() => {
    if (!isNew) {
      const fetchMarket = async () => {
        try {
          const response = await fetch(`/api/markets/${market_id}`)
          if (response.ok) {
            const result = await response.json()
            if (result.data) {
              setFormData({
                name: result.data.name || "",
                market_type: result.data.market_type || "",
                region: result.data.region || "",
                unit: result.data.unit || "",
                currency: result.data.currency || "",
                status: result.data.status || "active",
              })
            }
          }
        } catch (error) {
          console.error("[v0] Error fetching market:", error)
        } finally {
          setIsLoading(false)
        }
      }
      fetchMarket()
    }
  }, [market_id, isNew])

  const marketTypes = [
    { value: "gas", label: "Natural Gas" },
    { value: "power", label: "Power" },
    { value: "oil", label: "Oil" },
  ]

  const regions = [
    { value: "EU", label: "Europe (EU)" },
    { value: "UK", label: "United Kingdom" },
    { value: "US", label: "United States" },
  ]

  const units = [
    { value: "MWh", label: "Megawatt Hour (MWh)" },
    { value: "therm", label: "Therm" },
    { value: "mmbtu", label: "MMBtu" },
  ]

  const currencies = [
    { value: "EUR", label: "Euro (EUR)" },
    { value: "GBP", label: "British Pound (GBP)" },
    { value: "USD", label: "US Dollar (USD)" },
  ]

  const priceDatasets = [
    { value: "historical-2020-2024", label: "Historical Spot Prices 2020-2024" },
    { value: "historical-2023-2024", label: "Historical Spot Prices 2023-2024" },
  ]

  const forwardCurves = [
    { value: "ttf-q1-2025", label: "TTF Q1 2025 Forward Curve" },
    { value: "ttf-full-year-2025", label: "TTF Full Year 2025" },
  ]

  const marketName = isNew ? "New Market" : (formData.name || "Loading...")

  if (isLoading) {
    return (
      <AppLayout>
        <div className="container mx-auto max-w-4xl p-6 flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </AppLayout>
    )
  }

  const breadcrumbItems: BreadcrumbItem[] = []

  if (contextPath) {
    // Build breadcrumbs from context path
    const parts = contextPath.split(" > ")
    parts.forEach((part, index) => {
      if (part === "Markets") {
        breadcrumbItems.push({ label: part, href: "/market" })
      } else if (index === parts.length - 1 && returnTo) {
        breadcrumbItems.push({ label: part, href: returnTo })
      } else {
        breadcrumbItems.push({ label: part })
      }
    })
  } else {
    // Default breadcrumb
    breadcrumbItems.push({ label: "Markets", href: "/market" })
  }

  breadcrumbItems.push({ label: marketName })

  const handleSave = async () => {
    console.log("[v0] Saving market:", formData)
    if (isNew) {
      router.push(returnTo || "/market")
    }
  }

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this market?")) {
      console.log("[v0] Deleting market:", market_id)
      router.push(returnTo || "/market")
    }
  }

  const currentContextPath = contextPath ? `${contextPath} > ${marketName}` : `Markets > ${marketName}`

  return (
    <AppLayout>
      <div className="container mx-auto max-w-4xl p-6 space-y-6">
        <Breadcrumb items={breadcrumbItems} />

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{marketName}</h1>
            <p className="text-muted-foreground">Market details and configuration</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.push(returnTo || "/market")}>
              <X className="mr-2 h-4 w-4" />
              Close
            </Button>
            <Button onClick={handleSave}>
              <Save className="mr-2 h-4 w-4" />
              Save
            </Button>
            {!isNew && (
              <Button variant="destructive" onClick={handleDelete}>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            )}
          </div>
        </div>

        <Card className="p-6">
          <div className="space-y-0 divide-y">
            {/* Name */}
            <div className="grid grid-cols-[140px_1fr] gap-2 py-3">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Building2 className="h-4 w-4" />
                Name
              </div>
              <div className="flex items-center">
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., TTF"
                  className="border-0 shadow-none px-0 h-auto py-0 focus-visible:ring-0 text-sm"
                />
              </div>
            </div>

            {/* Type */}
            <div className="grid grid-cols-[140px_1fr] gap-2 py-3">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Tag className="h-4 w-4" />
                Type
              </div>
              <div className="flex items-center w-full">
                <ReferenceSelect
                  id="market-type"
                  referenceType="market-type"
                  value={formData.market_type}
                  onValueChange={(value) => setFormData({ ...formData, market_type: value })}
                  options={marketTypes}
                  placeholder="Select type..."
                  contextPath={currentContextPath}
                  returnTo={`/market/${market_id}`}
                  returnLabel={marketName}
                  fieldLabel="Type"
                  className="w-full"
                />
              </div>
            </div>

            {/* Region */}
            <div className="grid grid-cols-[140px_1fr] gap-2 py-3">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <MapPin className="h-4 w-4" />
                Region
              </div>
              <div className="flex items-center w-full">
                <ReferenceSelect
                  id="region"
                  referenceType="region"
                  value={formData.region}
                  onValueChange={(value) => setFormData({ ...formData, region: value })}
                  options={regions}
                  placeholder="Select region..."
                  contextPath={currentContextPath}
                  returnTo={`/market/${market_id}`}
                  returnLabel={marketName}
                  fieldLabel="Region"
                  className="w-full"
                />
              </div>
            </div>

            {/* Unit */}
            <div className="grid grid-cols-[140px_1fr] gap-2 py-3">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Ruler className="h-4 w-4" />
                Unit
              </div>
              <div className="flex items-center w-full">
                <ReferenceSelect
                  id="unit"
                  referenceType="unit"
                  value={formData.unit}
                  onValueChange={(value) => setFormData({ ...formData, unit: value })}
                  options={units}
                  placeholder="Select unit..."
                  contextPath={currentContextPath}
                  returnTo={`/market/${market_id}`}
                  returnLabel={marketName}
                  fieldLabel="Unit"
                  className="w-full"
                />
              </div>
            </div>

            {/* Currency */}
            <div className="grid grid-cols-[140px_1fr] gap-2 py-3">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <DollarSign className="h-4 w-4" />
                Currency
              </div>
              <div className="flex items-center w-full">
                <ReferenceSelect
                  id="currency"
                  referenceType="currency"
                  value={formData.currency}
                  onValueChange={(value) => setFormData({ ...formData, currency: value })}
                  options={currencies}
                  placeholder="Select currency..."
                  contextPath={currentContextPath}
                  returnTo={`/market/${market_id}`}
                  returnLabel={marketName}
                  fieldLabel="Currency"
                  className="w-full"
                />
              </div>
            </div>

            {/* Status */}
            <div className="grid grid-cols-[140px_1fr] gap-2 py-3">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Activity className="h-4 w-4" />
                Status
              </div>
              <div className="flex items-center w-full">
                <ReferenceSelect
                  id="status"
                  referenceType="status"
                  value={formData.status}
                  onValueChange={(value) => setFormData({ ...formData, status: value })}
                  options={[
                    { value: "active", label: "Active" },
                    { value: "inactive", label: "Inactive" },
                  ]}
                  placeholder="Select status..."
                  contextPath={currentContextPath}
                  returnTo={`/market/${market_id}`}
                  returnLabel={marketName}
                  fieldLabel="Status"
                  className="w-full"
                />
              </div>
            </div>

            {/* Price Dataset */}
            <div className="grid grid-cols-[140px_1fr] gap-2 py-3">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Database className="h-4 w-4" />
                Price Data
              </div>
              <div className="flex items-center w-full">
                <ReferenceSelect
                  id="price-dataset"
                  referenceType="price-dataset"
                  value={isNew ? "" : "historical-2020-2024"}
                  onValueChange={(value) => console.log("[v0] Selected price dataset:", value)}
                  options={priceDatasets}
                  placeholder="Select price dataset..."
                  contextPath={currentContextPath}
                  returnTo={`/market/${market_id}`}
                  returnLabel={marketName}
                  fieldLabel="Price Data"
                  className="w-full"
                />
              </div>
            </div>

            {/* Forward Curve */}
            <div className="grid grid-cols-[140px_1fr] gap-2 py-3">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <TrendingUp className="h-4 w-4" />
                Forward Curve
              </div>
              <div className="flex items-center w-full">
                <ReferenceSelect
                  id="forward-curve"
                  referenceType="forward-curve"
                  value={isNew ? "" : "ttf-q1-2025"}
                  onValueChange={(value) => console.log("[v0] Selected forward curve:", value)}
                  options={forwardCurves}
                  placeholder="Select forward curve..."
                  contextPath={currentContextPath}
                  returnTo={`/market/${market_id}`}
                  returnLabel={marketName}
                  fieldLabel="Forward Curve"
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </Card>
      </div>
    </AppLayout>
  )
}
