import { AppLayout } from "@/components/app-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Breadcrumb } from "@/components/ui/breadcrumb"
import { Plus, Pencil } from "lucide-react"
import Link from "next/link"

export default function RegionsPage() {
  // Mock data - replace with actual API call
  const regions = [
    { id: "1", code: "EU", name: "Europe" },
    { id: "2", code: "NA", name: "North America" },
    { id: "3", code: "APAC", name: "Asia Pacific" },
  ]

  return (
    <AppLayout>
      <div className="container mx-auto max-w-7xl p-6 space-y-6">
        <Breadcrumb items={[{ label: "Regions" }]} />

        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">Regions</h1>
          <Link href="/regions/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add New Region
            </Button>
          </Link>
        </div>

        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b bg-muted/50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Code</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Name</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {regions.map((region) => (
                  <tr key={region.id} className="hover:bg-muted/50">
                    <td className="px-6 py-4 text-sm font-medium">{region.code}</td>
                    <td className="px-6 py-4 text-sm">{region.name}</td>
                    <td className="px-6 py-4 text-right">
                      <Link href={`/regions/${region.id}`}>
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
