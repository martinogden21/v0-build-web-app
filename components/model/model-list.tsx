"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { BarChart3 } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"

interface Model {
  model_id: string
  name: string
  framework: string
  market_id: string
}

interface ModelListProps {
  selectedModel: string | null
  onSelectModel: (modelId: string) => void
}

export function ModelList({ selectedModel, onSelectModel }: ModelListProps) {
  const [models, setModels] = useState<Model[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchModels()
  }, [])

  async function fetchModels() {
    try {
      const response = await fetch("/api/models")
      const data = await response.json()
      if (data.success) {
        setModels(data.data.models)
        if (data.data.models.length > 0 && !selectedModel) {
          onSelectModel(data.data.models[0].model_id)
        }
      }
    } catch (error) {
      console.error("[v0] Failed to fetch models:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    )
  }

  if (models.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-muted-foreground">
        No models yet. Create your first model to get started.
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {models.map((model) => (
        <button
          key={model.model_id}
          onClick={() => onSelectModel(model.model_id)}
          className={cn(
            "w-full rounded-lg border p-3 text-left transition-colors hover:bg-accent",
            selectedModel === model.model_id && "border-primary bg-accent",
          )}
        >
          <div className="flex items-start gap-3">
            <div className="rounded-md bg-primary/10 p-2">
              <BarChart3 className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="truncate font-medium">{model.name}</p>
              <p className="text-xs text-muted-foreground capitalize">{model.framework.replace("_", " ")}</p>
            </div>
          </div>
        </button>
      ))}
    </div>
  )
}
