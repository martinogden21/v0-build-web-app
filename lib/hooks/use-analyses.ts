import useSWR from "swr"
import type { Analysis, AnalysisResult } from "@/lib/db"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function useAnalyses(modelId?: string) {
  const url = modelId ? `/api/analysis?model_id=${modelId}` : "/api/analysis"

  const { data, error, isLoading, mutate } = useSWR<{
    success: boolean
    data: { analyses: Analysis[]; total: number }
  }>(url, fetcher, {
    refreshInterval: 5000, // Refresh every 5 seconds for status updates
  })

  return {
    analyses: data?.data?.analyses || [],
    total: data?.data?.total || 0,
    isLoading,
    isError: error,
    mutate,
  }
}

export function useAnalysisStatus(analysisId: string | null) {
  const { data, error, isLoading, mutate } = useSWR<{
    success: boolean
    data: {
      analysis_id: string
      status: "queued" | "running" | "completed" | "failed"
      progress_percent: number
      estimated_duration_seconds?: number
      actual_duration_seconds?: number
      error_message?: string
      started_at?: string
      completed_at?: string
    }
  }>(analysisId ? `/api/analysis/${analysisId}/status` : null, fetcher, {
    refreshInterval: (data) => {
      // Stop polling if completed or failed
      if (data?.data?.status === "completed" || data?.data?.status === "failed") {
        return 0
      }
      return 2000 // Poll every 2 seconds while running
    },
  })

  return {
    status: data?.data,
    isLoading,
    isError: error,
    mutate,
  }
}

export function useAnalysisResults(analysisId: string | null) {
  const { data, error, isLoading, mutate } = useSWR<{
    success: boolean
    data: AnalysisResult
  }>(analysisId ? `/api/analysis/${analysisId}/results` : null, fetcher)

  return {
    results: data?.data,
    isLoading,
    isError: error,
    mutate,
  }
}
