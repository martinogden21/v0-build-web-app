-- Allow null market_id in models table since we now use model_markets junction table
ALTER TABLE models ALTER COLUMN market_id DROP NOT NULL;
