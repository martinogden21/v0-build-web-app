"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { AppLayout } from "@/components/app-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb"
import { Save, X, Trash2, Table } from "lucide-react"
import Link from "next/link"

export default function MarketTypeDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { id } = params
  const isNew = id === "new"

  const contextPath = searchParams.get("contextPath")
  const returnTo = searchParams.get("returnTo")
  const returnLabel = searchParams.get("returnLabel")
  const fieldLabel = searchParams.get("fieldLabel") || "Type"

  const [formData, setFormData] = useState({
    code: "",
    name: "",
    description: "",
  })

  useEffect(() => {
    if (!isNew) {
      // TODO: Fetch market type data from API
      // Mock data for now
      const mockData = {
        code: "GAS",
        name: "Natural Gas",
        description: "Natural gas commodities",
      }
      setFormData(mockData)
    }
  }, [id, isNew])

  const breadcrumbItems: BreadcrumbItem[] = []

  if (contextPath && returnTo && returnLabel) {
    // Contextual breadcrumb: "Markets > TTF Natural Gas > Type: Gas"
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
    // Add current field
    breadcrumbItems.push({
      label: `${fieldLabel}: ${isNew ? "New" : formData.name || "Edit"}`,
    })
  } else {
    // Default breadcrumb: "Market Types > Gas"
    breadcrumbItems.push(
      { label: "Market Types", href: "/market-types" },
      { label: isNew ? "New Market Type" : formData.name || "Edit" },
    )
  }

  const handleSave = async () => {
    // TODO: Save to API
    console.log("[v0] Saving market type:", formData)
    // Return to parent if context exists, otherwise go to collection
    router.push(returnTo || "/market-types")
  }

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this market type?")) {
      // TODO: Delete from API
      console.log("[v0] Deleting market type:", id)
      router.push(returnTo || "/market-types")
    }
  }

  const handleCancel = () => {
    // Return to parent if context exists, otherwise go back
    if (returnTo) {
      router.push(returnTo)
    } else {
      router.back()
    }
  }

  const viewCollectionUrl =
    contextPath && returnTo
      ? `/market-types?contextPath=${encodeURIComponent(contextPath)}&returnTo=${encodeURIComponent(returnTo)}`
      : "/market-types"

  return (
    <AppLayout>
      <div className="container mx-auto max-w-3xl p-6 space-y-6">
        <Breadcrumb items={breadcrumbItems} />

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {isNew ? "New Market Type" : `Market Type: ${formData.name}`}
            </h1>
            <p className="text-muted-foreground">
              {isNew ? "Create a new market type classification" : "Edit market type details"}
            </p>
          </div>
          <div className="flex gap-2">
            <Link href={viewCollectionUrl}>
              <Button variant="outline">
                <Table className="mr-2 h-4 w-4" />
                View Collection
              </Button>
            </Link>
            <Button variant="outline" onClick={handleCancel}>
              <X className="mr-2 h-4 w-4" />
              Cancel
            </Button>
            {!isNew && (
              <Button variant="destructive" onClick={handleDelete}>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            )}
            <Button onClick={handleSave}>
              <Save className="mr-2 h-4 w-4" />
              Save
            </Button>
          </div>
        </div>

        <Card className="p-6">
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="code">
                Code <span className="text-destructive">*</span>
              </Label>
              <Input
                id="code"
                placeholder="e.g., GAS, POWER, OIL"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                className="max-w-md"
              />
              <p className="text-sm text-muted-foreground">Unique identifier for the market type</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">
                Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                placeholder="e.g., Natural Gas"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="max-w-md"
              />
              <p className="text-sm text-muted-foreground">Display name for the market type</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                placeholder="e.g., Natural gas commodities and derivatives"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="max-w-md"
              />
              <p className="text-sm text-muted-foreground">Optional description of the market type</p>
            </div>
          </div>
        </Card>
      </div>
    </AppLayout>
  )
}
