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
}: ReferenceSelectProps) {
  const router = useRouter()
  const collectionUrl = COLLECTION_URLS[referenceType]

  const buildContextUrl = (targetUrl: string) => {
    const params = new URLSearchParams()
    if (contextPath) params.set("contextPath", contextPath)
    if (returnTo) params.set("returnTo", returnTo)
    if (returnLabel) params.set("returnLabel", returnLabel)
    if (fieldLabel) params.set("fieldLabel", fieldLabel)
    return params.toString() ? `${targetUrl}?${params.toString()}` : targetUrl
  }

  const handleAddNew = () => {
    router.push(buildContextUrl(`${collectionUrl}/new`))
  }

  const handleEdit = () => {
    if (value) {
      router.push(buildContextUrl(`${collectionUrl}/${value}`))
    }
  }

  return (
    <div className="flex gap-2">
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger id={id} className="flex-1">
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
      <Button type="button" variant="outline" size="icon" onClick={handleAddNew} title="Add New">
        <Plus className="h-4 w-4" />
      </Button>
      {value ? (
        <Button type="button" variant="outline" size="icon" onClick={handleEdit} title="Edit Selected">
          <ExternalLink className="h-4 w-4" />
        </Button>
      ) : (
        <div className="w-10" />
      )}
    </div>
  )
}
