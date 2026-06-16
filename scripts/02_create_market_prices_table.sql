-- Create market_prices table for historical price data
CREATE TABLE IF NOT EXISTS market_prices (
    price_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    market_id UUID NOT NULL REFERENCES markets(market_id) ON DELETE CASCADE,
    price_date DATE NOT NULL,
    price DECIMAL(18, 6) NOT NULL CHECK (price >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(market_id, price_date)
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_market_prices_market_id ON market_prices(market_id);
CREATE INDEX IF NOT EXISTS idx_market_prices_date ON market_prices(market_id, price_date DESC);
