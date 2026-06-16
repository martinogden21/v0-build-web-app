import { sql } from "@/lib/db"

export interface Simulation {
  simulation_id: string
  name: string
  description: string | null
  model_id: string | null
  num_simulations: number
  seed: number | null
  start_date: string
  end_date: string
  status: string
  created_at: string
  updated_at: string | null
}

export interface SimulationWithModel extends Simulation {
  model_name?: string
}

export class SimulationService {
  /**
   * Get all simulations with model names
   */
  static async getSimulations(): Promise<SimulationWithModel[]> {
    try {
      const simulations = await sql`
        SELECT 
          s.*,
          m.name as model_name
        FROM simulations s
        LEFT JOIN models m ON s.model_id = m.model_id
        ORDER BY s.created_at DESC
      `
      return simulations as SimulationWithModel[]
    } catch (error) {
      console.error("[v0] Error fetching simulations:", error)
      return []
    }
  }

  /**
   * Get a single simulation by ID
   */
  static async getSimulation(simulation_id: string): Promise<SimulationWithModel | null> {
    try {
      const simulations = await sql`
        SELECT 
          s.*,
          m.name as model_name
        FROM simulations s
        LEFT JOIN models m ON s.model_id = m.model_id
        WHERE s.simulation_id = ${simulation_id}
      `
      return simulations[0] as SimulationWithModel || null
    } catch (error) {
      console.error("[v0] Error fetching simulation:", error)
      return null
    }
  }

  /**
   * Create a new simulation
   */
  static async createSimulation(data: {
    name: string
    description?: string
    model_id?: string | null
    num_simulations?: number
    seed?: number | null
    start_date: string
    end_date: string
    status?: string
  }): Promise<Simulation> {
    const simulations = await sql`
      INSERT INTO simulations (
        simulation_id, name, description, model_id, num_simulations, seed, start_date, end_date, status
      ) VALUES (
        gen_random_uuid(),
        ${data.name},
        ${data.description || null},
        ${data.model_id || null},
        ${data.num_simulations || 1000},
        ${data.seed || null},
        ${data.start_date},
        ${data.end_date},
        ${data.status || 'draft'}
      )
      RETURNING *
    `
    return simulations[0] as Simulation
  }

  /**
   * Update an existing simulation
   */
  static async updateSimulation(simulation_id: string, data: {
    name?: string
    description?: string
    model_id?: string | null
    num_simulations?: number
    seed?: number | null
    start_date?: string
    end_date?: string
    status?: string
  }): Promise<Simulation | null> {
    const simulations = await sql`
      UPDATE simulations
      SET
        name = COALESCE(${data.name}, name),
        description = COALESCE(${data.description}, description),
        model_id = COALESCE(${data.model_id}, model_id),
        num_simulations = COALESCE(${data.num_simulations}, num_simulations),
        seed = COALESCE(${data.seed}, seed),
        start_date = COALESCE(${data.start_date}, start_date),
        end_date = COALESCE(${data.end_date}, end_date),
        status = COALESCE(${data.status}, status),
        updated_at = NOW()
      WHERE simulation_id = ${simulation_id}
      RETURNING *
    `
    return simulations[0] as Simulation || null
  }

  /**
   * Delete a simulation
   */
  static async deleteSimulation(simulation_id: string): Promise<boolean> {
    try {
      await sql`DELETE FROM simulations WHERE simulation_id = ${simulation_id}`
      return true
    } catch (error) {
      console.error("[v0] Error deleting simulation:", error)
      return false
    }
  }
}
