"use client"

import { AppLayout } from "@/components/app-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BarChart3, ArrowRight, Zap } from "lucide-react"
import Link from "next/link"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function HomePage() {
  const { data: analysesData } = useSWR("/api/analysis", fetcher)

  return (
    <AppLayout>
      <div className="mx-auto max-w-7xl space-y-8 p-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Energy Analytics Platform</h1>
          <p className="mt-2 text-muted-foreground">Choose your workflow: Build systematically or jump right in</p>
        </div>

        {/* Workflow Options */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Logical Workflow */}
          <Card className="border-2 border-primary/20 hover:border-primary/40 transition-colors">
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <BarChart3 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle>Build Systematically</CardTitle>
                  <CardDescription>Work through objects logically</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Build your analysis foundation step-by-step. Best for first-time setup or when adding new markets.
              </p>

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    1
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Create Market</p>
                    <p className="text-xs text-muted-foreground">Upload price data</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    2
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Configure Model</p>
                    <p className="text-xs text-muted-foreground">Set parameters & calibrate</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    3
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Run Analysis</p>
                    <p className="text-xs text-muted-foreground">Monte Carlo simulation</p>
                  </div>
                </div>
              </div>

              <Link href="/market" className="block">
                <Button className="w-full">
                  Start with Market
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Jump-In Workflow */}
          <Card className="border-2 border-success/20 hover:border-success/40 transition-colors">
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
                  <Zap className="h-5 w-5 text-success" />
                </div>
                <div>
                  <CardTitle>Jump Right In</CardTitle>
                  <CardDescription>Start with your goal</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Start with what you want to do. The app will guide you to create prerequisites as needed.
              </p>

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-success/10 text-sm font-semibold text-success">
                    1
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Start Analysis</p>
                    <p className="text-xs text-muted-foreground">Define what you want to simulate</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-success/10 text-sm font-semibold text-success">
                    2
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Create Model (if needed)</p>
                    <p className="text-xs text-muted-foreground">Prompted when selecting model</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-success/10 text-sm font-semibold text-success">
                    3
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Create Market (if needed)</p>
                    <p className="text-xs text-muted-foreground">Prompted when configuring model</p>
                  </div>
                </div>
              </div>

              <Link href="/analysis" className="block">
                <Button className="w-full bg-transparent" variant="outline">
                  Start with Analysis
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Recent Analyses */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Analyses</CardTitle>
            <CardDescription>Your most recent simulation runs</CardDescription>
          </CardHeader>
          <CardContent>
            {analysesData?.data?.analyses?.slice(0, 5).map((analysis: any) => (
              <Link
                key={analysis.analysis_id}
                href={`/analysis?id=${analysis.analysis_id}`}
                className="flex items-center justify-between border-b py-3 last:border-0 hover:bg-accent/50"
              >
                <div>
                  <p className="font-medium">{analysis.name}</p>
                  <p className="text-sm text-muted-foreground">{analysis.model_name}</p>
                </div>
                <span
                  className={`rounded-full px-2 py-1 text-xs ${
                    analysis.status === "completed"
                      ? "bg-success/10 text-success"
                      : analysis.status === "running"
                        ? "bg-warning/10 text-warning"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {analysis.status}
                </span>
              </Link>
            )) || <p className="text-sm text-muted-foreground">No analyses yet</p>}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  )
}
