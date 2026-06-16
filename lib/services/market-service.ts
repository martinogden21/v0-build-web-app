import { sql } from "@/lib/db"
import type { Market, MarketPrice, ForwardCurve, CurvePoint } from "@/lib/db"

export interface CreateMarketInput {
  name: string
  market_type: "gas" | "power" | "oil"
  region: "EU" | "US" | "Asia"
  unit: string
  currency: "EUR" | "USD" | "GBP"
  created_by?: string
}

export interface UploadPricesInput {
  market_id: string
  prices: Array<{ date: string; price: number }>
  overwrite: boolean
}

export interface BuildCurveInput {
  market_id: string
  method: "flat" | "linear" | "seasonal" | "market_quotes"
  tenor_months: number
  reference_date: string
  interpolation?: "linear" | "cubic" | "spline"
  created_by?: string
}

export class MarketService {
  /**
   * Create a new market
   */
  static async createMarket(input: CreateMarketInput): Promise<Market> {
    const result = await sql`
      INSERT INTO markets (name, market_type, region, unit, currency, created_by)
      VALUES (${input.name}, ${input.market_type}, ${input.region}, ${input.unit}, ${input.currency}, ${input.created_by || null})
      RETURNING *
    `
    return result[0] as Market
  }

  /**
   * Get all markets with optional filtering
   */
  static async getMarkets(params?: {
    page?: number
    limit?: number
    market_type?: string
    region?: string
  }): Promise<{ markets: Market[]; total: number }> {
    const page = params?.page || 1
    const limit = params?.limit || 20
    const offset = (page - 1) * limit

    let whereClause = sql``
    const conditions = []

    if (params?.market_type) {
      conditions.push(sql`market_type = ${params.market_type}`)
    }
    if (params?.region) {
      conditions.push(sql`region = ${params.region}`)
    }

    if (conditions.length > 0) {
      whereClause = sql`WHERE ${sql.join(conditions, sql` AND `)}`
    }

    const markets = await sql`
      SELECT * FROM markets
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `

    const countResult = await sql`
      SELECT COUNT(*) as total FROM markets
      ${whereClause}
    `

    return {
      markets: markets as Market[],
      total: Number.parseInt(countResult[0].total as string),
    }
  }

  /**
   * Get a single market by ID with statistics
   */
  static async getMarketById(market_id: string): Promise<
    | (Market & {
        price_data_count: number
        latest_price: number | null
        latest_date: string | null
      })
    | null
  > {
    const marketResult = await sql`
      SELECT 
        m.*,
        COUNT(mp.price_id) as price_data_count,
        MAX(mp.price) as latest_price,
        MAX(mp.price_date) as latest_date
      FROM markets m
      LEFT JOIN market_prices mp ON m.market_id = mp.market_id
      WHERE m.market_id = ${market_id}
      GROUP BY m.market_id
    `

    if (marketResult.length === 0) return null
    return marketResult[0] as any
  }

  /**
   * Upload price data for a market
   */
  static async uploadPrices(input: UploadPricesInput): Promise<{
    uploaded_count: number
    skipped_count: number
    date_range: { start: string; end: string }
    statistics: {
      min: number
      max: number
      mean: number
      std_dev: number
    }
  }> {
    // If overwrite, delete existing prices
    if (input.overwrite) {
      await sql`
        DELETE FROM market_prices
        WHERE market_id = ${input.market_id}
      `
    }

    let uploaded = 0
    let skipped = 0

    // Insert prices (skip duplicates if not overwriting)
    for (const { date, price } of input.prices) {
      try {
        await sql`
          INSERT INTO market_prices (market_id, price_date, price)
          VALUES (${input.market_id}, ${date}, ${price})
          ON CONFLICT (market_id, price_date) DO NOTHING
        `
        uploaded++
      } catch (error) {
        skipped++
      }
    }

    // Calculate statistics
    const statsResult = await sql`
      SELECT 
        MIN(price) as min,
        MAX(price) as max,
        AVG(price) as mean,
        STDDEV(price) as std_dev,
        MIN(price_date) as start_date,
        MAX(price_date) as end_date
      FROM market_prices
      WHERE market_id = ${input.market_id}
    `

    const stats = statsResult[0]

    return {
      uploaded_count: uploaded,
      skipped_count: skipped,
      date_range: {
        start: stats.start_date as string,
        end: stats.end_date as string,
      },
      statistics: {
        min: Number.parseFloat(stats.min as string),
        max: Number.parseFloat(stats.max as string),
        mean: Number.parseFloat(stats.mean as string),
        std_dev: Number.parseFloat(stats.std_dev as string) || 0,
      },
    }
  }

