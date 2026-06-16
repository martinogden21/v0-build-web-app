-- Create markets table
CREATE TABLE IF NOT EXISTS markets (
    market_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    market_type VARCHAR(50) NOT NULL CHECK (market_type IN ('gas', 'power', 'oil')),
    region VARCHAR(50) NOT NULL CHECK (region IN ('EU', 'US', 'Asia')),
    unit VARCHAR(50) NOT NULL,
    currency VARCHAR(10) NOT NULL CHECK (currency IN ('EUR', 'USD', 'GBP')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by TEXT,
    UNIQUE(name)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_markets_type_region ON markets(market_type, region);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_markets_updated_at BEFORE UPDATE ON markets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
