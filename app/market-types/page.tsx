"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { AppLayout } from "@/components/app-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Breadcrumb } from "@/components/ui/breadcrumb"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Search, Edit, Trash2 } from "lucide-react"

export default function MarketTypesPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const contextPath = searchParams.get("contextPath")
  const returnTo = searchParams.get("returnTo")

  const [searchQuery, setSearchQuery] = useState("")

  // Mock data - replace with API call
  const marketTypes = [
    { id: "1", code: "GAS", name: "Natural Gas", description: "Natural gas commodities" },
    { id: "2", code: "POWER", name: "Power", description: "Electricity and power markets" },
    { id: "3", code: "OIL", name: "Oil", description: "Crude oil and refined products" },
    { id: "4", code: "COAL", name: "Coal", description: "Coal commodities" },
    { id: "5", code: "LNG", name: "LNG", description: "Liquefied natural gas" },
  ]

  const filteredTypes = marketTypes.filter(
    (type) =>
      type.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      type.code.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const breadcrumbItems = []
  if (contextPath && returnTo) {
    // Contextual breadcrumb: "Markets > TTF Natural Gas > Market Types"
    const contextParts = contextPath.split(" > ")
    contextParts.forEach((part, index) => {
      if (index === 0) {
        // First part links to collection (e.g., "Markets" -> /market)
        breadcrumbItems.push({ label: part, href: "/market" })
      } else if (index === contextParts.length - 1) {
        // Last part links back to parent (e.g., "TTF Natural Gas" -> /market/ttf-gas)
        breadcrumbItems.push({ label: part, href: returnTo })
      } else {
        // Middle parts (if any) are just labels
        breadcrumbItems.push({ label: part })
      }
    })
    // Add current collection
    breadcrumbItems.push({ label: "Market Types" })
  } else {
    // Default breadcrumb: "Market Types"
    breadcrumbItems.push({ label: "Market Types" })
  }

  return (
    <AppLayout>
      <div className="container mx-auto max-w-7xl p-6 space-y-6">
        <Breadcrumb items={breadcrumbItems} />

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Market Types</h1>
            <p className="text-muted-foreground">Manage commodity and market type classifications</p>
          </div>
          <Button onClick={() => router.push("/market-types/new")}>
            <Plus className="mr-2 h-4 w-4" />
            Add Market Type
          </Button>
        </div>

        <Card className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search market types..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </Card>

        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTypes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    No market types found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredTypes.map((type) => (
                  <TableRow key={type.id}>
                    <TableCell className="font-mono font-medium">{type.code}</TableCell>
                    <TableCell>{type.name}</TableCell>
                    <TableCell className="text-muted-foreground">{type.description}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => router.push(`/market-types/${type.id}`)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      </div>
    </AppLayout>
  )
}
