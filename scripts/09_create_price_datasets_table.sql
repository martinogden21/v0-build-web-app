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

-- Update market_prices to reference price_datasets
ALTER TABLE market_prices 
  ADD COLUMN IF NOT EXISTS dataset_id INTEGER REFERENCES price_datasets(dataset_id) ON DELETE CASCADE;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_price_datasets_market ON price_datasets(market_id);
CREATE INDEX IF NOT EXISTS idx_market_prices_dataset ON market_prices(dataset_id);
