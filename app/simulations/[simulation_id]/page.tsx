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
  Play,
  FileText,
  Hash,
  Calendar,
  Settings,
  Activity,
  Save,
  Loader2,
} from "lucide-react"

interface Model {
  model_id: string
  name: string
}

export default function SimulationDetailPage({
  params,
}: {
  params: { simulation_id: string }
}) {
  const { simulation_id } = params
  const router = useRouter()
  const searchParams = useSearchParams()
  const isNew = simulation_id === "new"

  const contextPath = searchParams.get("contextPath")
  const returnTo = searchParams.get("returnTo")

  const [isLoading, setIsLoading] = useState(!isNew)
  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    model_id: "",
    num_simulations: 1000,
    seed: "",
    start_date: "",
    end_date: "",
    status: "draft",
  })

  const [models, setModels] = useState<Model[]>([])

  // Fetch simulation data
  useEffect(() => {
    const fetchData = async () => {
      // Fetch models
      try {
        const modelsRes = await fetch("/api/models")
        if (modelsRes.ok) {
          const result = await modelsRes.json()
          setModels(result.data || [])
        }
      } catch (error) {
        console.error("[v0] Error fetching models:", error)
      }

      // Fetch simulation if editing
      if (!isNew) {
        try {
          const response = await fetch(`/api/simulations/${simulation_id}`)
          if (response.ok) {
            const result = await response.json()
            if (result.data) {
              setFormData({
                name: result.data.name || "",
                description: result.data.description || "",
                model_id: result.data.model_id || "",
                num_simulations: result.data.num_simulations || 1000,
                seed: result.data.seed?.toString() || "",
                start_date: result.data.start_date?.split("T")[0] || "",
                end_date: result.data.end_date?.split("T")[0] || "",
                status: result.data.status || "draft",
              })
            }
          }
        } catch (error) {
          console.error("[v0] Error fetching simulation:", error)
        }
      }

      setIsLoading(false)
    }

    fetchData()
  }, [simulation_id, isNew])

  const simulationName = isNew ? "New Simulation" : formData.name || "Loading..."

  const currentContextPath = contextPath || `Simulations > ${simulationName}`

  const breadcrumbItems: BreadcrumbItem[] = contextPath
    ? contextPath.split(" > ").map((part, index, arr) => ({
        label: part,
        href: index === 0 ? "/simulations" : undefined,
      }))
    : [
        { label: "Simulations", href: "/simulations" },
        { label: simulationName },
      ]

  const handleSave = async () => {
    if (!formData.name) {
      alert("Please enter a name for the simulation")
      return
    }

    setIsSaving(true)
    try {
      const url = isNew ? "/api/simulations" : `/api/simulations/${simulation_id}`
      const method = isNew ? "POST" : "PUT"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description || null,
          model_id: formData.model_id || null,
          num_simulations: formData.num_simulations,
          seed: formData.seed ? parseInt(formData.seed) : null,
          start_date: formData.start_date,
          end_date: formData.end_date,
          status: formData.status,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to save simulation")
      }

      router.push(returnTo || "/simulations")
    } catch (error) {
      console.error("[v0] Error saving simulation:", error)
      alert("Failed to save simulation. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this simulation?")) {
      try {
        const response = await fetch(`/api/simulations/${simulation_id}`, {
          method: "DELETE",
        })

        if (!response.ok) {
          throw new Error("Failed to delete simulation")
        }

        router.push(returnTo || "/simulations")
      } catch (error) {
        console.error("[v0] Error deleting simulation:", error)
        alert("Failed to delete simulation. Please try again.")
      }
    }
  }

  const handleClose = () => {
    router.push(returnTo || "/simulations")
  }

  const modelOptions = models.map((m) => ({
    value: m.model_id,
    label: m.name,
  }))

  const statusOptions = [
    { value: "draft", label: "Draft" },
    { value: "running", label: "Running" },
    { value: "completed", label: "Completed" },
    { value: "failed", label: "Failed" },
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

        {/* Header */}
        <div className="mt-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Play className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-semibold">{simulationName}</h1>
              <p className="text-sm text-muted-foreground">
                {isNew ? "Create a new simulation" : "Edit simulation details"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!isNew && (
              <Button variant="outline" size="icon" onClick={handleDelete}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            )}
            <Button variant="outline" size="icon" onClick={handleClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Form */}
        <Card className="mt-6 p-6">
          <div className="space-y-0 divide-y">
            {/* Name */}
            <div className="grid grid-cols-[140px_1fr] gap-2 py-3">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <FileText className="h-4 w-4" />
                Name
              </div>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter simulation name..."
              />
            </div>

            {/* Model */}
            <div className="grid grid-cols-[140px_1fr] gap-2 py-3">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Settings className="h-4 w-4" />
                Model
              </div>
              <div className="flex items-center w-full">
                <ReferenceSelect
                  id="model"
                  referenceType="model"
                  value={formData.model_id}
                  onValueChange={(value) => setFormData({ ...formData, model_id: value })}
                  options={modelOptions}
                  placeholder="Select model..."
                  contextPath={currentContextPath}
                  returnTo={`/simulations/${simulation_id}`}
                  returnLabel={simulationName}
                  fieldLabel="Model"
                  className="w-full"
                />
              </div>
            </div>

            {/* Number of Simulations */}
            <div className="grid grid-cols-[140px_1fr] gap-2 py-3">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Hash className="h-4 w-4" />
                Simulations
              </div>
              <Input
                type="number"
                value={formData.num_simulations}
                onChange={(e) =>
                  setFormData({ ...formData, num_simulations: parseInt(e.target.value) || 1000 })
                }
                placeholder="1000"
                min={1}
              />
            </div>

            {/* Seed */}
            <div className="grid grid-cols-[140px_1fr] gap-2 py-3">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Hash className="h-4 w-4" />
                Seed
              </div>
              <Input
                type="number"
                value={formData.seed}
                onChange={(e) => setFormData({ ...formData, seed: e.target.value })}
                placeholder="Optional random seed..."
              />
            </div>

            {/* Start Date */}
            <div className="grid grid-cols-[140px_1fr] gap-2 py-3">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Calendar className="h-4 w-4" />
                Start Date
              </div>
              <Input
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
              />
            </div>

            {/* End Date */}
            <div className="grid grid-cols-[140px_1fr] gap-2 py-3">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Calendar className="h-4 w-4" />
                End Date
              </div>
              <Input
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
              />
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
                  options={statusOptions}
                  placeholder="Select status..."
                  contextPath={currentContextPath}
                  returnTo={`/simulations/${simulation_id}`}
                  returnLabel={simulationName}
                  fieldLabel="Status"
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              <Save className="mr-2 h-4 w-4" />
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </div>
        </Card>
      </div>
    </AppLayout>
  )
}
