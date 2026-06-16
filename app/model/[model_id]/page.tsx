"use client"
import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { AppLayout } from "@/components/app-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  X,
  Trash2,
  Save,
  Loader2,
  Plus,
  Settings,
  TrendingUp,
  ExternalLink,
} from "lucide-react"

interface Market {
  market_id: string
  name: string
}

interface ModelMarket {
  model_market_id: string
  model_id: string
  market_id: string
  market_name?: string
}

interface MarketParameter {
  parameter_id: string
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

interface CrossMarketParameter {
  parameter_id: string
  model_id: string
  market_id_1: string
  market_id_2: string
  market_name_1?: string
  market_name_2?: string
  correlation: number
}

export default function ModelDetailPage({
  params,
}: {
  params: { model_id: string }
}) {
  const { model_id } = params
  const router = useRouter()
  const searchParams = useSearchParams()
  const isNew = model_id === "new"

  const contextPath = searchParams.get("contextPath")
  const returnTo = searchParams.get("returnTo")

  const [isLoading, setIsLoading] = useState(!isNew)
  const [isSaving, setIsSaving] = useState(false)
  const [availableMarkets, setAvailableMarkets] = useState<Market[]>([])
  const [selectedMarketToAdd, setSelectedMarketToAdd] = useState("")

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    status: "active",
  })

  const [modelMarkets, setModelMarkets] = useState<ModelMarket[]>([])
  const [marketParameters, setMarketParameters] = useState<MarketParameter[]>([])
  const [crossMarketParameters, setCrossMarketParameters] = useState<CrossMarketParameter[]>([])

  const modelName = isNew ? "New Model" : formData.name || "Loading..."
  const currentContextPath = `Models > ${modelName}`

  // Fetch model data
  useEffect(() => {
    const fetchData = async () => {
      // Fetch available markets
      try {
        const marketsRes = await fetch("/api/markets")
        if (marketsRes.ok) {
          const result = await marketsRes.json()
          // API returns { data: { markets: [], total: number } }
          setAvailableMarkets(result.data?.markets || [])
        }
      } catch (error) {
        console.error("[v0] Error fetching markets:", error)
      }

      if (!isNew) {
        try {
          const response = await fetch(`/api/models/${model_id}`)
          if (response.ok) {
            const result = await response.json()
            if (result.data) {
              setFormData({
                name: result.data.name || "",
                description: result.data.description || "",
                status: result.data.status || "active",
              })
              setModelMarkets(result.data.markets || [])
            }
          }

          // Fetch parameters
          const paramsRes = await fetch(`/api/models/${model_id}/parameters`)
          if (paramsRes.ok) {
            const paramsResult = await paramsRes.json()
            setMarketParameters(paramsResult.data?.marketParameters || [])
            setCrossMarketParameters(paramsResult.data?.crossMarketParameters || [])
          }
        } catch (error) {
          console.error("[v0] Error fetching model:", error)
        } finally {
          setIsLoading(false)
        }
      }
    }
    fetchData()
  }, [model_id, isNew])

  const handleSave = async () => {
    if (!formData.name) {
      alert("Please enter a name for the model")
      return
    }

    setIsSaving(true)
    try {
      const url = isNew ? "/api/models" : `/api/models/${model_id}`
      const method = isNew ? "POST" : "PUT"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error("Failed to save model")
      }

      const result = await response.json()

      if (isNew && result.data?.model_id) {
        router.push(`/model/${result.data.model_id}`)
      } else {
        router.push("/model")
      }
    } catch (error) {
      console.error("[v0] Error saving model:", error)
      alert("Failed to save model. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this model?")) {
      try {
        const response = await fetch(`/api/models/${model_id}`, {
          method: "DELETE",
        })

        if (!response.ok) {
          throw new Error("Failed to delete model")
        }

        router.push("/model")
      } catch (error) {
        console.error("[v0] Error deleting model:", error)
        alert("Failed to delete model. Please try again.")
      }
    }
  }

  const handleAddMarket = async () => {
    if (!selectedMarketToAdd || isNew) return

    try {
      const response = await fetch(`/api/models/${model_id}/markets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ market_id: selectedMarketToAdd }),
      })

      if (response.ok) {
        const result = await response.json()
        const market = availableMarkets.find((m) => m.market_id === selectedMarketToAdd)
        setModelMarkets([
          ...modelMarkets,
          { ...result.data, market_name: market?.name },
        ])
        setSelectedMarketToAdd("")
      }
    } catch (error) {
      console.error("[v0] Error adding market:", error)
    }
  }

  const handleRemoveMarket = async (marketId: string) => {
    if (isNew) return

    try {
      const response = await fetch(`/api/models/${model_id}/markets/${marketId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setModelMarkets(modelMarkets.filter((m) => m.market_id !== marketId))
        setMarketParameters(marketParameters.filter((p) => p.market_id !== marketId))
      }
    } catch (error) {
      console.error("[v0] Error removing market:", error)
    }
  }

  const handleClose = () => {
    router.push(returnTo || "/model")
  }

  const breadcrumbItems: BreadcrumbItem[] = [
    { label: "Models", href: "/model" },
    { label: modelName },
  ]

  // Markets not yet added to the model
  const availableMarketsToAdd = availableMarkets.filter(
    (m) => !modelMarkets.find((mm) => mm.market_id === m.market_id)
  )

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
          <h1 className="text-2xl font-semibold">{modelName}</h1>
          <div className="flex items-center gap-2">
            {!isNew && (
              <Button variant="outline" onClick={handleDelete} className="text-destructive bg-transparent">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            )}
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

        {/* Basic Info */}
        <Card className="mt-6 p-6">
          <h2 className="text-lg font-medium mb-4">Model Information</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-[140px_1fr] gap-4 items-center">
              <label className="text-sm font-medium text-muted-foreground">Name</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter model name..."
              />
            </div>
            <div className="grid grid-cols-[140px_1fr] gap-4 items-start">
              <label className="text-sm font-medium text-muted-foreground pt-2">Description</label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Enter model description..."
                rows={3}
              />
            </div>
            <div className="grid grid-cols-[140px_1fr] gap-4 items-center">
              <label className="text-sm font-medium text-muted-foreground">Status</label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger className="w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        {/* Markets */}
        <Card className="mt-6 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium">Market Parameters</h2>
            {!isNew && availableMarketsToAdd.length > 0 && (
              <div className="flex items-center gap-2">
                <Select value={selectedMarketToAdd} onValueChange={setSelectedMarketToAdd}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Select market..." />
                  </SelectTrigger>
                  <SelectContent>
                    {availableMarketsToAdd.map((market) => (
                      <SelectItem key={market.market_id} value={market.market_id}>
                        {market.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={handleAddMarket} disabled={!selectedMarketToAdd}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add
                </Button>
              </div>
            )}
          </div>

          {isNew ? (
            <p className="text-sm text-muted-foreground">
              Save the model first to add markets.
            </p>
          ) : modelMarkets.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No markets added yet. Add markets to configure parameters.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Market</TableHead>
                  <TableHead>Parameters</TableHead>
                  <TableHead className="w-[100px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {modelMarkets.map((mm) => {
                  const hasParams = marketParameters.some((p) => p.market_id === mm.market_id)
                  return (
                    <TableRow key={mm.model_market_id || mm.market_id}>
                      <TableCell className="font-medium">{mm.market_name}</TableCell>
                      <TableCell>
                        {hasParams ? (
                          <span className="text-green-600">Configured</span>
                        ) : (
                          <span className="text-muted-foreground">Not configured</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/model/${model_id}/parameters/${mm.market_id}?contextPath=${encodeURIComponent(currentContextPath)}&returnTo=${encodeURIComponent(`/model/${model_id}`)}`}
                          >
                            <Button variant="ghost" size="sm">
                              <Settings className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveMarket(mm.market_id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </Card>

        {/* Parameters Summary */}
        {!isNew && modelMarkets.length >= 2 && (
          <Card className="mt-6 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium">Cross-Market Parameters</h2>
              <Link
                href={`/model/${model_id}/correlations?contextPath=${encodeURIComponent(currentContextPath)}&returnTo=${encodeURIComponent(`/model/${model_id}`)}`}
              >
                <Button variant="outline">
                  <TrendingUp className="mr-2 h-4 w-4" />
                  Edit Correlations
                </Button>
              </Link>
            </div>

            {crossMarketParameters.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No correlations configured yet. Set up the correlation matrix for multi-market simulations.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Market Pair</TableHead>
                    <TableHead>Correlation</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {crossMarketParameters.map((cp) => (
                    <TableRow key={cp.parameter_id}>
                      <TableCell>
                        {cp.market_name_1} / {cp.market_name_2}
                      </TableCell>
                      <TableCell>{Number(cp.correlation).toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Card>
        )}
      </div>
    </AppLayout>
  )
}
