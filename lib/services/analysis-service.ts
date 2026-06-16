import { sql } from "@/lib/db"
import type { Analysis, AnalysisResult } from "@/lib/db"
import { ModelService } from "./model-service"
import { MarketService } from "./market-service"

export interface CreateAnalysisInput {
  name: string
  model_id: string
  start_date: string
  end_date: string
  num_paths: number
  time_step_days: number
  random_seed?: number
  antithetic: boolean
  created_by?: string
}

export class AnalysisService {
  /**
   * Create and queue a new simulation analysis
   */
  static async createAnalysis(input: CreateAnalysisInput): Promise<Analysis> {
    // Validate model exists
    const model = await ModelService.getModelById(input.model_id)
    if (!model) {
      throw new Error("Model not found")
    }

    // Validate date range
    const startDate = new Date(input.start_date)
    const endDate = new Date(input.end_date)
    const daysDiff = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))

    if (daysDiff <= 0) {
      throw new Error("End date must be after start date")
    }

    if (daysDiff > 365 * 5) {
      throw new Error("Maximum simulation period is 5 years")
    }

    // Create analysis record
    const result = await sql`
      INSERT INTO analyses (
        name, model_id, start_date, end_date, 
        num_paths, time_step_days, random_seed, antithetic,
        status, created_by
      )
      VALUES (
        ${input.name}, ${input.model_id}, ${input.start_date}, ${input.end_date},
        ${input.num_paths}, ${input.time_step_days}, ${input.random_seed || null}, ${input.antithetic},
        'queued', ${input.created_by || null}
      )
      RETURNING *
    `

    const analysis = result[0] as Analysis

    // Queue simulation (in production, this would be a background job)
    // For MVP, we'll run it synchronously
    this.runSimulation(analysis.analysis_id).catch((error) => {
      console.error("[v0] Simulation failed:", error)
      this.updateAnalysisStatus(analysis.analysis_id, "failed", error.message)
    })

    return analysis
  }

  /**
   * Run the Monte Carlo simulation
   */
  private static async runSimulation(analysis_id: string): Promise<void> {
    // Update status to running
    await this.updateAnalysisStatus(analysis_id, "running")

    try {
      // Get analysis details
      const analysisResult = await sql`
        SELECT a.*, m.parameters, m.framework, m.market_id
        FROM analyses a
        JOIN models m ON a.model_id = m.model_id
        WHERE a.analysis_id = ${analysis_id}
      `

      const analysis = analysisResult[0] as any

      // Get latest forward curve or use latest price
      const curves = await MarketService.getMarketCurves(analysis.market_id)
      let initialPrice = 28.0 // Default

      if (curves.length > 0) {
        const latestCurve = await MarketService.getCurveById(curves[0].curve_id)
        if (latestCurve && latestCurve.curve_points.length > 0) {
          initialPrice = Number.parseFloat(latestCurve.curve_points[0].price as any)
        }
      } else {
        // Use latest market price
        const prices = await MarketService.getMarketPrices(analysis.market_id, 1)
        if (prices.length > 0) {
          initialPrice = Number.parseFloat(prices[0].price as any)
        }
      }

      // Calculate simulation parameters
      const startDate = new Date(analysis.start_date)
      const endDate = new Date(analysis.end_date)
      const numSteps = Math.floor(
        (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * analysis.time_step_days),
      )

      // Run simplified simulation (for MVP)
      const results = this.simulateGBM(
        initialPrice,
        analysis.parameters.drift || 0.05,
        analysis.parameters.volatility || 0.25,
        analysis.num_paths,
        numSteps,
        analysis.time_step_days / 252,
        analysis.random_seed,
        analysis.antithetic,
      )

      // Store results
      await sql`
        INSERT INTO analysis_results (
          analysis_id, mean_terminal_price, std_dev,
          p5, p25, p50, p75, p95, realized_volatility,
          curve_id
        )
        VALUES (
          ${analysis_id}, ${results.mean_terminal_price}, ${results.std_dev},
          ${results.p5}, ${results.p25}, ${results.p50}, ${results.p75}, ${results.p95},
          ${results.realized_volatility}, ${curves[0]?.curve_id || null}
        )
      `

      // Update status to completed
      await this.updateAnalysisStatus(analysis_id, "completed")
    } catch (error: any) {
      throw error
    }
  }

  /**
   * Simplified GBM simulation (TypeScript version for MVP)
   */
  private static simulateGBM(
    initialPrice: number,
    drift: number,
    volatility: number,
    numPaths: number,
    numSteps: number,
    dt: number,
    seed?: number,
    antithetic = false,
  ): {
    mean_terminal_price: number
    std_dev: number
    p5: number
    p25: number
    p50: number
    p75: number
    p95: number
    realized_volatility: number
  } {
    // Simple random number generator (for MVP)
    const terminalPrices: number[] = []

    for (let path = 0; path < numPaths; path++) {
      let price = initialPrice

      for (let step = 0; step < numSteps; step++) {
        const z = this.randomNormal()
        const driftTerm = (drift - 0.5 * volatility * volatility) * dt
        const diffusionTerm = volatility * Math.sqrt(dt) * z
        price = price * Math.exp(driftTerm + diffusionTerm)
      }

      terminalPrices.push(price)
    }

    // Calculate statistics
    terminalPrices.sort((a, b) => a - b)
    const mean = terminalPrices.reduce((a, b) => a + b, 0) / terminalPrices.length
    const variance = terminalPrices.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / terminalPrices.length
    const stdDev = Math.sqrt(variance)

    const p5 = terminalPrices[Math.floor(numPaths * 0.05)]
    const p25 = terminalPrices[Math.floor(numPaths * 0.25)]
    const p50 = terminalPrices[Math.floor(numPaths * 0.5)]
    const p75 = terminalPrices[Math.floor(numPaths * 0.75)]
    const p95 = terminalPrices[Math.floor(numPaths * 0.95)]

    return {
      mean_terminal_price: mean,
      std_dev: stdDev,
      p5,
      p25,
      p50,
      p75,
      p95,
      realized_volatility: volatility, // Simplified
    }
  }

  /**
   * Box-Muller transform for normal random numbers
   */
  private static randomNormal(): number {
    const u1 = Math.random()
    const u2 = Math.random()
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
  }

  /**
   * Update analysis status
   */
  private static async updateAnalysisStatus(
    analysis_id: string,
    status: "queued" | "running" | "completed" | "failed",
    errorMessage?: string,
  ): Promise<void> {
    const now = new Date().toISOString()

    if (status === "running") {
      await sql`
        UPDATE analyses
        SET status = ${status}, started_at = ${now}, progress_percent = 0
        WHERE analysis_id = ${analysis_id}
      `
    } else if (status === "completed") {
      await sql`
        UPDATE analyses
        SET status = ${status}, completed_at = ${now}, progress_percent = 100
        WHERE analysis_id = ${analysis_id}
      `
    } else if (status === "failed") {
      await sql`
        UPDATE analyses
        SET status = ${status}, completed_at = ${now}, error_message = ${errorMessage || "Unknown error"}
        WHERE analysis_id = ${analysis_id}
      `
    }
  }

  /**
   * Get analysis status
   */
  static async getAnalysisStatus(analysis_id: string): Promise<{
    analysis_id: string
    status: string
    progress_percent: number
    started_at?: string
    completed_at?: string
    error_message?: string
  } | null> {
    const result = await sql`
      SELECT analysis_id, status, progress_percent, started_at, completed_at, error_message
      FROM analyses
      WHERE analysis_id = ${analysis_id}
    `

    if (result.length === 0) return null
    return result[0] as any
  }

  /**
   * Get analysis results
   */
  static async getAnalysisResults(analysis_id: string): Promise<
    | (Analysis & {
        model_name: string
        summary_statistics: AnalysisResult
      })
    | null
  > {
    const result = await sql`
      SELECT 
        a.*,
        m.name as model_name,
        ar.*
      FROM analyses a
      JOIN models m ON a.model_id = m.model_id
      LEFT JOIN analysis_results ar ON a.analysis_id = ar.analysis_id
      WHERE a.analysis_id = ${analysis_id}
    `

    if (result.length === 0) return null
    return result[0] as any
  }

  /**
   * Get all analyses with optional filtering
   */
  static async getAnalyses(params?: {
    model_id?: string
    status?: string
    page?: number
    limit?: number
  }): Promise<{ analyses: any[]; total: number }> {
    const page = params?.page || 1
    const limit = params?.limit || 20
    const offset = (page - 1) * limit

    let whereClause = sql``
    const conditions = []

    if (params?.model_id) {
      conditions.push(sql`a.model_id = ${params.model_id}`)
    }
    if (params?.status) {
      conditions.push(sql`a.status = ${params.status}`)
    }

    if (conditions.length > 0) {
      whereClause = sql`WHERE ${sql.join(conditions, sql` AND `)}`
    }

    const analyses = await sql`
      SELECT 
        a.analysis_id,
        a.name,
        a.status,
        a.created_at,
        a.completed_at,
        m.name as model_name
      FROM analyses a
      JOIN models m ON a.model_id = m.model_id
      ${whereClause}
      ORDER BY a.created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `

    const countResult = await sql`
      SELECT COUNT(*) as total 
      FROM analyses a
      ${whereClause}
    `

    return {
      analyses: analyses as any[],
      total: Number.parseInt(countResult[0].total as string),
    }
  }

  /**
   * Delete an analysis
   */
  static async deleteAnalysis(analysis_id: string): Promise<void> {
    await sql`
      DELETE FROM analyses
      WHERE analysis_id = ${analysis_id}
    `
  }
}
