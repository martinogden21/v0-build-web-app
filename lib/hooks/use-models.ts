import useSWR from "swr"
import type { Model } from "@/lib/db"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function useModels(marketId?: string) {
  const url = marketId ? `/api/models?market_id=${marketId}` : "/api/models"

  const { data, error, isLoading, mutate } = useSWR<{
    success: boolean
    data: { models: Model[]; total: number }
  }>(url, fetcher, {
    refreshInterval: 30000,
  })

  return {
    models: data?.data?.models || [],
    total: data?.data?.total || 0,
    isLoading,
    isError: error,
    mutate,
  }
}

export function useModel(modelId: string | null) {
  const { data, error, isLoading, mutate } = useSWR<{
    success: boolean
    data: Model
  }>(modelId ? `/api/models/${modelId}` : null, fetcher)

  return {
    model: data?.data,
    isLoading,
    isError: error,
    mutate,
  }
}
