-- Create simulations table
CREATE TABLE IF NOT EXISTS simulations (
  simulation_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  model_id UUID REFERENCES models(model_id) ON DELETE SET NULL,
  num_simulations INTEGER NOT NULL DEFAULT 1000,
  seed INTEGER,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'running', 'completed', 'failed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index on model_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_simulations_model_id ON simulations(model_id);

-- Create index on status for filtering
CREATE INDEX IF NOT EXISTS idx_simulations_status ON simulations(status);
