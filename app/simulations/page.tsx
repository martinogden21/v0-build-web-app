"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { AppLayout } from "@/components/app-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Plus, Search, Play, Loader2 } from "lucide-react"

interface Simulation {
  simulation_id: string
  name: string
  description: string | null
  model_name: string | null
  num_simulations: number
  start_date: string
  end_date: string
  status: string
  created_at: string
}

export default function SimulationsPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [simulations, setSimulations] = useState<Simulation[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchSimulations = async () => {
      try {
        const response = await fetch("/api/simulations")
        if (response.ok) {
          const result = await response.json()
          setSimulations(result.data || [])
        }
      } catch (error) {
        console.error("[v0] Error fetching simulations:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchSimulations()
  }, [])

  const filteredSimulations = simulations.filter(
    (sim) =>
      sim.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sim.model_name?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const breadcrumbItems: BreadcrumbItem[] = [{ label: "Simulations" }]

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      draft: "bg-muted text-muted-foreground",
      running: "bg-blue-100 text-blue-700",
      completed: "bg-green-100 text-green-700",
      failed: "bg-red-100 text-red-700",
    }
    return (
      <span
        className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${styles[status] || styles.draft}`}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  return (
    <AppLayout>
      <div className="container mx-auto max-w-6xl p-6">
        <Breadcrumb items={breadcrumbItems} />

        <div className="mt-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Simulations</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Monte Carlo simulations for pricing and risk analysis
            </p>
          </div>
          <Button onClick={() => router.push("/simulations/new")}>
            <Plus className="mr-2 h-4 w-4" />
            New Simulation
          </Button>
        </div>

        <Card className="mt-6">
          <div className="p-4 border-b">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search simulations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : filteredSimulations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Play className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium">No simulations found</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {searchQuery
                  ? "Try adjusting your search"
                  : "Create your first simulation to get started"}
              </p>
              {!searchQuery && (
                <Button
                  className="mt-4"
                  onClick={() => router.push("/simulations/new")}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  New Simulation
                </Button>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Model</TableHead>
                  <TableHead className="text-right">Simulations</TableHead>
                  <TableHead>Date Range</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSimulations.map((sim) => (
                  <TableRow
                    key={sim.simulation_id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => router.push(`/simulations/${sim.simulation_id}`)}
                  >
                    <TableCell className="font-medium">{sim.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {sim.model_name || "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      {sim.num_simulations.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(sim.start_date)} - {formatDate(sim.end_date)}
                    </TableCell>
                    <TableCell>{getStatusBadge(sim.status)}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(sim.created_at)}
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
