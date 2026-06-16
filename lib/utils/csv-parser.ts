export interface PriceDataRow {
  date: string
  price: number
}

export interface CSVParseResult {
  success: boolean
  data?: PriceDataRow[]
  errors?: string[]
  rowCount?: number
}

export function parseCSV(csvContent: string): CSVParseResult {
  const errors: string[] = []
  const data: PriceDataRow[] = []

  try {
    const lines = csvContent.trim().split("\n")

    if (lines.length < 2) {
      return {
        success: false,
        errors: ["CSV file must contain at least a header row and one data row"],
      }
    }

    // Check header
    const header = lines[0].trim().toLowerCase()
    if (header !== "date,price") {
      errors.push('Header must be exactly "date,price"')
    }

    // Parse data rows
    const seenDates = new Set<string>()

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim()
      if (!line) continue // Skip empty lines

      const parts = line.split(",")
      if (parts.length !== 2) {
        errors.push(`Row ${i + 1}: Expected 2 columns, found ${parts.length}`)
        continue
      }

      const [dateStr, priceStr] = parts.map((p) => p.trim())

      // Validate date format (YYYY-MM-DD)
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/
      if (!dateRegex.test(dateStr)) {
        errors.push(`Row ${i + 1}: Invalid date format "${dateStr}". Expected YYYY-MM-DD`)
        continue
      }

      // Check for duplicate dates
      if (seenDates.has(dateStr)) {
        errors.push(`Row ${i + 1}: Duplicate date "${dateStr}"`)
        continue
      }
      seenDates.add(dateStr)

      // Validate date is valid
      const date = new Date(dateStr)
      if (isNaN(date.getTime())) {
        errors.push(`Row ${i + 1}: Invalid date "${dateStr}"`)
        continue
      }

      // Validate price
      const price = Number.parseFloat(priceStr)
      if (isNaN(price)) {
        errors.push(`Row ${i + 1}: Invalid price "${priceStr}". Must be a number`)
        continue
      }

      if (price <= 0) {
        errors.push(`Row ${i + 1}: Price must be positive, got ${price}`)
        continue
      }

      data.push({ date: dateStr, price })
    }

    if (data.length === 0 && errors.length > 0) {
      return {
        success: false,
        errors,
      }
    }

    return {
      success: errors.length === 0,
      data,
      errors: errors.length > 0 ? errors : undefined,
      rowCount: data.length,
    }
  } catch (error) {
    return {
      success: false,
      errors: [`Failed to parse CSV: ${error instanceof Error ? error.message : "Unknown error"}`],
    }
  }
}

export function generateSampleCSV(): string {
  const today = new Date()
  const lines = ["date,price"]

  for (let i = 30; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    const dateStr = date.toISOString().split("T")[0]
    const price = (25 + Math.random() * 10).toFixed(2)
    lines.push(`${dateStr},${price}`)
  }

  return lines.join("\n")
}
