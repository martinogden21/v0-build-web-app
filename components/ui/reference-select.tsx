"use client"

import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, ExternalLink } from "lucide-react"
import { useRouter } from "next/navigation"

interface ReferenceSelectProps {
  id: string
  value: string
  onValueChange: (value: string) => void
  options: { value: string; label: string }[]
  placeholder?: string
  referenceType: "region" | "currency" | "unit" | "market-type" | "status" | "price-dataset" | "forward-curve"
  contextPath?: string // e.g., "Markets > TTF Natural Gas"
  returnTo?: string // e.g., "/market/ttf-gas"
  returnLabel?: string // e.g., "TTF Natural Gas"
  fieldLabel?: string // e.g., "Type" or "Region"
}

const COLLECTION_URLS: Record<string, string> = {
  region: "/regions",
  currency: "/currencies",
  unit: "/units",
  "market-type": "/market-types",
  status: "/statuses",
  "price-dataset": "/price-datasets",
  "forward-curve": "/forward-curves",
}

export function ReferenceSelect({
  id,
  value,
  onValueChange,
  options,
  placeholder,
  referenceType,
  contextPath,
  returnTo,
  returnLabel,
  fieldLabel,
  className,
}: ReferenceSelectProps & { className?: string }) {
  const router = useRouter()
  const collectionUrl = COLLECTION_URLS[referenceType]

  const buildContextUrl = (targetUrl: string, isCollection = false) => {
    const params = new URLSearchParams()

    if (isCollection && contextPath) {
      const collectionName =
        referenceType === "market-type"
          ? "Types"
          : referenceType === "price-dataset"
            ? "Price Datasets"
            : referenceType === "forward-curve"
              ? "Forward Curves"
              : referenceType.charAt(0).toUpperCase() + referenceType.slice(1) + "s"
      params.set("contextPath", `${contextPath} > ${collectionName}`)
    } else if (contextPath) {
      params.set("contextPath", contextPath)
    }

    if (returnTo) params.set("returnTo", returnTo)
    if (returnLabel) params.set("returnLabel", returnLabel)
    if (fieldLabel) params.set("fieldLabel", fieldLabel)
    return params.toString() ? `${targetUrl}?${params.toString()}` : targetUrl
  }

  const handleAddNew = () => {
    router.push(buildContextUrl(`${collectionUrl}/new`, false))
  }

  const handleEdit = () => {
    if (value) {
      const selectedOption = options.find((opt) => opt.value === value)
      const detailLabel = selectedOption ? selectedOption.label : value

      // Context path should include the full trail up to and including the item we're editing
      const detailContextPath = contextPath ? `${contextPath} > ${detailLabel}` : detailLabel

      const params = new URLSearchParams()
      params.set("contextPath", detailContextPath)
      // returnTo allows navigation back to the parent (e.g., the market page)
      if (returnTo) params.set("returnTo", returnTo)
      // returnLabel helps identify the parent in breadcrumbs
      if (returnLabel) params.set("returnLabel", returnLabel)
      if (fieldLabel) params.set("fieldLabel", fieldLabel)

      router.push(`${collectionUrl}/${value}?${params.toString()}`)
    }
  }

  const handleViewCollection = () => {
    router.push(buildContextUrl(collectionUrl, true))
  }

  return (
    <div className={`flex gap-2 items-center ${className || ""}`}>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger
          id={id}
          className="flex-1 border-0 shadow-none px-0 h-auto py-0 focus-visible:ring-0 text-sm hover:bg-accent/50 rounded-sm transition-colors"
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button type="button" variant="ghost" size="icon" className="h-6 w-6" onClick={handleAddNew} title="Add New">
        <Plus className="h-3.5 w-3.5" />
      </Button>
      {value && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={handleEdit}
          title="Edit Selected"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </Button>
      )}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-6 text-xs px-2"
        onClick={handleViewCollection}
        title="View Collection"
      >
        View
      </Button>
    </div>
  )
}
