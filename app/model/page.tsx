"use client"
import { useState, useEffect } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/app-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb"
import { Plus, Search, Box, Loader2, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

interface ModelItem {
  model_id: string
  name: string
  description: string | null
  status: string
  market_count: number
  created_at: string
}

export default function ModelCollectionPage() {
  const [models, setModels] = useState<ModelItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  const breadcrumbItems: BreadcrumbItem[] = [{ label: "Models" }]

  useEffect(() => {
    const fetchModels = async () => {
      try {
        const response = await fetch("/api/models")
        if (response.ok) {
          const result = await response.json()
          setModels(result.data || [])
        }
      } catch (error) {
        console.error("[v0] Error fetching models:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchModels()
  }, [])

  const handleDelete = async (modelId: string) => {
    if (confirm("Are you sure you want to delete this model?")) {
      try {
        const response = await fetch(`/api/models/${modelId}`, {
          method: "DELETE",
        })
        if (response.ok) {
          setModels(models.filter((m) => m.model_id !== modelId))
        }
      } catch (error) {
        console.error("[v0] Error deleting model:", error)
      }
    }
  }

  const filteredModels = models.filter(
    (model) =>
      model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (model.description?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false)
  )

  return (
    <AppLayout>
      <div className="container mx-auto max-w-6xl p-6">
        <Breadcrumb items={breadcrumbItems} />

        <div className="mt-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Models</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Multi-market stochastic models for analysis
            </p>
          </div>
          <Link href="/model/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Model
            </Button>
          </Link>
        </div>

        <Card className="mt-6">
          <div className="p-4 border-b">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search models..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center p-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : filteredModels.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <Box className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <h3 className="font-medium">No models found</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {searchQuery
                  ? "Try adjusting your search query"
                  : "Get started by creating your first model"}
              </p>
              {!searchQuery && (
                <Link href="/model/new" className="mt-4">
                  <Button variant="outline">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Model
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Markets</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredModels.map((model) => (
                  <TableRow key={model.model_id}>
                    <TableCell>
                      <Link
                        href={`/model/${model.model_id}`}
                        className="font-medium text-primary hover:underline"
                      >
                        {model.name}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {model.description || "-"}
                    </TableCell>
                    <TableCell>{model.market_count || 0}</TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                          model.status === "active"
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                        }`}
                      >
                        {model.status}
                      </span>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/model/${model.model_id}`}>
                              <Pencil className="mr-2 h-4 w-4" />
                              Edit
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDelete(model.model_id)}
                            className="text-destructive"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
      </div>
    </AppLayout>
  )
}
