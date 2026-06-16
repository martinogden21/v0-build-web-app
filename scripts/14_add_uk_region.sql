-- Add UK to the region check constraint and lng to market_type
ALTER TABLE markets DROP CONSTRAINT IF EXISTS markets_region_check;
ALTER TABLE markets ADD CONSTRAINT markets_region_check CHECK (region IN ('EU', 'US', 'Asia', 'UK'));

ALTER TABLE markets DROP CONSTRAINT IF EXISTS markets_market_type_check;
ALTER TABLE markets ADD CONSTRAINT markets_market_type_check CHECK (market_type IN ('gas', 'power', 'oil', 'lng'));
