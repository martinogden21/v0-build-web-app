import { AppLayout } from "@/components/app-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Breadcrumb } from "@/components/ui/breadcrumb"
import { Plus, Pencil, BarChart3 } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"

export default function PriceDatasetsPage() {
  // Mock data
  const datasets = [
    { id: "historical-2020-2024", name: "TTF Historical 2020-2024", market: "TTF", source: "ICE", status: "active", recordCount: 1250 },
    { id: "nbp-historical", name: "NBP Historical 2020-2024", market: "NBP", source: "ICE", status: "active", recordCount: 1180 },
    { id: "henry-hub-2023", name: "Henry Hub 2023", market: "Henry Hub", source: "NYMEX", status: "archived", recordCount: 365 },
  ]

  return (
    <AppLayout>
      <div className="container mx-auto max-w-7xl p-6 space-y-6">
        <Breadcrumb items={[{ label: "Price Datasets" }]} />

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Price Datasets</h1>
            <p className="text-muted-foreground mt-1">Historical price data collections</p>
          </div>
          <Link href="/price-datasets/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add New Dataset
            </Button>
          </Link>
        </div>

        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b bg-muted/50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Market</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Source</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Records</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {datasets.map((dataset) => (
                  <tr key={dataset.id} className="hover:bg-muted/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <BarChart3 className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{dataset.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">{dataset.market}</td>
                    <td className="px-6 py-4 text-sm">{dataset.source}</td>
                    <td className="px-6 py-4 text-sm">{dataset.recordCount.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <Badge variant={dataset.status === "active" ? "default" : "secondary"}>
                        {dataset.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link href={`/price-datasets/${dataset.id}`}>
                        <Button variant="ghost" size="sm">
                          <Pencil className="mr-2 h-3 w-3" />
                          Edit
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AppLayout>
  )
}
