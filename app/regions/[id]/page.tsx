"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { AppLayout } from "@/components/app-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb"
import { X, Trash2, Table, MapPin, FileText, Edit, Save } from "lucide-react"
import Link from "next/link"

export default function RegionDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { id } = params
  const isNew = id === "new"

  const [isEditing, setIsEditing] = useState(isNew)

  const contextPath = searchParams.get("contextPath")
  const returnTo = searchParams.get("returnTo")
  const returnLabel = searchParams.get("returnLabel")
  const fieldLabel = searchParams.get("fieldLabel") || "Region"

  const mockData = {
    code: "EU",
    name: "Europe",
  }

  const [formData, setFormData] = useState(mockData)

  useEffect(() => {
    if (!isNew) {
      setFormData(mockData)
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
    breadcrumbItems.push(
      { label: "Regions", href: "/regions" },
      { label: isNew ? "New Region" : formData.name || "Edit" },
    )
  }

  const handleSave = async () => {
    console.log("[v0] Saving region:", formData)
    setIsEditing(false)
    if (isNew) {
      router.push(returnTo || "/regions")
    }
  }

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this region?")) {
      console.log("[v0] Deleting region:", id)
      router.push(returnTo || "/regions")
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
      ? `/regions?contextPath=${encodeURIComponent(contextPath)}&returnTo=${encodeURIComponent(returnTo)}`
      : "/regions"

  return (
    <AppLayout>
      <div className="container mx-auto max-w-4xl p-6 space-y-6">
        <Breadcrumb items={breadcrumbItems} />

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{isNew ? "New Region" : formData.name}</h1>
            <p className="text-muted-foreground">Geographic region</p>
          </div>
          <div className="flex gap-2">
            {isEditing ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => (isNew ? router.push(returnTo || "/regions") : setIsEditing(false))}
                >
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                </Button>
                <Button onClick={handleSave}>
                  <Save className="mr-2 h-4 w-4" />
                  Save
                </Button>
              </>
            ) : (
              <>
                <Link href={viewCollectionUrl}>
                  <Button variant="outline">
                    <Table className="mr-2 h-4 w-4" />
                    View Collection
                  </Button>
                </Link>
                <Button variant="outline" onClick={handleCancel}>
                  <X className="mr-2 h-4 w-4" />
                  Close
                </Button>
                <Button variant="outline" onClick={() => setIsEditing(true)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </Button>
                <Button variant="destructive" onClick={handleDelete}>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </Button>
              </>
            )}
          </div>
        </div>

        <Card className="p-6">
          <div className="space-y-0 divide-y">
            <div className="grid grid-cols-[200px_1fr] gap-4 py-4">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <MapPin className="h-4 w-4" />
                Code
              </div>
              <div className="flex items-center text-sm">
                {isEditing ? (
                  <Input
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    placeholder="e.g., EU"
                  />
                ) : (
                  formData.code
                )}
              </div>
            </div>

            <div className="grid grid-cols-[200px_1fr] gap-4 py-4">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <FileText className="h-4 w-4" />
                Name
              </div>
              <div className="flex items-center text-sm">
                {isEditing ? (
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Europe"
                  />
                ) : (
                  formData.name
                )}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </AppLayout>
  )
}
