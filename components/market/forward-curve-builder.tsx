"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { LineChart } from "lucide-react"

interface ForwardCurveBuilderProps {
  marketId: string
}

export function ForwardCurveBuilder({ marketId }: ForwardCurveBuilderProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    method: "flat",
    tenor_months: 12,
    reference_date: new Date().toISOString().split("T")[0],
  })

  async function handleBuildCurve(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch(`/api/markets/${marketId}/curves`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const data = await response.json()
      if (data.success) {
        alert("Forward curve built successfully!")
      }
    } catch (error) {
      console.error("[v0] Failed to build curve:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="p-6">
      <h3 className="mb-4 font-semibold">Build Forward Curve</h3>

      <form onSubmit={handleBuildCurve} className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="method">Method</Label>
            <Select value={formData.method} onValueChange={(value) => setFormData({ ...formData, method: value })}>
              <SelectTrigger id="method">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="flat">Flat</SelectItem>
                <SelectItem value="linear">Linear</SelectItem>
                <SelectItem value="seasonal">Seasonal</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="tenor">Tenor (months)</Label>
            <Input
              id="tenor"
              type="number"
              min="1"
              max="60"
              value={formData.tenor_months}
              onChange={(e) => setFormData({ ...formData, tenor_months: Number.parseInt(e.target.value) })}
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="ref_date">Reference Date</Label>
            <Input
              id="ref_date"
              type="date"
              value={formData.reference_date}
              onChange={(e) => setFormData({ ...formData, reference_date: e.target.value })}
              required
            />
          </div>
        </div>

        <Button type="submit" disabled={loading}>
          <LineChart className="mr-2 h-4 w-4" />
          {loading ? "Building..." : "Build Curve"}
        </Button>
      </form>

      <div className="mt-6 h-[300px] rounded-lg border bg-muted/30 p-4">
        <div className="flex h-full items-center justify-center text-muted-foreground">
          <div className="text-center">
            <LineChart className="mx-auto mb-2 h-12 w-12 opacity-50" />
            <p>Forward curve visualization will appear here</p>
          </div>
        </div>
      </div>
    </Card>
  )
}
