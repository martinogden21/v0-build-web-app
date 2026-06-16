"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { Clock, CheckCircle2, XCircle, Loader2 } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"

interface Analysis {
  analysis_id: string
  name: string
  model_name: string
  status: string
  created_at: string
  completed_at?: string
}

interface AnalysisListProps {
  selectedAnalysis: string | null
  onSelectAnalysis: (analysisId: string) => void
}

export function AnalysisList({ selectedAnalysis, onSelectAnalysis }: AnalysisListProps) {
  const [analyses, setAnalyses] = useState<Analysis[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalyses()
    const interval = setInterval(fetchAnalyses, 5000) // Poll every 5 seconds
    return () => clearInterval(interval)
  }, [])

  async function fetchAnalyses() {
    try {
      const response = await fetch("/api/analysis")
      const data = await response.json()
      if (data.success) {
        setAnalyses(data.data.analyses)
        if (data.data.analyses.length > 0 && !selectedAnalysis) {
          onSelectAnalysis(data.data.analyses[0].analysis_id)
        }
      }
    } catch (error) {
      console.error("[v0] Failed to fetch analyses:", error)
    } finally {
      setLoading(false)
    }
  }

  function getStatusIcon(status: string) {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-4 w-4 text-green-500" />
      case "running":
        return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
      case "failed":
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />
    }
  }

  function getStatusBadge(status: string) {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      completed: "default",
      running: "secondary",
      failed: "destructive",
      queued: "outline",
    }
    return (
      <Badge variant={variants[status] || "outline"} className="capitalize">
        {status}
      </Badge>
    )
  }

  if (loading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    )
  }

  if (analyses.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-muted-foreground">
        No analyses yet. Create your first simulation to get started.
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {analyses.map((analysis) => (
        <button
          key={analysis.analysis_id}
          onClick={() => onSelectAnalysis(analysis.analysis_id)}
          className={cn(
            "w-full rounded-lg border p-3 text-left transition-colors hover:bg-accent",
            selectedAnalysis === analysis.analysis_id && "border-primary bg-accent",
          )}
        >
          <div className="flex items-start gap-3">
            <div className="rounded-md bg-primary/10 p-2">{getStatusIcon(analysis.status)}</div>
            <div className="flex-1 overflow-hidden">
              <div className="mb-1 flex items-center justify-between gap-2">
                <p className="truncate font-medium">{analysis.name}</p>
                {getStatusBadge(analysis.status)}
              </div>
              <p className="text-xs text-muted-foreground">{analysis.model_name}</p>
              <p className="text-xs text-muted-foreground">{new Date(analysis.created_at).toLocaleDateString()}</p>
            </div>
          </div>
        </button>
      ))}
    </div>
  )
}
