"use client"
import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { AppLayout } from "@/components/app-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb"
import { X, Save, Loader2 } from "lucide-react"

interface ModelMarket {
  model_market_id: string
  model_id: string
  market_id: string
  market_name?: string
}

interface CrossMarketParameter {
  parameter_id?: string
  model_id: string
  market_id_1: string
  market_id_2: string
  market_name_1?: string
  market_name_2?: string
  correlation: number
}

export default function CorrelationsPage({
  params,
}: {
  params: { model_id: string }
}) {
  const { model_id } = params
  const router = useRouter()
  const searchParams = useSearchParams()

  const contextPath = searchParams.get("contextPath") || ""
  const returnTo = searchParams.get("returnTo") || `/model/${model_id}`

  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [modelName, setModelName] = useState("")
  const [markets, setMarkets] = useState<ModelMarket[]>([])
  const [correlations, setCorrelations] = useState<Map<string, number>>(new Map())

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch model with markets
        const modelRes = await fetch(`/api/models/${model_id}`)
        if (modelRes.ok) {
          const modelResult = await modelRes.json()
          setModelName(modelResult.data?.name || "Model")
          setMarkets(modelResult.data?.markets || [])
        }

        // Fetch existing correlations
        const paramsRes = await fetch(`/api/models/${model_id}/parameters`)
        if (paramsRes.ok) {
          const paramsResult = await paramsRes.json()
          const crossParams = paramsResult.data?.crossMarketParameters || []
          const corrMap = new Map<string, number>()
          crossParams.forEach((cp: CrossMarketParameter) => {
            const key = `${cp.market_id_1}|${cp.market_id_2}`
            corrMap.set(key, cp.correlation)
          })
          setCorrelations(corrMap)
        }
      } catch (error) {
        console.error("[v0] Error fetching data:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [model_id])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      // Save all correlations
      const pairs: { market_id_1: string; market_id_2: string; correlation: number }[] = []
      
      for (let i = 0; i < markets.length; i++) {
        for (let j = i + 1; j < markets.length; j++) {
          const key = `${markets[i].market_id}|${markets[j].market_id}`
          const correlation = correlations.get(key) ?? 0
          pairs.push({
            market_id_1: markets[i].market_id,
            market_id_2: markets[j].market_id,
            correlation,
          })
        }
      }

      const response = await fetch(`/api/models/${model_id}/correlations`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correlations: pairs }),
      })

      if (!response.ok) {
        throw new Error("Failed to save correlations")
      }

      router.push(returnTo)
    } catch (error) {
      console.error("[v0] Error saving correlations:", error)
      alert("Failed to save correlations. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  const handleClose = () => {
    router.push(returnTo)
  }

  const getCorrelation = (market1: string, market2: string): number => {
    if (market1 === market2) return 1
    const key1 = `${market1}|${market2}`
    const key2 = `${market2}|${market1}`
    return correlations.get(key1) ?? correlations.get(key2) ?? 0
  }

  const setCorrelation = (market1: string, market2: string, value: number) => {
    const key = market1 < market2 ? `${market1}|${market2}` : `${market2}|${market1}`
    const newCorrelations = new Map(correlations)
    newCorrelations.set(key, value)
    setCorrelations(newCorrelations)
  }

  const breadcrumbItems: BreadcrumbItem[] = contextPath
    ? [
        { label: "Models", href: "/model" },
        ...contextPath.split(" > ").slice(1).map((part, idx, arr) => ({
          label: part,
          href: idx === arr.length - 1 ? returnTo : undefined,
        })),
        { label: "Correlations" },
      ]
    : [
        { label: "Models", href: "/model" },
        { label: modelName, href: returnTo },
        { label: "Correlations" },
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

        <div className="mt-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Correlation Matrix</h1>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleClose}>
              <X className="mr-2 h-4 w-4" />
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              <Save className="mr-2 h-4 w-4" />
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>

        <Card className="mt-6 p-6">
          <p className="text-sm text-muted-foreground mb-4">
            Define the correlation coefficients between market pairs. Values should be between -1 and 1.
          </p>

          {markets.length < 2 ? (
            <p className="text-sm text-muted-foreground">
              Add at least 2 markets to the model to configure correlations.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="p-2 text-left text-sm font-medium text-muted-foreground border-b"></th>
                    {markets.map((m) => (
                      <th
                        key={m.market_id}
                        className="p-2 text-center text-sm font-medium border-b min-w-[100px]"
                      >
                        {m.market_name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {markets.map((row, rowIdx) => (
                    <tr key={row.market_id}>
                      <td className="p-2 text-sm font-medium border-r">{row.market_name}</td>
                      {markets.map((col, colIdx) => {
                        const isDiagonal = rowIdx === colIdx
                        const isLower = rowIdx > colIdx
                        const correlation = getCorrelation(row.market_id, col.market_id)

                        return (
                          <td key={col.market_id} className="p-2 text-center">
                            {isDiagonal ? (
                              <span className="text-muted-foreground">1.00</span>
                            ) : isLower ? (
                              <span className="text-muted-foreground">
                                {correlation.toFixed(2)}
                              </span>
                            ) : (
                              <Input
                                type="number"
                                step="0.01"
                                min="-1"
                                max="1"
                                value={correlation}
                                onChange={(e) => {
                                  const val = parseFloat(e.target.value) || 0
                                  setCorrelation(row.market_id, col.market_id, Math.max(-1, Math.min(1, val)))
                                }}
                                className="w-[80px] text-center"
                              />
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </AppLayout>
  )
}
