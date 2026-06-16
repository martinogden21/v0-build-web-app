import { sql } from "@/lib/db"

export interface Model {
  model_id: string
  name: string
  description: string | null
  status: string
  created_at: string
  updated_at: string | null
}

export interface ModelWithMarkets extends Model {
  markets: ModelMarket[]
  market_count?: number
}

export interface ModelMarket {
  model_market_id: string
  model_id: string
  market_id: string
  market_name?: string
  created_at: string
}

export interface MarketParameter {
  parameter_id: string
  model_id: string
  market_id: string
  market_name?: string
  model_type: string
  distribution_type: string
  implied_volatility: number[]
  mean_reversion: number
  jump_volatility: number
  jump_frequency: number
  jump_filter: number
  created_at: string
  updated_at: string | null
}

export interface CrossMarketParameter {
  parameter_id: string
  model_id: string
  market_id_1: string
  market_id_2: string
  market_name_1?: string
  market_name_2?: string
  correlation: number
  created_at: string
  updated_at: string | null
}

export interface CreateModelInput {
  name: string
  description?: string
  status?: string
}

export interface CreateMarketParameterInput {
  model_id: string
  market_id: string
  model_type: string
  distribution_type: string
  implied_volatility: number[]
  mean_reversion: number
  jump_volatility: number
  jump_frequency: number
  jump_filter: number
}

export interface CreateCrossMarketParameterInput {
  model_id: string
  market_id_1: string
  market_id_2: string
  correlation: number
}

export class ModelService {
  /**
   * Get all models with market counts
   */
  static async getAllModels(): Promise<ModelWithMarkets[]> {
    try {
      const models = await sql`
        SELECT 
          m.*,
          COUNT(mm.model_market_id)::int as market_count
        FROM models m
        LEFT JOIN model_markets mm ON m.model_id = mm.model_id
        GROUP BY m.model_id
        ORDER BY m.created_at DESC
      `
      return models as ModelWithMarkets[]
    } catch (error) {
      console.error("[v0] Error fetching models:", error)
      return []
    }
  }

  /**
   * Get a single model with its markets
   */
  static async getModelById(model_id: string): Promise<ModelWithMarkets | null> {
    try {
      const models = await sql`
        SELECT * FROM models WHERE model_id = ${model_id}
      `
      if (models.length === 0) return null

      const model = models[0] as Model

      const markets = await sql`
        SELECT mm.*, mk.name as market_name
        FROM model_markets mm
        LEFT JOIN markets mk ON mm.market_id = mk.market_id
        WHERE mm.model_id = ${model_id}
        ORDER BY mm.created_at ASC
      `

      return {
        ...model,
        markets: markets as ModelMarket[],
      }
    } catch (error) {
      console.error("[v0] Error fetching model:", error)
      return null
    }
  }

  /**
   * Create a new model
   */
  static async createModel(input: CreateModelInput): Promise<Model> {
    const result = await sql`
      INSERT INTO models (name, description, status)
      VALUES (${input.name}, ${input.description || null}, ${input.status || "active"})
      RETURNING *
    `
    return result[0] as Model
  }

  /**
   * Update a model
   */
  static async updateModel(
    model_id: string,
    input: Partial<CreateModelInput>
  ): Promise<Model | null> {
    const result = await sql`
      UPDATE models
      SET 
        name = COALESCE(${input.name}, name),
        description = COALESCE(${input.description}, description),
        status = COALESCE(${input.status}, status),
        updated_at = NOW()
      WHERE model_id = ${model_id}
      RETURNING *
    `
    return result[0] as Model || null
  }

  /**
   * Delete a model
   */
  static async deleteModel(model_id: string): Promise<boolean> {
    const result = await sql`
      DELETE FROM models WHERE model_id = ${model_id}
      RETURNING model_id
    `
    return result.length > 0
  }

  /**
   * Add a market to a model
   */
  static async addMarketToModel(model_id: string, market_id: string): Promise<ModelMarket> {
    const result = await sql`
      INSERT INTO model_markets (model_id, market_id)
      VALUES (${model_id}, ${market_id})
      ON CONFLICT (model_id, market_id) DO NOTHING
      RETURNING *
    `
    return result[0] as ModelMarket
  }

  /**
   * Remove a market from a model
   */
  static async removeMarketFromModel(model_id: string, market_id: string): Promise<boolean> {
    const result = await sql`
      DELETE FROM model_markets 
      WHERE model_id = ${model_id} AND market_id = ${market_id}
      RETURNING model_market_id
    `
    return result.length > 0
  }

  /**
   * Get all markets for a model
   */
  static async getModelMarkets(model_id: string): Promise<ModelMarket[]> {
    const markets = await sql`
      SELECT mm.*, mk.name as market_name
      FROM model_markets mm
      LEFT JOIN markets mk ON mm.market_id = mk.market_id
      WHERE mm.model_id = ${model_id}
      ORDER BY mk.name ASC
    `
    return markets as ModelMarket[]
  }

