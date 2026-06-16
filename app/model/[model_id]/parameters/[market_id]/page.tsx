"use client"
import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { AppLayout } from "@/components/app-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { X, Save, Loader2, Plus, Trash2 } from "lucide-react"

interface MarketParameter {
  parameter_id?: string
  model_id: string
  market_id: string
  market_name?: string
  model_type: string
  distribution_type: string
  implied_volatility: number[]
  mean_reversion: number
  jump_volatility: number
  jump_frequency: number
  jump_filter: number
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

export default function MarketParametersPage({
  params,
}: {
  params: { model_id: string; market_id: string }
}) {
  const { model_id, market_id } = params
  const router = useRouter()
  const searchParams = useSearchParams()

  const contextPath = searchParams.get("contextPath") || ""
  const returnTo = searchParams.get("returnTo") || `/model/${model_id}`

  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [marketName, setMarketName] = useState("")
  const [useMonthlyVolatility, setUseMonthlyVolatility] = useState(false)

  const [formData, setFormData] = useState<MarketParameter>({
    model_id,
    market_id,
    model_type: "single_factor",
    distribution_type: "normal",
    implied_volatility: [0.25],
    mean_reversion: 0.0,
    jump_volatility: 0.0,
    jump_frequency: 0.0,
    jump_filter: 0.0,
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch market name
        const marketRes = await fetch(`/api/markets/${market_id}`)
        if (marketRes.ok) {
          const marketResult = await marketRes.json()
          setMarketName(marketResult.data?.name || "Unknown Market")
        }

        // Fetch existing parameters
        const paramsRes = await fetch(`/api/models/${model_id}/parameters/${market_id}`)
        if (paramsRes.ok) {
          const paramsResult = await paramsRes.json()
          if (paramsResult.data) {
            const volatility = paramsResult.data.implied_volatility || [0.25]
            setFormData({
              ...paramsResult.data,
              implied_volatility: Array.isArray(volatility) ? volatility : [volatility],
            })
            setUseMonthlyVolatility(Array.isArray(volatility) && volatility.length > 1)
          }
        }
      } catch (error) {
        console.error("[v0] Error fetching parameters:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [model_id, market_id])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const response = await fetch(`/api/models/${model_id}/parameters/${market_id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error("Failed to save parameters")
      }

      router.push(returnTo)
    } catch (error) {
      console.error("[v0] Error saving parameters:", error)
      alert("Failed to save parameters. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  const handleClose = () => {
    router.push(returnTo)
  }

  const toggleMonthlyVolatility = () => {
    if (useMonthlyVolatility) {
      // Switch to single value - use average
      const avg = formData.implied_volatility.reduce((a, b) => a + b, 0) / formData.implied_volatility.length
      setFormData({ ...formData, implied_volatility: [avg] })
    } else {
      // Switch to monthly - replicate single value
      const singleValue = formData.implied_volatility[0] || 0.25
      setFormData({ ...formData, implied_volatility: Array(12).fill(singleValue) })
    }
    setUseMonthlyVolatility(!useMonthlyVolatility)
  }

  const updateVolatility = (index: number, value: number) => {
    const newVol = [...formData.implied_volatility]
    newVol[index] = value
    setFormData({ ...formData, implied_volatility: newVol })
  }

  const breadcrumbItems: BreadcrumbItem[] = contextPath
    ? [
        { label: "Models", href: "/model" },
        ...contextPath.split(" > ").slice(1).map((part, idx, arr) => ({
          label: part,
          href: idx === arr.length - 1 ? returnTo : undefined,
        })),
        { label: `${marketName} Parameters` },
      ]
    : [
        { label: "Models", href: "/model" },
        { label: "Model", href: returnTo },
        { label: `${marketName} Parameters` },
      ]

  if (isLoading) {
    return (
      <AppLayout>
        <div className="container mx-auto max-w-4xl p-6 flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout>
      <div className="container mx-auto max-w-4xl p-6">
        <Breadcrumb items={breadcrumbItems} />

        <div className="mt-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">{marketName} Parameters</h1>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleClose}>
              <X className="mr-2 h-4 w-4" />
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              <Save className="mr-2 h-4 w-4" />
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>

        {/* Model Settings */}
        <Card className="mt-6 p-6">
          <h2 className="text-lg font-medium mb-4">Model Settings</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-[180px_1fr] gap-4 items-center">
              <label className="text-sm font-medium text-muted-foreground">Model Type</label>
              <Select
                value={formData.model_type}
                onValueChange={(value) => setFormData({ ...formData, model_type: value })}
              >
                <SelectTrigger className="w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="single_factor">Single Factor</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-[180px_1fr] gap-4 items-center">
              <label className="text-sm font-medium text-muted-foreground">Distribution Type</label>
              <Select
                value={formData.distribution_type}
                onValueChange={(value) => setFormData({ ...formData, distribution_type: value })}
              >
                <SelectTrigger className="w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="lognormal">LogNormal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        {/* Implied Volatility */}
        <Card className="mt-6 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium">Implied Volatility</h2>
            <Button variant="outline" size="sm" onClick={toggleMonthlyVolatility}>
              {useMonthlyVolatility ? "Use Single Value" : "Use Monthly Values"}
            </Button>
          </div>

          {useMonthlyVolatility ? (
            <div className="grid grid-cols-4 gap-4">
              {MONTHS.map((month, idx) => (
                <div key={month} className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">{month}</label>
                  <div className="flex items-center gap-1">
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.implied_volatility[idx] || 0}
                      onChange={(e) => updateVolatility(idx, parseFloat(e.target.value) || 0)}
                      className="w-full"
                    />
                    <span className="text-sm text-muted-foreground">%</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-[180px_1fr] gap-4 items-center">
              <label className="text-sm font-medium text-muted-foreground">Volatility</label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  step="0.01"
                  value={formData.implied_volatility[0] || 0}
                  onChange={(e) => setFormData({ ...formData, implied_volatility: [parseFloat(e.target.value) || 0] })}
                  className="w-[120px]"
                />
                <span className="text-sm text-muted-foreground">%</span>
              </div>
            </div>
          )}
        </Card>

        {/* Jump Parameters */}
        <Card className="mt-6 p-6">
          <h2 className="text-lg font-medium mb-4">Jump-Diffusion Parameters</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-[180px_1fr] gap-4 items-center">
              <label className="text-sm font-medium text-muted-foreground">Mean Reversion</label>
              <Input
                type="number"
                step="0.1"
                value={formData.mean_reversion}
                onChange={(e) => setFormData({ ...formData, mean_reversion: parseFloat(e.target.value) || 0 })}
                className="w-[120px]"
              />
            </div>

            <div className="grid grid-cols-[180px_1fr] gap-4 items-center">
              <label className="text-sm font-medium text-muted-foreground">Jump Volatility</label>
              <Input
                type="number"
                step="0.1"
                value={formData.jump_volatility}
                onChange={(e) => setFormData({ ...formData, jump_volatility: parseFloat(e.target.value) || 0 })}
                className="w-[120px]"
              />
            </div>

            <div className="grid grid-cols-[180px_1fr] gap-4 items-center">
              <label className="text-sm font-medium text-muted-foreground">Jump Frequency</label>
              <Input
                type="number"
                step="0.1"
                value={formData.jump_frequency}
                onChange={(e) => setFormData({ ...formData, jump_frequency: parseFloat(e.target.value) || 0 })}
                className="w-[120px]"
              />
            </div>

            <div className="grid grid-cols-[180px_1fr] gap-4 items-center">
              <label className="text-sm font-medium text-muted-foreground">Jump Filter</label>
              <Input
                type="number"
                step="0.1"
                value={formData.jump_filter}
                onChange={(e) => setFormData({ ...formData, jump_filter: parseFloat(e.target.value) || 0 })}
                className="w-[120px]"
              />
            </div>
          </div>
        </Card>
      </div>
    </AppLayout>
  )
}
