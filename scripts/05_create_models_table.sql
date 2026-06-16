-- Create models table
CREATE TABLE IF NOT EXISTS models (
    model_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    model_type VARCHAR(50) NOT NULL DEFAULT 'single_factor',
    framework VARCHAR(50) NOT NULL CHECK (framework IN ('gbm', 'mean_reverting', 'black')),
    market_id UUID NOT NULL REFERENCES markets(market_id) ON DELETE CASCADE,
    
    -- Model parameters stored as JSONB for flexibility
    parameters JSONB NOT NULL,
    
    -- Calibration results
    calibration_method VARCHAR(50) CHECK (calibration_method IN ('historical', 'implied')),
    calibration_period_days INTEGER,
    calibration_results JSONB,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by TEXT,
    
    UNIQUE(name)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_models_market_id ON models(market_id);

-- Create updated_at trigger
CREATE TRIGGER update_models_updated_at BEFORE UPDATE ON models
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
