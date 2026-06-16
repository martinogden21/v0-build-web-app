"use client"

import { Input } from "@/components/ui/input"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Upload } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"

interface PriceUploadDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  marketId: string | null
}

export function PriceUploadDialog({ open, onOpenChange, marketId }: PriceUploadDialogProps) {
  const [loading, setLoading] = useState(false)
  const [overwrite, setOverwrite] = useState(false)
  const [file, setFile] = useState<File | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!file || !marketId) return

    setLoading(true)

    try {
      // Parse CSV file
      const text = await file.text()
      const lines = text.split("\n").slice(1) // Skip header
      const prices = lines
        .filter((line) => line.trim())
        .map((line) => {
          const [date, price] = line.split(",")
          return { date: date.trim(), price: Number.parseFloat(price.trim()) }
        })

      const response = await fetch(`/api/markets/${marketId}/prices`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prices, overwrite }),
      })

      const data = await response.json()
      if (data.success) {
        onOpenChange(false)
        window.location.reload()
      }
    } catch (error) {
      console.error("[v0] Failed to upload prices:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Upload Price Data</DialogTitle>
            <DialogDescription>Upload historical price data in CSV format (date, price)</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="file">CSV File</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="file"
                  type="file"
                  accept=".csv"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  required
                />
              </div>
              <p className="text-xs text-muted-foreground">Format: date (YYYY-MM-DD), price (number)</p>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="overwrite"
                checked={overwrite}
                onCheckedChange={(checked) => setOverwrite(checked as boolean)}
              />
              <Label htmlFor="overwrite" className="text-sm font-normal">
                Overwrite existing price data
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !file}>
              <Upload className="mr-2 h-4 w-4" />
              {loading ? "Uploading..." : "Upload"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
