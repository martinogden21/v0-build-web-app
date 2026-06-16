-- Create forward_curves table
CREATE TABLE IF NOT EXISTS forward_curves (
    curve_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    market_id UUID NOT NULL REFERENCES markets(market_id) ON DELETE CASCADE,
    method VARCHAR(50) NOT NULL CHECK (method IN ('flat', 'linear', 'seasonal', 'market_quotes')),
    tenor_months INTEGER NOT NULL CHECK (tenor_months BETWEEN 1 AND 60),
    reference_date DATE NOT NULL,
    interpolation VARCHAR(50) DEFAULT 'linear' CHECK (interpolation IN ('linear', 'cubic', 'spline')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by TEXT
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_forward_curves_market_id ON forward_curves(market_id);
CREATE INDEX IF NOT EXISTS idx_forward_curves_ref_date ON forward_curves(market_id, reference_date DESC);
