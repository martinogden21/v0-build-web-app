"use client"

import { useState, useEffect } from "react"
import { AppLayout } from "@/components/app-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Breadcrumb } from "@/components/ui/breadcrumb"
import { ReferenceSelect } from "@/components/ui/reference-select"
import { Save, X, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function MarketDetailPage({
  params,
}: {
  params: { market_id: string }
}) {
  const { market_id } = params
  const router = useRouter()

  const isNewMarket = market_id === "new"

  const { data, error, isLoading } = useSWR(isNewMarket ? null : `/api/markets/${market_id}`, fetcher)

  const market = data?.data

  const [formData, setFormData] = useState({
    name: "",
    market_type: "gas",
    region: "EU",
    unit: "MWh",
    currency: "EUR",
    status: "active",
    price_dataset: "",
    forward_curve: "",
  })

  const [regions, setRegions] = useState([
    { value: "EU", label: "Europe (EU)" },
    { value: "NA", label: "North America (NA)" },
    { value: "APAC", label: "Asia Pacific (APAC)" },
  ])

  const [currencies, setCurrencies] = useState([
    { value: "EUR", label: "Euro (EUR)" },
    { value: "USD", label: "US Dollar (USD)" },
    { value: "GBP", label: "British Pound (GBP)" },
  ])

  const [marketTypes, setMarketTypes] = useState([
    { value: "gas", label: "Natural Gas" },
    { value: "power", label: "Power/Electricity" },
    { value: "oil", label: "Crude Oil" },
    { value: "coal", label: "Coal" },
    { value: "lng", label: "LNG" },
    { value: "carbon", label: "Carbon" },
  ])

  const [units, setUnits] = useState([
    { value: "MWh", label: "Megawatt Hour (MWh)" },
    { value: "therms", label: "Therms" },
    { value: "MMBtu", label: "Million BTU (MMBtu)" },
    { value: "bbl", label: "Barrel (bbl)" },
    { value: "mt", label: "Metric Ton (mt)" },
  ])

  const [statuses, setStatuses] = useState([
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
    { value: "archived", label: "Archived" },
  ])

  const [priceDatasets, setPriceDatasets] = useState([
    { value: "historical-2020-2024", label: "Historical Spot Prices 2020-2024" },
    { value: "live-feed", label: "Live Feed (ICE)" },
    { value: "bloomberg-data", label: "Bloomberg Historical Data" },
  ])

  const [forwardCurves, setForwardCurves] = useState([
    { value: "ttf-q1-2025", label: "TTF Q1 2025 Forward Curve" },
    { value: "ttf-q2-2025", label: "TTF Q2 2025 Forward Curve" },
    { value: "seasonal-2025", label: "Seasonal 2025 Curve" },
  ])

  useEffect(() => {
    if (market) {
      setFormData({
        name: market.name || "",
        market_type: market.market_type || "gas",
        region: market.region || "EU",
        unit: market.unit || "MWh",
        currency: market.currency || "EUR",
        status: market.status || "active",
        price_dataset: market.price_dataset || "",
        forward_curve: market.forward_curve || "",
      })
    }
  }, [market])

  const handleSave = async () => {
    if (isNewMarket) {
      try {
        const response = await fetch("/api/markets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        })

        if (response.ok) {
          router.push("/market")
        } else {
          console.error("[v0] Failed to create market")
        }
      } catch (error) {
        console.error("[v0] Error creating market:", error)
      }
    } else {
      console.log("[v0] Saving market:", formData)
      router.push("/market")
    }
  }

  const handleCancel = () => {
    router.push("/market")
  }

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this market?")) {
      console.log("[v0] Deleting market:", market_id)
      router.push("/market")
    }
  }

  const marketName = market?.name || formData.name || "New Market"
  const contextPath = `Markets > ${marketName}`
  const returnTo = `/market/${market_id}`
  const returnLabel = marketName

  if (isLoading && !isNewMarket) {
    return (
      <AppLayout>
        <div className="container mx-auto max-w-7xl p-6">
          <p className="text-muted-foreground">Loading market...</p>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout>
      <div className="container mx-auto max-w-2xl p-6 space-y-6">
        <Breadcrumb
          items={[
            { label: "Markets", href: "/market" },
            { label: isNewMarket ? "New Market" : market?.name || "Loading..." },
          ]}
        />

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {isNewMarket ? "New Market" : `Market: ${market?.name}`}
            </h1>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleCancel}>
              <X className="mr-2 h-4 w-4" />
              Cancel
            </Button>
            {!isNewMarket && (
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
              <Label htmlFor="name">Name {isNewMarket && "*"}</Label>
              <div className="flex gap-2">
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., TTF Natural Gas"
                  required={isNewMarket}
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
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Type {isNewMarket && "*"}</Label>
              <ReferenceSelect
                id="type"
                value={formData.market_type}
                onValueChange={(value) => setFormData({ ...formData, market_type: value })}
                options={marketTypes}
                referenceType="market-type"
                contextPath={contextPath}
                returnTo={returnTo}
                returnLabel={returnLabel}
                fieldLabel="Type"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="region">Region {isNewMarket && "*"}</Label>
              <ReferenceSelect
                id="region"
                value={formData.region}
                onValueChange={(value) => setFormData({ ...formData, region: value })}
                options={regions}
                referenceType="region"
                contextPath={contextPath}
                returnTo={returnTo}
                returnLabel={returnLabel}
                fieldLabel="Region"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="unit">Unit {isNewMarket && "*"}</Label>
              <ReferenceSelect
                id="unit"
                value={formData.unit}
                onValueChange={(value) => setFormData({ ...formData, unit: value })}
                options={units}
                referenceType="unit"
                contextPath={contextPath}
                returnTo={returnTo}
                returnLabel={returnLabel}
                fieldLabel="Unit"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency">Currency {isNewMarket && "*"}</Label>
              <ReferenceSelect
                id="currency"
                value={formData.currency}
                onValueChange={(value) => setFormData({ ...formData, currency: value })}
                options={currencies}
                referenceType="currency"
                contextPath={contextPath}
                returnTo={returnTo}
                returnLabel={returnLabel}
                fieldLabel="Currency"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status {isNewMarket && "*"}</Label>
              <ReferenceSelect
                id="status"
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value })}
                options={statuses}
                referenceType="status"
                contextPath={contextPath}
                returnTo={returnTo}
                returnLabel={returnLabel}
                fieldLabel="Status"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price-dataset">Price Data</Label>
              <ReferenceSelect
                id="price-dataset"
                value={formData.price_dataset}
                onValueChange={(value) => setFormData({ ...formData, price_dataset: value })}
                options={priceDatasets}
                referenceType="price-dataset"
                contextPath={contextPath}
                returnTo={returnTo}
                returnLabel={returnLabel}
                fieldLabel="Price Data"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="forward-curve">Forward Curve</Label>
              <ReferenceSelect
                id="forward-curve"
                value={formData.forward_curve}
                onValueChange={(value) => setFormData({ ...formData, forward_curve: value })}
                options={forwardCurves}
                referenceType="forward-curve"
                contextPath={contextPath}
                returnTo={returnTo}
                returnLabel={returnLabel}
                fieldLabel="Forward Curve"
              />
            </div>
          </div>
        </Card>
      </div>
    </AppLayout>
  )
}
