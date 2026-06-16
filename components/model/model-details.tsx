"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { RefreshCw, TrendingUp } from "lucide-react"

interface ModelDetailsProps {
  modelId: string
}

export function ModelDetails({ modelId }: ModelDetailsProps) {
  const [model, setModel] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [parameters, setParameters] = useState<any>({})

  useEffect(() => {
    fetchModel()
  }, [modelId])

  async function fetchModel() {
    try {
      const response = await fetch(`/api/models/${modelId}`)
      const data = await response.json()
      if (data.success) {
        setModel(data.data)
        setParameters(data.data.parameters)
      }
    } catch (error) {
      console.error("[v0] Failed to fetch model:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleRecalibrate() {
    setUpdating(true)
    try {
      const response = await fetch(`/api/models/${modelId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          parameters,
          calibration: {
            method: model.calibration_method,
            period_days: model.calibration_period_days,
          },
        }),
      })

      const data = await response.json()
      if (data.success) {
        setModel(data.data)
        alert("Model recalibrated successfully!")
      }
    } catch (error) {
      console.error("[v0] Failed to update model:", error)
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-[200px] w-full" />
        <Skeleton className="h-[300px] w-full" />
      </div>
    )
  }

  if (!model) {
    return (
      <Card className="p-12">
        <div className="text-center text-muted-foreground">Model not found</div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Model Overview */}
      <Card className="p-6">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold">{model.name}</h2>
            <p className="text-sm text-muted-foreground">
              {model.market_name} • {model.framework.replace("_", " ").toUpperCase()}
            </p>
          </div>
          <Badge variant="secondary" className="capitalize">
            {model.framework.replace("_", " ")}
          </Badge>
        </div>

        <div className="grid grid-cols-4 gap-4">
          <div className="rounded-lg border bg-muted/50 p-4">
            <p className="text-sm text-muted-foreground">Volatility</p>
            <p className="text-2xl font-bold">{(model.parameters.volatility * 100).toFixed(1)}%</p>
          </div>
          <div className="rounded-lg border bg-muted/50 p-4">
            <p className="text-sm text-muted-foreground">Drift</p>
            <p className="text-2xl font-bold">{(model.parameters.drift * 100).toFixed(1)}%</p>
          </div>
          {model.parameters.mean_reversion && (
            <>
              <div className="rounded-lg border bg-muted/50 p-4">
                <p className="text-sm text-muted-foreground">Mean Reversion</p>
                <p className="text-2xl font-bold">{model.parameters.mean_reversion.toFixed(2)}</p>
              </div>
              <div className="rounded-lg border bg-muted/50 p-4">
                <p className="text-sm text-muted-foreground">Long-term Mean</p>
                <p className="text-2xl font-bold">{model.parameters.long_term_mean.toFixed(2)}</p>
              </div>
            </>
          )}
        </div>
      </Card>

      {/* Calibration Results */}
      {model.calibration_results && (
        <Card className="p-6">
          <h3 className="mb-4 font-semibold">Calibration Results</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-lg border bg-muted/50 p-4">
              <p className="text-sm text-muted-foreground">Historical Volatility</p>
              <p className="text-xl font-bold">{(model.calibration_results.historical_volatility * 100).toFixed(2)}%</p>
            </div>
            <div className="rounded-lg border bg-muted/50 p-4">
              <p className="text-sm text-muted-foreground">Historical Return</p>
              <p className="text-xl font-bold">
                {(model.calibration_results.historical_mean_return * 100).toFixed(2)}%
              </p>
            </div>
            <div className="rounded-lg border bg-muted/50 p-4">
              <p className="text-sm text-muted-foreground">Data Points</p>
              <p className="text-xl font-bold">{model.calibration_results.data_points_used}</p>
            </div>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Calibrated on {new Date(model.calibration_results.calibration_date).toLocaleDateString()}
          </p>
        </Card>
      )}

      {/* Parameter Adjustment */}
      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold">Adjust Parameters</h3>
          <Button onClick={handleRecalibrate} disabled={updating} size="sm">
            <RefreshCw className={`mr-2 h-4 w-4 ${updating ? "animate-spin" : ""}`} />
            {updating ? "Recalibrating..." : "Recalibrate"}
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="vol">Volatility (σ)</Label>
            <Input
              id="vol"
              type="number"
              step="0.01"
              min="0.01"
              max="2"
              value={parameters.volatility || 0}
              onChange={(e) => setParameters({ ...parameters, volatility: Number.parseFloat(e.target.value) })}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="drift">Drift (μ)</Label>
            <Input
              id="drift"
              type="number"
              step="0.01"
              min="-0.5"
              max="0.5"
              value={parameters.drift || 0}
              onChange={(e) => setParameters({ ...parameters, drift: Number.parseFloat(e.target.value) })}
            />
          </div>

          {model.framework === "mean_reverting" && (
            <>
              <div className="grid gap-2">
                <Label htmlFor="kappa">Mean Reversion (κ)</Label>
                <Input
                  id="kappa"
                  type="number"
                  step="0.1"
                  min="0.01"
                  max="10"
                  value={parameters.mean_reversion || 0}
                  onChange={(e) => setParameters({ ...parameters, mean_reversion: Number.parseFloat(e.target.value) })}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="theta">Long-term Mean (θ)</Label>
                <Input
                  id="theta"
                  type="number"
                  step="0.1"
                  min="0"
                  value={parameters.long_term_mean || 0}
                  onChange={(e) => setParameters({ ...parameters, long_term_mean: Number.parseFloat(e.target.value) })}
                />
              </div>
            </>
          )}
        </div>
      </Card>

      {/* Model Visualization Placeholder */}
      <Card className="p-6">
        <h3 className="mb-4 font-semibold">Model Behavior</h3>
        <div className="h-[300px] rounded-lg border bg-muted/30 p-4">
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <div className="text-center">
              <TrendingUp className="mx-auto mb-2 h-12 w-12 opacity-50" />
              <p>Model behavior visualization</p>
              <p className="text-sm">Sample paths and distribution preview</p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
