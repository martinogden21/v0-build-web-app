-- Create analyses table for simulation runs
CREATE TABLE IF NOT EXISTS analyses (
    analysis_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    model_id UUID NOT NULL REFERENCES models(model_id) ON DELETE CASCADE,
    
    -- Simulation configuration
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    num_paths INTEGER NOT NULL CHECK (num_paths BETWEEN 100 AND 100000),
    time_step_days INTEGER NOT NULL CHECK (time_step_days IN (1, 7)),
    random_seed INTEGER,
    antithetic BOOLEAN DEFAULT FALSE,
    
    -- Execution tracking
    status VARCHAR(50) NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'completed', 'failed')),
    progress_percent INTEGER DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
    error_message TEXT,
    
    -- Timing
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    
    created_by TEXT,
    
    UNIQUE(name)
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_analyses_model_id ON analyses(model_id);
CREATE INDEX IF NOT EXISTS idx_analyses_status ON analyses(status);
CREATE INDEX IF NOT EXISTS idx_analyses_created_at ON analyses(created_at DESC);
