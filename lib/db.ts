import { neon } from "@neondatabase/serverless"

// Create a singleton SQL client
const sql = neon(process.env.DATABASE_URL!)

export { sql }

// Type definitions for database models
export interface Market {
  market_id: string
  name: string
  market_type: "gas" | "power" | "oil"
  region: "EU" | "US" | "Asia"
  unit: string
  currency: "EUR" | "USD" | "GBP"
  created_at: string
  updated_at: string
  created_by?: string
}

export interface MarketPrice {
  price_id: string
  market_id: string
  price_date: string
  price: number
  created_at: string
}

export interface ForwardCurve {
  curve_id: string
  market_id: string
  method: "flat" | "linear" | "seasonal" | "market_quotes"
  tenor_months: number
  reference_date: string
  interpolation: "linear" | "cubic" | "spline"
  created_at: string
  created_by?: string
}

export interface CurvePoint {
  point_id: string
  curve_id: string
  point_date: string
  price: number
  days_from_ref: number
}

export interface Model {
  model_id: string
  name: string
  model_type: string
  framework: "gbm" | "mean_reverting" | "black"
  market_id: string
  parameters: {
    volatility: number
    drift: number
    mean_reversion?: number
    long_term_mean?: number
  }
  calibration_method?: "historical" | "implied"
  calibration_period_days?: number
  calibration_results?: {
    historical_volatility: number
    historical_mean_return: number
    data_points_used: number
    calibration_date: string
  }
  created_at: string
  updated_at: string
  created_by?: string
}

export interface Analysis {
  analysis_id: string
  name: string
  model_id: string
  start_date: string
  end_date: string
  num_paths: number
  time_step_days: number
  random_seed?: number
  antithetic: boolean
  status: "queued" | "running" | "completed" | "failed"
  progress_percent: number
  error_message?: string
  created_at: string
  started_at?: string
  completed_at?: string
  created_by?: string
}

export interface AnalysisResult {
  result_id: string
  analysis_id: string
  mean_terminal_price: number
  std_dev: number
  p5: number
  p25: number
  p50: number
  p75: number
  p95: number
  realized_volatility: number
  curve_id?: string
  path_data_location?: string
  created_at: string
}
