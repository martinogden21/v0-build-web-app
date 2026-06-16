"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { AppLayout } from "@/components/app-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb"
import { Save, X, Trash2, Table, Tag, FileText, AlignLeft, Edit } from "lucide-react"
import Link from "next/link"

export default function MarketTypeDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { id } = params
  const isNew = id === "new"

  const [isEditing, setIsEditing] = useState(isNew)

  const contextPath = searchParams.get("contextPath")
  const returnTo = searchParams.get("returnTo")
  const fieldLabel = searchParams.get("fieldLabel") || "Type"

  const mockData = {
    code: "GAS",
    name: "Natural Gas",
    description: "Natural gas commodities and derivatives",
  }

  const [formData, setFormData] = useState(mockData)

  useEffect(() => {
    if (!isNew) {
      // TODO: Fetch market type data from API
      // Mock data for now
      setFormData(mockData)
    }
  }, [id, isNew])

  const breadcrumbItems: BreadcrumbItem[] = []

  if (contextPath && returnTo) {
    const contextParts = contextPath.split(" > ")
    const currentPageName = isNew ? "New" : formData.name

    // Remove current page from contextPath if it's already there
    const filteredParts = contextParts.filter((part) => part !== currentPageName)

    filteredParts.forEach((part, index) => {
      if (part === "Markets") {
        breadcrumbItems.push({ label: part, href: "/market" })
      } else if (index === filteredParts.length - 1) {
        // Last part of filtered context path should link back to returnTo
        breadcrumbItems.push({ label: part, href: returnTo })
      } else {
        // Intermediate items - for now, no href (would need to track full path)
        breadcrumbItems.push({ label: part })
      }
    })

    // Add current page
    breadcrumbItems.push({
      label: currentPageName,
    })
  } else {
    breadcrumbItems.push({ label: "Market Types", href: "/market-types" })
    breadcrumbItems.push({
      label: isNew ? "New Market Type" : formData.name || "Edit",
    })
  }

  const handleSave = async () => {
    setIsEditing(false)
    if (isNew) {
      router.push(returnTo || "/market-types")
    }
  }

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this market type?")) {
      // TODO: Delete from API
      router.push(returnTo || "/market-types")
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
      ? `/market-types?contextPath=${encodeURIComponent(contextPath)}&returnTo=${encodeURIComponent(returnTo)}`
      : "/market-types"

  return (
    <AppLayout>
      <div className="container mx-auto max-w-4xl p-6 space-y-6">
        <Breadcrumb items={breadcrumbItems} />

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{isNew ? "New Market Type" : formData.name}</h1>
            <p className="text-muted-foreground">Market type classification</p>
          </div>
          <div className="flex gap-2">
            {isEditing ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => (isNew ? router.push(returnTo || "/market-types") : setIsEditing(false))}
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
                <Tag className="h-4 w-4" />
                Code
              </div>
              <div className="flex items-center text-sm">
                {isEditing ? (
                  <Input
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    placeholder="e.g., GAS"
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
                    placeholder="e.g., Natural Gas"
                  />
                ) : (
                  formData.name
                )}
              </div>
            </div>

            <div className="grid grid-cols-[200px_1fr] gap-4 py-4">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <AlignLeft className="h-4 w-4" />
                Description
              </div>
              <div className="flex items-center text-sm">
                {isEditing ? (
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Description..."
                    rows={3}
                  />
                ) : (
                  formData.description
                )}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </AppLayout>
  )
}
