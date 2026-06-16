-- Create analysis_results table for storing simulation results
CREATE TABLE IF NOT EXISTS analysis_results (
    result_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    analysis_id UUID NOT NULL REFERENCES analyses(analysis_id) ON DELETE CASCADE,
    
    -- Summary statistics
    mean_terminal_price DECIMAL(18, 6),
    std_dev DECIMAL(18, 6),
    p5 DECIMAL(18, 6),
    p25 DECIMAL(18, 6),
    p50 DECIMAL(18, 6),
    p75 DECIMAL(18, 6),
    p95 DECIMAL(18, 6),
    realized_volatility DECIMAL(18, 6),
    
    -- Reference to forward curve used
    curve_id UUID REFERENCES forward_curves(curve_id),
    
    -- Full path data stored as compressed JSONB or reference to file storage
    -- For MVP, we'll store summary only. Full paths can be generated on-demand
    path_data_location TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(analysis_id)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_analysis_results_analysis_id ON analysis_results(analysis_id);
