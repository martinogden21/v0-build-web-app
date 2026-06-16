import useSWR from "swr"
import type { Market } from "@/lib/db"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function useMarkets() {
  const { data, error, isLoading, mutate } = useSWR<{
    success: boolean
    data: { markets: Market[]; total: number }
  }>("/api/markets", fetcher, {
    refreshInterval: 30000, // Refresh every 30 seconds
  })

  return {
    markets: data?.data?.markets || [],
    total: data?.data?.total || 0,
    isLoading,
    isError: error,
    mutate,
  }
}

export function useMarket(marketId: string | null) {
  const { data, error, isLoading, mutate } = useSWR<{
    success: boolean
    data: Market
  }>(marketId ? `/api/markets/${marketId}` : null, fetcher)

  return {
    market: data?.data,
    isLoading,
    isError: error,
    mutate,
  }
}
