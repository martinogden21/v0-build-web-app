-- Create price_datasets table to store price dataset metadata
CREATE TABLE IF NOT EXISTS price_datasets (
  dataset_id SERIAL PRIMARY KEY,
  market_id INTEGER REFERENCES markets(market_id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  source VARCHAR(100),
  time_of_day VARCHAR(50),
  status VARCHAR(20) DEFAULT 'active',
  record_count INTEGER DEFAULT 0,
  date_range_start DATE,
  date_range_end DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Update market_prices to use date ranges and reference price_datasets
ALTER TABLE market_prices 
  ADD COLUMN IF NOT EXISTS dataset_id INTEGER REFERENCES price_datasets(dataset_id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS start_date DATE,
  ADD COLUMN IF NOT EXISTS end_date DATE,
  ADD COLUMN IF NOT EXISTS price_type VARCHAR(50) DEFAULT 'spot',
  ADD COLUMN IF NOT EXISTS source VARCHAR(100),
  ADD COLUMN IF NOT EXISTS source_timestamp TIMESTAMP;

-- Migrate existing price_date data to start_date and end_date (same date for existing spot prices)
UPDATE market_prices 
SET start_date = price_date, 
    end_date = price_date 
WHERE start_date IS NULL AND price_date IS NOT NULL;

-- Update curve_points to use date ranges
ALTER TABLE curve_points
  ADD COLUMN IF NOT EXISTS start_date DATE,
  ADD COLUMN IF NOT EXISTS end_date DATE;

-- Migrate existing point_date data
UPDATE curve_points
SET start_date = point_date,
    end_date = point_date
WHERE start_date IS NULL AND point_date IS NOT NULL;

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_price_datasets_market ON price_datasets(market_id);
CREATE INDEX IF NOT EXISTS idx_market_prices_dataset ON market_prices(dataset_id);
CREATE INDEX IF NOT EXISTS idx_market_prices_dates ON market_prices(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_curve_points_dates ON curve_points(start_date, end_date);

-- Add comments for documentation
COMMENT ON TABLE price_datasets IS 'Stores metadata for price datasets (collections of price data)';
COMMENT ON COLUMN market_prices.start_date IS 'Start date of the delivery period';
COMMENT ON COLUMN market_prices.end_date IS 'End date of the delivery period';
COMMENT ON COLUMN market_prices.price_type IS 'Type of price: spot, forward, settlement';
COMMENT ON COLUMN market_prices.source IS 'Data source: ICE, Bloomberg, Manual, etc.';
COMMENT ON COLUMN market_prices.source_timestamp IS 'When this data was captured/imported';
