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

export default function UnitDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { id } = params
  const isNew = id === "new"

  const contextPath = searchParams.get("contextPath")
  const returnTo = searchParams.get("returnTo")
  const returnLabel = searchParams.get("returnLabel")
  const fieldLabel = searchParams.get("fieldLabel") || "Unit"

  const [formData, setFormData] = useState({
    code: "",
    name: "",
    energyContent: "",
  })

  useEffect(() => {
    if (!isNew) {
      // TODO: Fetch unit data from API
      fetch(`/api/units/${id}`)
        .then((res) => res.json())
        .then((data) => {
          setFormData({
            code: data.code || "",
            name: data.name || "",
            energyContent: data.energyContent || "",
          })
        })
        .catch((error) => console.error("Error fetching unit:", error))
    }
  }, [id, isNew])

  const breadcrumbItems: BreadcrumbItem[] = []

  if (contextPath && returnTo && returnLabel) {
    const contextParts = contextPath.split(" > ")
    contextParts.forEach((part, index) => {
      if (index === 0) {
        breadcrumbItems.push({ label: part, href: "/market" })
      } else if (index === contextParts.length - 1) {
        breadcrumbItems.push({ label: part, href: returnTo })
      } else {
        breadcrumbItems.push({ label: part })
      }
    })
    breadcrumbItems.push({
      label: `${fieldLabel}: ${isNew ? "New" : formData.name || "Edit"}`,
    })
  } else {
    breadcrumbItems.push({ label: "Units", href: "/units" }, { label: isNew ? "New Unit" : formData.name || "Edit" })
  }

  const handleSave = async () => {
    // TODO: Save to API
    console.log("[v0] Saving unit:", formData)
    router.push(returnTo || "/units")
  }

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this unit?")) {
      // TODO: Delete from API
      console.log("[v0] Deleting unit:", id)
      router.push(returnTo || "/units")
    }
  }

  const handleCancel = () => {
    if (returnTo) {
      router.push(returnTo)
    } else {
      router.back()
    }
  }

  const viewCollectionUrl =
    contextPath && returnTo
      ? `/units?contextPath=${encodeURIComponent(contextPath)}&returnTo=${encodeURIComponent(returnTo)}`
      : "/units"

  return (
    <AppLayout>
      <div className="container mx-auto max-w-3xl p-6 space-y-6">
        <Breadcrumb items={breadcrumbItems} />

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{isNew ? "New Unit" : `Unit: ${formData.name}`}</h1>
            <p className="text-muted-foreground">{isNew ? "Create a new energy unit" : "Edit unit details"}</p>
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
                placeholder="e.g., MWh, therms, MMBtu"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                className="max-w-md"
              />
              <p className="text-sm text-muted-foreground">Unique identifier for the unit</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">
                Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                placeholder="e.g., Megawatt Hour, Therms"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="max-w-md"
              />
              <p className="text-sm text-muted-foreground">Full name of the unit</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="energyContent">Energy Content</Label>
              <Input
                id="energyContent"
                placeholder="e.g., 3.412 MMBtu/MWh"
                value={formData.energyContent}
                onChange={(e) => setFormData({ ...formData, energyContent: e.target.value })}
                className="max-w-md"
              />
              <p className="text-sm text-muted-foreground">Optional energy conversion factor</p>
            </div>
          </div>
        </Card>
      </div>
    </AppLayout>
  )
}
