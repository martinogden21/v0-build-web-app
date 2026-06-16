import { sql } from "@/lib/db"
import { isUUID } from "@/lib/utils/slug"

export interface PriceDataset {
  dataset_id: string
  market_id: string
  name: string
  source: string
  time_of_day: string
  status: string
  created_at: string
  updated_at: string
}

export interface PriceDatasetWithStats extends PriceDataset {
  record_count: number
  date_range_start: string | null
  date_range_end: string | null
}

export interface CreatePriceDatasetInput {
  market_id: string
  name: string
  source: string
  time_of_day: string
  status: string
}

export class PriceDatasetService {
  /**
   * Create a new price dataset
   */
  static async createDataset(input: CreatePriceDatasetInput): Promise<PriceDataset> {
    const result = await sql`
      INSERT INTO price_datasets (market_id, name, source, time_of_day, status)
      VALUES (${input.market_id}, ${input.name}, ${input.source}, ${input.time_of_day}, ${input.status})
      RETURNING *
    `
    return result[0] as PriceDataset
  }

  /**
   * Get all price datasets for a market
   */
  static async getDatasetsByMarket(market_id: string): Promise<PriceDataset[]> {
    const datasets = await sql`
      SELECT * FROM price_datasets
      WHERE market_id = ${market_id}
      ORDER BY created_at DESC
    `
    return datasets as PriceDataset[]
  }

  /**
   * Get a single dataset by ID with statistics
   */
  static async getDatasetById(dataset_id: string): Promise<PriceDatasetWithStats | null> {
    try {
      let result

      if (isUUID(dataset_id)) {
        // Query by UUID
        result = await sql`
          SELECT 
            pd.*,
            COUNT(mp.price_id) as record_count,
            MIN(mp.start_date) as date_range_start,
            MAX(mp.end_date) as date_range_end
          FROM price_datasets pd
          LEFT JOIN market_prices mp ON pd.dataset_id = mp.dataset_id
          WHERE pd.dataset_id = ${dataset_id}
          GROUP BY pd.dataset_id
        `
      } else {
        // Try to query by slug if column exists, otherwise return null
        try {
          result = await sql`
            SELECT 
              pd.*,
              COUNT(mp.price_id) as record_count,
              MIN(mp.start_date) as date_range_start,
              MAX(mp.end_date) as date_range_end
            FROM price_datasets pd
            LEFT JOIN market_prices mp ON pd.dataset_id = mp.dataset_id
            WHERE pd.slug = ${dataset_id}
            GROUP BY pd.dataset_id
          `
        } catch (slugError) {
          // Slug column doesn't exist, return null
          return null
        }
      }

      if (result.length === 0) return null
      return result[0] as PriceDatasetWithStats
    } catch (error) {
      // Handle any database errors gracefully
      console.error("[v0] Database error in getDatasetById:", error)
      return null
    }
  }

  /**
   * Update a price dataset
   */
  static async updateDataset(
    dataset_id: string,
    updates: Partial<Omit<PriceDataset, "dataset_id" | "created_at" | "updated_at">>,
  ): Promise<PriceDataset> {
    const setClauses = []
    const values = []

    if (updates.name !== undefined) {
      setClauses.push(sql`name = ${updates.name}`)
    }
    if (updates.source !== undefined) {
      setClauses.push(sql`source = ${updates.source}`)
    }
    if (updates.time_of_day !== undefined) {
      setClauses.push(sql`time_of_day = ${updates.time_of_day}`)
    }
    if (updates.status !== undefined) {
      setClauses.push(sql`status = ${updates.status}`)
    }

    setClauses.push(sql`updated_at = NOW()`)

    const result = await sql`
      UPDATE price_datasets
      SET ${sql.join(setClauses, sql`, `)}
      WHERE dataset_id = ${dataset_id}
      RETURNING *
    `

    return result[0] as PriceDataset
  }

  /**
   * Delete a price dataset
   */
  static async deleteDataset(dataset_id: string): Promise<void> {
    await sql`
      DELETE FROM price_datasets
      WHERE dataset_id = ${dataset_id}
    `
  }

  /**
   * Get prices for a dataset
   */
  static async getDatasetPrices(dataset_id: string, limit?: number): Promise<any[]> {
    const prices = await sql`
      SELECT * FROM market_prices
      WHERE dataset_id = ${dataset_id}
      ORDER BY start_date DESC
      ${limit ? sql`LIMIT ${limit}` : sql``}
    `
    return prices as any[]
  }

  /**
   * Import prices for a dataset
   */
  static async importPrices(
    dataset_id: string,
    prices: Array<{
      start_date: string
      end_date: string
      price: number
      type: string
      source: string
      timestamp?: string
    }>,
  ): Promise<{ imported: number; skipped: number }> {
    let imported = 0
    let skipped = 0

    for (const priceData of prices) {
      try {
        await sql`
          INSERT INTO market_prices (dataset_id, start_date, end_date, price, price_type, source, source_timestamp)
          VALUES (
            ${dataset_id}, 
            ${priceData.start_date}, 
            ${priceData.end_date},
            ${priceData.price}, 
            ${priceData.type}, 
            ${priceData.source},
            ${priceData.timestamp || new Date().toISOString()}
          )
          ON CONFLICT (dataset_id, start_date, end_date, source) DO NOTHING
        `
        imported++
      } catch (error) {
        console.error("[v0] Error importing price:", error)
        skipped++
      }
    }

    return { imported, skipped }
  }
}
