"use client"

import { useState } from "react"
import { AppLayout } from "@/components/app-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Plus, LineChart } from "lucide-react"
import { AnalysisList } from "@/components/analysis/analysis-list"
import { CreateAnalysisDialog } from "@/components/analysis/create-analysis-dialog"
import { AnalysisResults } from "@/components/analysis/analysis-results"

export default function AnalysisPage() {
  const [selectedAnalysis, setSelectedAnalysis] = useState<string | null>(null)
  const [showCreateDialog, setShowCreateDialog] = useState(false)

  return (
    <AppLayout>
      <div className="container mx-auto max-w-7xl p-6">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Simulation & Analysis</h1>
            <p className="text-muted-foreground">Run Monte Carlo simulations and analyze price path distributions</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="mr-2 h-4 w-4" />
              New Analysis
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
          {/* Sidebar - Analysis List */}
          <div className="space-y-4">
            <Card className="p-4">
              <h3 className="mb-4 font-semibold">Analyses</h3>
              <AnalysisList selectedAnalysis={selectedAnalysis} onSelectAnalysis={setSelectedAnalysis} />
            </Card>
          </div>

          {/* Main Content */}
          <div className="space-y-6">
            {selectedAnalysis ? (
              <AnalysisResults analysisId={selectedAnalysis} />
            ) : (
              <Card className="p-12">
                <div className="text-center">
                  <LineChart className="mx-auto mb-4 h-16 w-16 text-muted-foreground opacity-50" />
                  <h3 className="mb-2 text-lg font-semibold">No Analysis Selected</h3>
                  <p className="mb-4 text-muted-foreground">
                    Select an analysis from the list or create a new simulation to get started
                  </p>
                  <Button onClick={() => setShowCreateDialog(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Analysis
                  </Button>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>

      <CreateAnalysisDialog open={showCreateDialog} onOpenChange={setShowCreateDialog} />
    </AppLayout>
  )
}
