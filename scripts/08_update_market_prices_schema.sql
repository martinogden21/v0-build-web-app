-- Add additional fields to market_prices table for multi-source support
ALTER TABLE market_prices 
DROP CONSTRAINT IF EXISTS market_prices_market_id_price_date_key;

ALTER TABLE market_prices
ADD COLUMN IF NOT EXISTS price_type VARCHAR(50) DEFAULT 'spot',
ADD COLUMN IF NOT EXISTS source VARCHAR(100),
ADD COLUMN IF NOT EXISTS source_timestamp TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS time_of_day VARCHAR(50) DEFAULT 'European Close';

-- Update unique constraint to include source
ALTER TABLE market_prices
ADD CONSTRAINT market_prices_unique_entry 
UNIQUE(market_id, price_date, price_type, source);

-- Add index for source queries
CREATE INDEX IF NOT EXISTS idx_market_prices_source ON market_prices(market_id, source);

COMMENT ON COLUMN market_prices.price_type IS 'Type of price: spot, forward, settlement';
COMMENT ON COLUMN market_prices.source IS 'Data source: ICE, Bloomberg, Manual, etc.';
COMMENT ON COLUMN market_prices.source_timestamp IS 'When this data was captured/imported';
COMMENT ON COLUMN market_prices.time_of_day IS 'Time reference: European Close, US Close, etc.';
