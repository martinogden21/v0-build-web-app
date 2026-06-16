-- Allow forward curves to be created without a market
ALTER TABLE forward_curves ALTER COLUMN market_id DROP NOT NULL;
