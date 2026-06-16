-- Update models table to support multiple markets
-- Add status column if not exists
ALTER TABLE models ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'active';
ALTER TABLE models ADD COLUMN IF NOT EXISTS description TEXT;

-- Create model_markets junction table (links models to multiple markets)
CREATE TABLE IF NOT EXISTS model_markets (
  model_market_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id UUID NOT NULL REFERENCES models(model_id) ON DELETE CASCADE,
  market_id UUID NOT NULL REFERENCES markets(market_id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(model_id, market_id)
);

-- Create market_parameters table (one set per market in a model)
CREATE TABLE IF NOT EXISTS market_parameters (
  param_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id UUID NOT NULL REFERENCES models(model_id) ON DELETE CASCADE,
  market_id UUID NOT NULL REFERENCES markets(market_id) ON DELETE CASCADE,
  model_type VARCHAR(50) DEFAULT 'single_factor',
  distribution_type VARCHAR(50) DEFAULT 'lognormal',
  -- Implied volatility can be single value or monthly values (stored as JSONB)
  implied_volatility JSONB NOT NULL DEFAULT '{"type": "single", "value": 0.20}',
  mean_reversion NUMERIC(10, 1) DEFAULT 0.0,
  jump_volatility NUMERIC(10, 1) DEFAULT 0.0,
  jump_frequency NUMERIC(10, 1) DEFAULT 0.0,
  jump_filter NUMERIC(10, 1) DEFAULT 0.0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(model_id, market_id)
);

-- Create cross_market_parameters table (correlations between market pairs)
CREATE TABLE IF NOT EXISTS cross_market_parameters (
  cross_param_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id UUID NOT NULL REFERENCES models(model_id) ON DELETE CASCADE,
  market_id_1 UUID NOT NULL REFERENCES markets(market_id) ON DELETE CASCADE,
  market_id_2 UUID NOT NULL REFERENCES markets(market_id) ON DELETE CASCADE,
  correlation NUMERIC(5, 4) NOT NULL DEFAULT 0.0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(model_id, market_id_1, market_id_2)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_model_markets_model ON model_markets(model_id);
CREATE INDEX IF NOT EXISTS idx_model_markets_market ON model_markets(market_id);
CREATE INDEX IF NOT EXISTS idx_market_parameters_model ON market_parameters(model_id);
CREATE INDEX IF NOT EXISTS idx_market_parameters_market ON market_parameters(market_id);
CREATE INDEX IF NOT EXISTS idx_cross_market_parameters_model ON cross_market_parameters(model_id);
