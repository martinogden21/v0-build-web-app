"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LineChart, Download, Loader2, CheckCircle2, XCircle, Clock } from "lucide-react"
import { Progress } from "@/components/ui/progress"

interface AnalysisResultsProps {
  analysisId: string
}

export function AnalysisResults({ analysisId }: AnalysisResultsProps) {
  const [analysis, setAnalysis] = useState<any>(null)
  const [status, setStatus] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalysis()
    const interval = setInterval(fetchStatus, 2000) // Poll status every 2 seconds
    return () => clearInterval(interval)
  }, [analysisId])

  async function fetchAnalysis() {
    try {
      const response = await fetch(`/api/analysis/${analysisId}/results`)
      const data = await response.json()
      if (data.success) {
        setAnalysis(data.data)
      }
    } catch (error) {
      console.error("[v0] Failed to fetch analysis:", error)
    } finally {
      setLoading(false)
    }
  }

  async function fetchStatus() {
    try {
      const response = await fetch(`/api/analysis/${analysisId}/status`)
      const data = await response.json()
      if (data.success) {
        setStatus(data.data)
        if (data.data.status === "completed" && !analysis?.summary_statistics) {
          fetchAnalysis()
        }
      }
    } catch (error) {
      console.error("[v0] Failed to fetch status:", error)
    }
  }

  function getStatusIcon(status: string) {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />
      case "running":
        return <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
      case "failed":
        return <XCircle className="h-5 w-5 text-red-500" />
      default:
        return <Clock className="h-5 w-5 text-yellow-500" />
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-[200px] w-full" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    )
  }

  if (!analysis) {
    return (
      <Card className="p-12">
        <div className="text-center text-muted-foreground">Analysis not found</div>
      </Card>
    )
  }

  const isRunning = status?.status === "running" || status?.status === "queued"
  const isCompleted = status?.status === "completed"
  const isFailed = status?.status === "failed"

  return (
    <div className="space-y-6">
      {/* Analysis Overview */}
      <Card className="p-6">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold">{analysis.name}</h2>
            <p className="text-sm text-muted-foreground">{analysis.model_name}</p>
          </div>
          <div className="flex items-center gap-2">
            {status && getStatusIcon(status.status)}
            <Badge variant={isCompleted ? "default" : isRunning ? "secondary" : "destructive"} className="capitalize">
              {status?.status || "Unknown"}
            </Badge>
          </div>
        </div>

        {/* Execution Status */}
        {isRunning && (
          <div className="mb-4 rounded-lg border bg-muted/50 p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-medium">Simulation Progress</p>
              <p className="text-sm text-muted-foreground">{status.progress_percent}%</p>
            </div>
            <Progress value={status.progress_percent} className="h-2" />
          </div>
        )}

        {isFailed && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950">
            <p className="text-sm font-medium text-red-900 dark:text-red-100">Simulation Failed</p>
            <p className="text-sm text-red-700 dark:text-red-300">{status.error_message}</p>
          </div>
        )}

        {/* Configuration */}
        <div className="grid grid-cols-4 gap-4">
          <div className="rounded-lg border bg-muted/50 p-4">
            <p className="text-sm text-muted-foreground">Paths</p>
            <p className="text-2xl font-bold">{analysis.num_paths?.toLocaleString()}</p>
          </div>
          <div className="rounded-lg border bg-muted/50 p-4">
            <p className="text-sm text-muted-foreground">Time Step</p>
            <p className="text-2xl font-bold">{analysis.time_step_days === 1 ? "Daily" : "Weekly"}</p>
          </div>
          <div className="rounded-lg border bg-muted/50 p-4">
            <p className="text-sm text-muted-foreground">Start Date</p>
            <p className="text-lg font-bold">{new Date(analysis.start_date).toLocaleDateString()}</p>
          </div>
          <div className="rounded-lg border bg-muted/50 p-4">
            <p className="text-sm text-muted-foreground">End Date</p>
            <p className="text-lg font-bold">{new Date(analysis.end_date).toLocaleDateString()}</p>
          </div>
        </div>
      </Card>

      {/* Results */}
      {isCompleted && analysis.summary_statistics && (
        <>
          {/* Summary Statistics */}
          <Card className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold">Summary Statistics</h3>
              <Button variant="outline" size="sm">
                <Download className="mr-2 h-4 w-4" />
                Export Results
              </Button>
            </div>

            <div className="grid grid-cols-5 gap-4">
              <div className="rounded-lg border bg-muted/50 p-4">
                <p className="text-sm text-muted-foreground">Mean Terminal</p>
                <p className="text-2xl font-bold">{analysis.mean_terminal_price?.toFixed(2)}</p>
              </div>
              <div className="rounded-lg border bg-muted/50 p-4">
                <p className="text-sm text-muted-foreground">Std Dev</p>
                <p className="text-2xl font-bold">{analysis.std_dev?.toFixed(2)}</p>
              </div>
              <div className="rounded-lg border bg-muted/50 p-4">
                <p className="text-sm text-muted-foreground">P50 (Median)</p>
                <p className="text-2xl font-bold">{analysis.p50?.toFixed(2)}</p>
              </div>
              <div className="rounded-lg border bg-muted/50 p-4">
                <p className="text-sm text-muted-foreground">P5</p>
                <p className="text-2xl font-bold">{analysis.p5?.toFixed(2)}</p>
              </div>
              <div className="rounded-lg border bg-muted/50 p-4">
                <p className="text-sm text-muted-foreground">P95</p>
                <p className="text-2xl font-bold">{analysis.p95?.toFixed(2)}</p>
              </div>
            </div>
          </Card>

          {/* Visualizations */}
          <Tabs defaultValue="fan" className="space-y-4">
            <TabsList>
              <TabsTrigger value="fan">Fan Chart</TabsTrigger>
              <TabsTrigger value="distribution">Distribution</TabsTrigger>
              <TabsTrigger value="percentiles">Percentiles</TabsTrigger>
            </TabsList>

            <TabsContent value="fan">
              <Card className="p-6">
                <h3 className="mb-4 font-semibold">Price Path Fan Chart</h3>
                <div className="h-[400px] rounded-lg border bg-muted/30 p-4">
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <LineChart className="mx-auto mb-2 h-12 w-12 opacity-50" />
                      <p>Fan chart visualization</p>
                      <p className="text-sm">P5, P50, P95 paths over time</p>
                    </div>
                  </div>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="distribution">
              <Card className="p-6">
                <h3 className="mb-4 font-semibold">Terminal Price Distribution</h3>
                <div className="h-[400px] rounded-lg border bg-muted/30 p-4">
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <LineChart className="mx-auto mb-2 h-12 w-12 opacity-50" />
                      <p>Histogram with normal curve overlay</p>
                      <p className="text-sm">Distribution of terminal prices</p>
                    </div>
                  </div>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="percentiles">
              <Card className="p-6">
                <h3 className="mb-4 font-semibold">Percentile Analysis</h3>
                <div className="h-[400px] rounded-lg border bg-muted/30 p-4">
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <LineChart className="mx-auto mb-2 h-12 w-12 opacity-50" />
                      <p>Percentile bands over time</p>
                      <p className="text-sm">P5, P25, P50, P75, P95</p>
                    </div>
                  </div>
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  )
}
