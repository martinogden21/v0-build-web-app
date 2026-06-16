import { sql } from "@/lib/db"
import { generateSlug, isUUID } from "@/lib/utils/slug"

export interface ForwardCurve {
  curve_id: string
  market_id: string
  name: string
  slug: string
  reference_date: string // asOfDate in spec
  method: string
  tenor_months: number
  interpolation: string
  status: string
  source_type: "imported" | "generated"
  generation_method?: "from_prices" | "from_curve" | "shape_applied"
  source_price_dataset_id?: string
  source_curve_id?: string
  generation_params?: Record<string, any>
  created_at: string
  created_by: string | null
}

export interface ForwardCurveWithStats extends ForwardCurve {
  point_count: number
  date_range_start: string | null
  date_range_end: string | null
}

export interface CurvePoint {
  point_id: string
  curve_id: string
  point_date: string // startDate in spec
  price: number
  days_from_ref: number
}

export interface CreateForwardCurveInput {
  market_id?: string | null
  name: string
  reference_date: string
  method: string
  tenor_months: number
  interpolation?: string
  status?: string
  source_type?: "imported" | "generated"
  generation_method?: "from_prices" | "from_curve" | "shape_applied"
  source_price_dataset_id?: string
  source_curve_id?: string
  generation_params?: Record<string, any>
}

export class ForwardCurveService {
  /**
   * Create a new forward curve
   */
  static async createCurve(input: CreateForwardCurveInput): Promise<ForwardCurve> {
    try {
      const slug = generateSlug(input.name)

      const result = await sql`
        INSERT INTO forward_curves (
          market_id, 
          name,
          slug,
          reference_date, 
          method, 
          tenor_months, 
          interpolation,
          status,
          source_type,
          generation_method,
          source_price_dataset_id,
          source_curve_id,
          generation_params
        )
        VALUES (
          ${input.market_id}, 
          ${input.name},
          ${slug},
          ${input.reference_date}, 
          ${input.method}, 
          ${input.tenor_months}, 
          ${input.interpolation || "linear"},
          ${input.status || "active"},
          ${input.source_type || "imported"},
          ${input.generation_method || null},
          ${input.source_price_dataset_id || null},
          ${input.source_curve_id || null},
          ${input.generation_params ? JSON.stringify(input.generation_params) : null}
        )
        RETURNING *
      `
      return result[0] as ForwardCurve
    } catch (error: any) {
      // If slug or source columns don't exist yet, fall back to basic insert
      if (
        error?.message?.includes("column") &&
        (error?.message?.includes("slug") || error?.message?.includes("source"))
      ) {
        console.log("[v0] New columns not found, falling back to basic insert. Run migration scripts 09 and 10.")

        const result = await sql`
          INSERT INTO forward_curves (
            market_id, 
            name,
            reference_date, 
            method, 
            tenor_months, 
            interpolation,
            status
          )
          VALUES (
            ${input.market_id}, 
            ${input.name},
            ${input.reference_date}, 
            ${input.method}, 
            ${input.tenor_months}, 
            ${input.interpolation || "linear"},
            ${input.status || "active"}
          )
          RETURNING *
        `
        return result[0] as ForwardCurve
      }

      // Re-throw other errors
      throw error
    }
  }

  /**
   * Get all forward curves for a market
   */
  static async getCurvesByMarket(market_id: string): Promise<ForwardCurve[]> {
    const curves = await sql`
      SELECT * FROM forward_curves
      WHERE market_id = ${market_id}
      ORDER BY reference_date DESC, created_at DESC
    `
    return curves as ForwardCurve[]
  }

  /**
   * Get all forward curves with statistics
   */
  static async getAllCurves(): Promise<ForwardCurveWithStats[]> {
    try {
      const curves = await sql`
        SELECT 
          fc.*,
          COUNT(cp.point_id)::int as point_count,
          MIN(cp.point_date) as date_range_start,
          MAX(cp.point_date) as date_range_end
        FROM forward_curves fc
        LEFT JOIN curve_points cp ON fc.curve_id = cp.curve_id
        GROUP BY fc.curve_id
        ORDER BY fc.created_at DESC
      `
      return curves as ForwardCurveWithStats[]
    } catch (error) {
      console.error("[v0] Error fetching all forward curves:", error)
      return []
    }
  }

  /**
   * Get a single curve by ID or slug with statistics
   */
  static async getCurveById(idOrSlug: string): Promise<ForwardCurveWithStats | null> {
    const isId = isUUID(idOrSlug)

    try {
      const result = await sql`
        SELECT 
          fc.*,
          COUNT(cp.point_id) as point_count,
          MIN(cp.point_date) as date_range_start,
          MAX(cp.point_date) as date_range_end
        FROM forward_curves fc
        LEFT JOIN curve_points cp ON fc.curve_id = cp.curve_id
        WHERE ${isId ? sql`fc.curve_id = ${idOrSlug}` : sql`fc.slug = ${idOrSlug}`}
        GROUP BY fc.curve_id
      `

      if (result.length === 0) return null
      return result[0] as ForwardCurveWithStats
    } catch (error: any) {
      // If slug column doesn't exist yet, fall back to UUID-only query
      if (error?.message?.includes("column") && error?.message?.includes("slug")) {
        console.log("[v0] Slug column not found, falling back to UUID-only query")

        // Only proceed if the input is a valid UUID
        if (!isId) {
          console.log("[v0] Cannot query by slug - column doesn't exist yet. Run migration script 09.")
          return null
        }

        const result = await sql`
          SELECT 
            fc.*,
            COUNT(cp.point_id) as point_count,
            MIN(cp.point_date) as date_range_start,
            MAX(cp.point_date) as date_range_end
          FROM forward_curves fc
          LEFT JOIN curve_points cp ON fc.curve_id = cp.curve_id
          WHERE fc.curve_id = ${idOrSlug}
          GROUP BY fc.curve_id
        `

        if (result.length === 0) return null
        return result[0] as ForwardCurveWithStats
      }

      // Re-throw other errors
      throw error
    }
  }

