"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { TrendingUp } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"

interface Market {
  market_id: string
  name: string
  market_type: string
  region: string
  unit: string
  currency: string
}

interface MarketListProps {
  selectedMarket: string | null
  onSelectMarket: (marketId: string) => void
}

export function MarketList({ selectedMarket, onSelectMarket }: MarketListProps) {
  const [markets, setMarkets] = useState<Market[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMarkets()
  }, [])

  async function fetchMarkets() {
    try {
      const response = await fetch("/api/markets")
      const data = await response.json()
      if (data.success) {
        setMarkets(data.data.markets)
        if (data.data.markets.length > 0 && !selectedMarket) {
          onSelectMarket(data.data.markets[0].market_id)
        }
      }
    } catch (error) {
      console.error("[v0] Failed to fetch markets:", error)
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

  if (markets.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-muted-foreground">
        No markets yet. Create your first market to get started.
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {markets.map((market) => (
        <button
          key={market.market_id}
          onClick={() => onSelectMarket(market.market_id)}
          className={cn(
            "w-full rounded-lg border p-3 text-left transition-colors hover:bg-accent",
            selectedMarket === market.market_id && "border-primary bg-accent",
          )}
        >
          <div className="flex items-start gap-3">
            <div className="rounded-md bg-primary/10 p-2">
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="truncate font-medium">{market.name}</p>
              <p className="text-xs text-muted-foreground">
                {market.region} • {market.market_type}
              </p>
            </div>
          </div>
        </button>
      ))}
    </div>
  )
}