  /**
   * Get market parameters for a model
   */
  static async getMarketParameters(model_id: string): Promise<MarketParameter[]> {
    const params = await sql`
      SELECT mp.*, mk.name as market_name
      FROM market_parameters mp
      LEFT JOIN markets mk ON mp.market_id = mk.market_id
      WHERE mp.model_id = ${model_id}
      ORDER BY mk.name ASC
    `
    return params as MarketParameter[]
  }

  /**
   * Get a single market parameter
   */
  static async getMarketParameterById(parameter_id: string): Promise<MarketParameter | null> {
    const params = await sql`
      SELECT mp.*, mk.name as market_name
      FROM market_parameters mp
      LEFT JOIN markets mk ON mp.market_id = mk.market_id
      WHERE mp.parameter_id = ${parameter_id}
    `
    return params[0] as MarketParameter || null
  }

  /**
   * Get market parameter by model and market
   */
  static async getMarketParameterByModelAndMarket(model_id: string, market_id: string): Promise<MarketParameter | null> {
    const params = await sql`
      SELECT mp.*, mk.name as market_name
      FROM market_parameters mp
      LEFT JOIN markets mk ON mp.market_id = mk.market_id
      WHERE mp.model_id = ${model_id} AND mp.market_id = ${market_id}
    `
    return params[0] as MarketParameter || null
  }

  /**
   * Create or update market parameters
   */
  static async upsertMarketParameter(input: CreateMarketParameterInput): Promise<MarketParameter> {
    const result = await sql`
      INSERT INTO market_parameters (
        model_id, market_id, model_type, distribution_type, 
        implied_volatility, mean_reversion, jump_volatility, 
        jump_frequency, jump_filter
      )
      VALUES (
        ${input.model_id}, ${input.market_id}, ${input.model_type}, 
        ${input.distribution_type}, ${JSON.stringify(input.implied_volatility)},
        ${input.mean_reversion}, ${input.jump_volatility}, 
        ${input.jump_frequency}, ${input.jump_filter}
      )
      ON CONFLICT (model_id, market_id) DO UPDATE SET
        model_type = EXCLUDED.model_type,
        distribution_type = EXCLUDED.distribution_type,
        implied_volatility = EXCLUDED.implied_volatility,
        mean_reversion = EXCLUDED.mean_reversion,
        jump_volatility = EXCLUDED.jump_volatility,
        jump_frequency = EXCLUDED.jump_frequency,
        jump_filter = EXCLUDED.jump_filter,
        updated_at = NOW()
      RETURNING *
    `
    return result[0] as MarketParameter
  }

  /**
   * Get cross-market parameters for a model
   */
  static async getCrossMarketParameters(model_id: string): Promise<CrossMarketParameter[]> {
    const params = await sql`
      SELECT 
        cmp.*,
        m1.name as market_name_1,
        m2.name as market_name_2
      FROM cross_market_parameters cmp
      LEFT JOIN markets m1 ON cmp.market_id_1 = m1.market_id
      LEFT JOIN markets m2 ON cmp.market_id_2 = m2.market_id
      WHERE cmp.model_id = ${model_id}
      ORDER BY m1.name, m2.name
    `
    return params as CrossMarketParameter[]
  }

  /**
   * Get a single cross-market parameter
   */
  static async getCrossMarketParameterById(parameter_id: string): Promise<CrossMarketParameter | null> {
    const params = await sql`
      SELECT 
        cmp.*,
        m1.name as market_name_1,
        m2.name as market_name_2
      FROM cross_market_parameters cmp
      LEFT JOIN markets m1 ON cmp.market_id_1 = m1.market_id
      LEFT JOIN markets m2 ON cmp.market_id_2 = m2.market_id
      WHERE cmp.parameter_id = ${parameter_id}
    `
    return params[0] as CrossMarketParameter || null
  }

  /**
   * Create or update cross-market parameter
   */
  static async upsertCrossMarketParameter(input: CreateCrossMarketParameterInput): Promise<CrossMarketParameter> {
    const result = await sql`
      INSERT INTO cross_market_parameters (model_id, market_id_1, market_id_2, correlation)
      VALUES (${input.model_id}, ${input.market_id_1}, ${input.market_id_2}, ${input.correlation})
      ON CONFLICT (model_id, market_id_1, market_id_2) DO UPDATE SET
        correlation = EXCLUDED.correlation,
        updated_at = NOW()
      RETURNING *
    `
    return result[0] as CrossMarketParameter
  }

  /**
   * Delete a cross-market parameter
   */
  static async deleteCrossMarketParameter(parameter_id: string): Promise<boolean> {
    const result = await sql`
      DELETE FROM cross_market_parameters WHERE parameter_id = ${parameter_id}
      RETURNING parameter_id
    `
    return result.length > 0
  }
}
