import { sql } from "@/lib/db"
import type { Model } from "@/lib/db"
import { MarketService } from "./market-service"

export interface CreateModelInput {
  name: string
  model_type: "single_factor"
  framework: "gbm" | "mean_reverting" | "black"
  market_id: string
  parameters: {
    volatility: number
    drift: number
    mean_reversion?: number
    long_term_mean?: number
  }
  calibration: {
    method: "historical" | "implied"
    period_days: number
  }
  created_by?: string
}

export interface UpdateModelInput {
  model_id: string
  parameters?: {
    volatility?: number
    drift?: number
    mean_reversion?: number
    long_term_mean?: number
  }
  calibration?: {
    method: "historical" | "implied"
    period_days: number
  }
}

export class ModelService {
  /**
   * Create a new model with calibration
   */
  static async createModel(input: CreateModelInput): Promise<Model> {
    // Validate market exists
    const market = await MarketService.getMarketById(input.market_id)
    if (!market) {
      throw new Error("Market not found")
    }

    // Get historical prices for calibration
    const prices = await MarketService.getMarketPrices(input.market_id, input.calibration.period_days)

    if (prices.length < 2) {
      throw new Error("Insufficient historical data for calibration")
    }

    // Perform calibration (simplified for MVP)
    const priceValues = prices.map((p) => Number.parseFloat(p.price as any))
    const calibrationResults = this.calibrateModel(input.framework, priceValues, input.calibration.period_days)

    // Create model record
    const result = await sql`
      INSERT INTO models (
        name, model_type, framework, market_id, 
        parameters, calibration_method, calibration_period_days, 
        calibration_results, created_by
      )
      VALUES (
        ${input.name}, ${input.model_type}, ${input.framework}, ${input.market_id},
        ${JSON.stringify(input.parameters)}, ${input.calibration.method}, ${input.calibration.period_days},
        ${JSON.stringify(calibrationResults)}, ${input.created_by || null}
      )
      RETURNING *
    `

    return result[0] as Model
  }

  /**
   * Calibrate model parameters from historical data
   */
  private static calibrateModel(
    framework: string,
    prices: number[],
    periodDays: number,
  ): {
    historical_volatility: number
    historical_mean_return: number
    data_points_used: number
    calibration_date: string
  } {
    // Calculate log returns
    const returns: number[] = []
    for (let i = 1; i < prices.length; i++) {
      returns.push(Math.log(prices[i] / prices[i - 1]))
    }

    // Calculate statistics
    const meanReturn = returns.reduce((a, b) => a + b, 0) / returns.length
    const variance = returns.reduce((a, b) => a + Math.pow(b - meanReturn, 2), 0) / returns.length
    const volatility = Math.sqrt(variance)

    // Annualize (assuming daily data)
    const annualizedReturn = meanReturn * 252
    const annualizedVolatility = volatility * Math.sqrt(252)

    return {
      historical_volatility: annualizedVolatility,
      historical_mean_return: annualizedReturn,
      data_points_used: returns.length,
      calibration_date: new Date().toISOString(),
    }
  }

  /**
   * Get all models with optional filtering
   */
  static async getModels(params?: {
    market_id?: string
    page?: number
    limit?: number
  }): Promise<{ models: Model[]; total: number }> {
    const page = params?.page || 1
    const limit = params?.limit || 20
    const offset = (page - 1) * limit

    let whereClause = sql``
    if (params?.market_id) {
      whereClause = sql`WHERE market_id = ${params.market_id}`
    }

    const models = await sql`
      SELECT * FROM models
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `

    const countResult = await sql`
      SELECT COUNT(*) as total FROM models
      ${whereClause}
    `

    return {
      models: models as Model[],
      total: Number.parseInt(countResult[0].total as string),
    }
  }

  /**
   * Get a single model by ID with market info
   */
  static async getModelById(model_id: string): Promise<
    | (Model & {
        market_name: string
      })
    | null
  > {
    const result = await sql`
      SELECT m.*, mk.name as market_name
      FROM models m
      JOIN markets mk ON m.market_id = mk.market_id
      WHERE m.model_id = ${model_id}
    `

    if (result.length === 0) return null
    return result[0] as any
  }

  /**
   * Update model parameters and recalibrate
   */
  static async updateModel(input: UpdateModelInput): Promise<Model> {
    const model = await this.getModelById(input.model_id)
    if (!model) {
      throw new Error("Model not found")
    }

    // Merge parameters
    const updatedParameters = {
      ...model.parameters,
      ...input.parameters,
    }

    let calibrationResults = model.calibration_results

    // Recalibrate if calibration settings changed
    if (input.calibration) {
      const prices = await MarketService.getMarketPrices(model.market_id, input.calibration.period_days)
      const priceValues = prices.map((p) => Number.parseFloat(p.price as any))
      calibrationResults = this.calibrateModel(model.framework, priceValues, input.calibration.period_days)
    }

    // Update model
    const result = await sql`
      UPDATE models
      SET 
        parameters = ${JSON.stringify(updatedParameters)},
        calibration_method = ${input.calibration?.method || model.calibration_method},
        calibration_period_days = ${input.calibration?.period_days || model.calibration_period_days},
        calibration_results = ${JSON.stringify(calibrationResults)},
        updated_at = CURRENT_TIMESTAMP
      WHERE model_id = ${input.model_id}
      RETURNING *
    `

    return result[0] as Model
  }

  /**
   * Delete a model
   */
  static async deleteModel(model_id: string): Promise<void> {
    await sql`
      DELETE FROM models
      WHERE model_id = ${model_id}
    `
  }
}