  /**
   * Update a forward curve
   */
  static async updateCurve(
    curve_id: string,
    updates: Partial<Omit<ForwardCurve, "curve_id" | "created_at" | "created_by">>,
  ): Promise<ForwardCurve> {
    const setClauses = []

    if (updates.name !== undefined) {
      setClauses.push(sql`name = ${updates.name}`)
      try {
        const slug = generateSlug(updates.name)
        setClauses.push(sql`slug = ${slug}`)
      } catch (error) {
        // Slug column might not exist yet
      }
    }
    if (updates.reference_date !== undefined) {
      setClauses.push(sql`reference_date = ${updates.reference_date}`)
    }
    if (updates.method !== undefined) {
      setClauses.push(sql`method = ${updates.method}`)
    }
    if (updates.tenor_months !== undefined) {
      setClauses.push(sql`tenor_months = ${updates.tenor_months}`)
    }
    if (updates.interpolation !== undefined) {
      setClauses.push(sql`interpolation = ${updates.interpolation}`)
    }
    if (updates.status !== undefined) {
      setClauses.push(sql`status = ${updates.status}`)
    }
    if (updates.source_type !== undefined) {
      setClauses.push(sql`source_type = ${updates.source_type}`)
    }
    if (updates.generation_method !== undefined) {
      setClauses.push(sql`generation_method = ${updates.generation_method}`)
    }
    if (updates.source_price_dataset_id !== undefined) {
      setClauses.push(sql`source_price_dataset_id = ${updates.source_price_dataset_id}`)
    }
    if (updates.source_curve_id !== undefined) {
      setClauses.push(sql`source_curve_id = ${updates.source_curve_id}`)
    }
    if (updates.generation_params !== undefined) {
      setClauses.push(sql`generation_params = ${JSON.stringify(updates.generation_params)}`)
    }

    try {
      const result = await sql`
        UPDATE forward_curves
        SET ${sql.join(setClauses, sql`, `)}
        WHERE curve_id = ${curve_id}
        RETURNING *
      `

      return result[0] as ForwardCurve
    } catch (error: any) {
      if (error?.message?.includes("column")) {
        console.log("[v0] Some columns don't exist yet. Run migration scripts 09 and 10.")
        // Filter out clauses that reference non-existent columns
        const basicClauses = setClauses.filter((_, index) => {
          const update = Object.keys(updates)[index]
          return ![
            "slug",
            "source_type",
            "generation_method",
            "source_price_dataset_id",
            "source_curve_id",
            "generation_params",
          ].includes(update)
        })

        if (basicClauses.length === 0) {
          throw new Error("No valid fields to update with current schema")
        }

        const result = await sql`
          UPDATE forward_curves
          SET ${sql.join(basicClauses, sql`, `)}
          WHERE curve_id = ${curve_id}
          RETURNING *
        `

        return result[0] as ForwardCurve
      }
      throw error
    }
  }

  /**
   * Delete a forward curve
   */
  static async deleteCurve(curve_id: string): Promise<void> {
    await sql`
      DELETE FROM forward_curves
      WHERE curve_id = ${curve_id}
    `
  }

  /**
   * Get curve points for a curve
   */
  static async getCurvePoints(curve_id: string, limit?: number): Promise<CurvePoint[]> {
    const points = await sql`
      SELECT * FROM curve_points
      WHERE curve_id = ${curve_id}
      ORDER BY point_date ASC
      ${limit ? sql`LIMIT ${limit}` : sql``}
    `
    return points as CurvePoint[]
  }

  /**
   * Import curve points for a curve
   */
  static async importCurvePoints(
    curve_id: string,
    referenceDate: string,
    points: Array<{
      point_date: string
      price: number
    }>,
  ): Promise<{ imported: number; skipped: number }> {
    let imported = 0
    let skipped = 0

    const refDate = new Date(referenceDate)

    for (const pointData of points) {
      try {
        const pointDate = new Date(pointData.point_date)
        const daysFromRef = Math.floor((pointDate.getTime() - refDate.getTime()) / (1000 * 60 * 60 * 24))

        await sql`
          INSERT INTO curve_points (curve_id, point_date, price, days_from_ref)
          VALUES (
            ${curve_id}, 
            ${pointData.point_date}, 
            ${pointData.price},
            ${daysFromRef}
          )
          ON CONFLICT (curve_id, point_date) DO UPDATE
          SET price = ${pointData.price}, days_from_ref = ${daysFromRef}
        `
        imported++
      } catch (error) {
        console.error("[v0] Error importing curve point:", error)
        skipped++
      }
    }

    return { imported, skipped }
  }

  /**
   * Delete all curve points for a curve
   */
  static async deleteCurvePoints(curve_id: string): Promise<void> {
    await sql`
      DELETE FROM curve_points
      WHERE curve_id = ${curve_id}
    `
  }
}
