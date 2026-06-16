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
import { Checkbox } from "@/components/ui/checkbox"

interface CreateAnalysisDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateAnalysisDialog({ open, onOpenChange }: CreateAnalysisDialogProps) {
  const [loading, setLoading] = useState(false)
  const [models, setModels] = useState<any[]>([])
  const [formData, setFormData] = useState({
    name: "",
    model_id: "",
    start_date: new Date().toISOString().split("T")[0],
    end_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    num_paths: 10000,
    time_step_days: 1,
    random_seed: 42,
    antithetic: true,
  })

  useEffect(() => {
    if (open) {
      fetchModels()
    }
  }, [open])

  async function fetchModels() {
    try {
      const response = await fetch("/api/models")
      const data = await response.json()
      if (data.success) {
        setModels(data.data.models)
        if (data.data.models.length > 0) {
          setFormData((prev) => ({ ...prev, model_id: data.data.models[0].model_id }))
        }
      }
    } catch (error) {
      console.error("[v0] Failed to fetch models:", error)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch("/api/analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const data = await response.json()
      if (data.success) {
        onOpenChange(false)
        window.location.reload()
      }
    } catch (error) {
      console.error("[v0] Failed to create analysis:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create New Analysis</DialogTitle>
            <DialogDescription>Configure a Monte Carlo simulation for price path analysis</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Analysis Name</Label>
              <Input
                id="name"
                placeholder="TTF 1-Year Simulation"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="model">Model</Label>
              <Select
                value={formData.model_id}
                onValueChange={(value) => setFormData({ ...formData, model_id: value })}
              >
                <SelectTrigger id="model">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {models.map((model) => (
                    <SelectItem key={model.model_id} value={model.model_id}>
                      {model.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="start_date">Start Date</Label>
                <Input
                  id="start_date"
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="end_date">End Date</Label>
                <Input
                  id="end_date"
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="rounded-lg border p-4">
              <h4 className="mb-3 text-sm font-semibold">Simulation Parameters</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="num_paths">Number of Paths</Label>
                  <Input
                    id="num_paths"
                    type="number"
                    min="100"
                    max="100000"
                    step="1000"
                    value={formData.num_paths}
                    onChange={(e) => setFormData({ ...formData, num_paths: Number.parseInt(e.target.value) })}
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="time_step">Time Step</Label>
                  <Select
                    value={formData.time_step_days.toString()}
                    onValueChange={(value) => setFormData({ ...formData, time_step_days: Number.parseInt(value) })}
                  >
                    <SelectTrigger id="time_step">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Daily</SelectItem>
                      <SelectItem value="7">Weekly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="random_seed">Random Seed</Label>
                  <Input
                    id="random_seed"
                    type="number"
                    value={formData.random_seed}
                    onChange={(e) => setFormData({ ...formData, random_seed: Number.parseInt(e.target.value) })}
                  />
                </div>

                <div className="flex items-center space-x-2 pt-8">
                  <Checkbox
                    id="antithetic"
                    checked={formData.antithetic}
                    onCheckedChange={(checked) => setFormData({ ...formData, antithetic: checked as boolean })}
                  />
                  <Label htmlFor="antithetic" className="text-sm font-normal">
                    Antithetic Variates
                  </Label>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Run Simulation"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