  /**
   * Get historical prices for a market
   */
  static async getMarketPrices(market_id: string, limit?: number): Promise<MarketPrice[]> {
    const prices = await sql`
      SELECT * FROM market_prices
      WHERE market_id = ${market_id}
      ORDER BY price_date DESC
      ${limit ? sql`LIMIT ${limit}` : sql``}
    `
    return prices as MarketPrice[]
  }

  /**
   * Build a forward curve (delegates to numerics layer via Python script)
   */
  static async buildCurve(input: BuildCurveInput): Promise<{
    curve_id: string
    curve_points: CurvePoint[]
  }> {
    // Get historical prices for curve construction
    const prices = await sql`
      SELECT price_date, price
      FROM market_prices
      WHERE market_id = ${input.market_id}
      ORDER BY price_date ASC
    `

    if (prices.length === 0) {
      throw new Error("No historical prices available for curve construction")
    }

    // For MVP, we'll use a simple flat curve based on latest price
    const latestPrice = Number.parseFloat(prices[prices.length - 1].price as string)
    const refDate = new Date(input.reference_date)

    // Create curve record
    const curveResult = await sql`
      INSERT INTO forward_curves (market_id, method, tenor_months, reference_date, interpolation, created_by)
      VALUES (${input.market_id}, ${input.method}, ${input.tenor_months}, ${input.reference_date}, ${input.interpolation || "linear"}, ${input.created_by || null})
      RETURNING *
    `

    const curve = curveResult[0] as ForwardCurve

    // Generate curve points (simplified - flat curve for MVP)
    const curvePoints: CurvePoint[] = []
    const totalDays = input.tenor_months * 30

    for (let day = 0; day <= totalDays; day += 7) {
      // Weekly points
      const pointDate = new Date(refDate)
      pointDate.setDate(pointDate.getDate() + day)

      const pointResult = await sql`
        INSERT INTO curve_points (curve_id, point_date, price, days_from_ref)
        VALUES (${curve.curve_id}, ${pointDate.toISOString().split("T")[0]}, ${latestPrice}, ${day})
        RETURNING *
      `

      curvePoints.push(pointResult[0] as CurvePoint)
    }

    return {
      curve_id: curve.curve_id,
      curve_points: curvePoints,
    }
  }

  /**
   * Get all curves for a market
   */
  static async getMarketCurves(market_id: string): Promise<ForwardCurve[]> {
    const curves = await sql`
      SELECT * FROM forward_curves
      WHERE market_id = ${market_id}
      ORDER BY created_at DESC
    `
    return curves as ForwardCurve[]
  }

  /**
   * Get a specific curve with its points
   */
  static async getCurveById(curve_id: string): Promise<
    | (ForwardCurve & {
        curve_points: CurvePoint[]
      })
    | null
  > {
    const curveResult = await sql`
      SELECT * FROM forward_curves
      WHERE curve_id = ${curve_id}
    `

    if (curveResult.length === 0) return null

    const curve = curveResult[0] as ForwardCurve

    const points = await sql`
      SELECT * FROM curve_points
      WHERE curve_id = ${curve_id}
      ORDER BY point_date ASC
    `

    return {
      ...curve,
      curve_points: points as CurvePoint[],
    }
  }
}
