"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface CreateModelDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateModelDialog({ open, onOpenChange }: CreateModelDialogProps) {
  const [loading, setLoading] = useState(false)
  const [markets, setMarkets] = useState<any[]>([])
  const [formData, setFormData] = useState({
    name: "",
    framework: "gbm",
    market_id: "",
    volatility: 0.25,
    drift: 0.05,
    mean_reversion: 2.0,
    long_term_mean: 30.0,
    calibration_method: "historical",
    calibration_period_days: 252,
  })

  useEffect(() => {
    if (open) {
      fetchMarkets()
    }
  }, [open])

  async function fetchMarkets() {
    try {
      const response = await fetch("/api/markets")
      const data = await response.json()
      if (data.success) {
        setMarkets(data.data.markets)
        if (data.data.markets.length > 0) {
          setFormData((prev) => ({ ...prev, market_id: data.data.markets[0].market_id }))
        }
      }
    } catch (error) {
      console.error("[v0] Failed to fetch markets:", error)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      const parameters: any = {
        volatility: formData.volatility,
        drift: formData.drift,
      }

      if (formData.framework === "mean_reverting") {
        parameters.mean_reversion = formData.mean_reversion
        parameters.long_term_mean = formData.long_term_mean
      }

      const response = await fetch("/api/models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          framework: formData.framework,
          market_id: formData.market_id,
          parameters,
          calibration: {
            method: formData.calibration_method,
            period_days: formData.calibration_period_days,
          },
        }),
      })

      const data = await response.json()
      if (data.success) {
        onOpenChange(false)
        window.location.reload()
      }
    } catch (error) {
      console.error("[v0] Failed to create model:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create New Model</DialogTitle>
            <DialogDescription>Configure a stochastic model for price simulation</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Model Name</Label>
              <Input
                id="name"
                placeholder="TTF GBM Model"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="framework">Framework</Label>
                <Select
                  value={formData.framework}
                  onValueChange={(value) => setFormData({ ...formData, framework: value })}
                >
                  <SelectTrigger id="framework">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gbm">Geometric Brownian Motion</SelectItem>
                    <SelectItem value="mean_reverting">Mean Reverting</SelectItem>
                    <SelectItem value="black">Black Model</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="market">Market</Label>
                <Select
                  value={formData.market_id}
                  onValueChange={(value) => setFormData({ ...formData, market_id: value })}
                >
                  <SelectTrigger id="market">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {markets.map((market) => (
                      <SelectItem key={market.market_id} value={market.market_id}>
                        {market.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="rounded-lg border p-4">
              <h4 className="mb-3 text-sm font-semibold">Parameters</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="volatility">Volatility (σ)</Label>
                  <Input
                    id="volatility"
                    type="number"
                    step="0.01"
                    min="0.01"
                    max="2"
                    value={formData.volatility}
                    onChange={(e) => setFormData({ ...formData, volatility: Number.parseFloat(e.target.value) })}
                    required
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
                    value={formData.drift}
                    onChange={(e) => setFormData({ ...formData, drift: Number.parseFloat(e.target.value) })}
                    required
                  />
                </div>

                {formData.framework === "mean_reverting" && (
                  <>
                    <div className="grid gap-2">
                      <Label htmlFor="mean_reversion">Mean Reversion (κ)</Label>
                      <Input
                        id="mean_reversion"
                        type="number"
                        step="0.1"
                        min="0.01"
                        max="10"
                        value={formData.mean_reversion}
                        onChange={(e) =>
                          setFormData({ ...formData, mean_reversion: Number.parseFloat(e.target.value) })
                        }
                      />
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="long_term_mean">Long-term Mean (θ)</Label>
                      <Input
                        id="long_term_mean"
                        type="number"
                        step="0.1"
                        min="0"
                        value={formData.long_term_mean}
                        onChange={(e) =>
                          setFormData({ ...formData, long_term_mean: Number.parseFloat(e.target.value) })
                        }
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="rounded-lg border p-4">
              <h4 className="mb-3 text-sm font-semibold">Calibration</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="calibration_method">Method</Label>
                  <Select
                    value={formData.calibration_method}
                    onValueChange={(value) => setFormData({ ...formData, calibration_method: value })}
                  >
                    <SelectTrigger id="calibration_method">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="historical">Historical</SelectItem>
                      <SelectItem value="implied">Implied</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="period">Period (days)</Label>
                  <Input
                    id="period"
                    type="number"
                    min="20"
                    max="1000"
                    value={formData.calibration_period_days}
                    onChange={(e) =>
                      setFormData({ ...formData, calibration_period_days: Number.parseInt(e.target.value) })
                    }
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create & Calibrate"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
