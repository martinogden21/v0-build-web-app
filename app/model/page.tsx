"use client"

import { useState } from "react"
import { AppLayout } from "@/components/app-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Plus, BarChart3 } from "lucide-react"
import { ModelList } from "@/components/model/model-list"
import { CreateModelDialog } from "@/components/model/create-model-dialog"
import { ModelDetails } from "@/components/model/model-details"

export default function ModelPage() {
  const [selectedModel, setSelectedModel] = useState<string | null>(null)
  const [showCreateDialog, setShowCreateDialog] = useState(false)

  return (
    <AppLayout>
      <div className="container mx-auto max-w-7xl p-6">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Model Configuration</h1>
            <p className="text-muted-foreground">Configure and calibrate stochastic models for price simulation</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="mr-2 h-4 w-4" />
              New Model
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
          {/* Sidebar - Model List */}
          <div className="space-y-4">
            <Card className="p-4">
              <h3 className="mb-4 font-semibold">Models</h3>
              <ModelList selectedModel={selectedModel} onSelectModel={setSelectedModel} />
            </Card>
          </div>

          {/* Main Content */}
          <div className="space-y-6">
            {selectedModel ? (
              <ModelDetails modelId={selectedModel} />
            ) : (
              <Card className="p-12">
                <div className="text-center">
                  <BarChart3 className="mx-auto mb-4 h-16 w-16 text-muted-foreground opacity-50" />
                  <h3 className="mb-2 text-lg font-semibold">No Model Selected</h3>
                  <p className="mb-4 text-muted-foreground">
                    Select a model from the list or create a new one to get started
                  </p>
                  <Button onClick={() => setShowCreateDialog(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Model
                  </Button>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>

      <CreateModelDialog open={showCreateDialog} onOpenChange={setShowCreateDialog} />
    </AppLayout>
  )
}
