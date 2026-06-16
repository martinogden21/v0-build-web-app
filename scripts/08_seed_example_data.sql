-- Seed example data for testing and demonstration
-- This script creates sample markets, price data, and models

-- Insert example markets
INSERT INTO markets (market_id, name, market_type, region, unit, currency, created_by)
VALUES 
  (gen_random_uuid(), 'TTF Natural Gas', 'gas', 'EU', 'EUR/MWh', 'EUR', 'system'),
  (gen_random_uuid(), 'Henry Hub Natural Gas', 'gas', 'US', 'USD/MMBtu', 'USD', 'system'),
  (gen_random_uuid(), 'Brent Crude Oil', 'oil', 'EU', 'USD/bbl', 'USD', 'system')
ON CONFLICT DO NOTHING;

-- Get the market IDs for inserting related data
DO $$
DECLARE
  ttf_market_id UUID;
  hh_market_id UUID;
  brent_market_id UUID;
  price_date DATE;
  base_price NUMERIC;
  random_factor NUMERIC;
BEGIN
  -- Get market IDs
  SELECT market_id INTO ttf_market_id FROM markets WHERE name = 'TTF Natural Gas' LIMIT 1;
  SELECT market_id INTO hh_market_id FROM markets WHERE name = 'Henry Hub Natural Gas' LIMIT 1;
  SELECT market_id INTO brent_market_id FROM markets WHERE name = 'Brent Crude Oil' LIMIT 1;

  -- Insert 365 days of sample price data for TTF (starting from 1 year ago)
  price_date := CURRENT_DATE - INTERVAL '365 days';
  base_price := 28.50;
  
  FOR i IN 0..364 LOOP
    random_factor := 0.95 + (random() * 0.1); -- Random factor between 0.95 and 1.05
    INSERT INTO market_prices (market_id, price_date, price)
    VALUES (
      ttf_market_id,
      price_date + (i || ' days')::INTERVAL,
      ROUND((base_price * random_factor + (random() * 4 - 2))::NUMERIC, 2)
    )
    ON CONFLICT (market_id, price_date) DO NOTHING;
  END LOOP;

  -- Insert 365 days of sample price data for Henry Hub
  price_date := CURRENT_DATE - INTERVAL '365 days';
  base_price := 3.50;
  
  FOR i IN 0..364 LOOP
    random_factor := 0.95 + (random() * 0.1);
    INSERT INTO market_prices (market_id, price_date, price)
    VALUES (
      hh_market_id,
      price_date + (i || ' days')::INTERVAL,
      ROUND((base_price * random_factor + (random() * 0.5 - 0.25))::NUMERIC, 2)
    )
    ON CONFLICT (market_id, price_date) DO NOTHING;
  END LOOP;

  -- Insert 365 days of sample price data for Brent Crude
  price_date := CURRENT_DATE - INTERVAL '365 days';
  base_price := 82.00;
  
  FOR i IN 0..364 LOOP
    random_factor := 0.95 + (random() * 0.1);
    INSERT INTO market_prices (market_id, price_date, price)
    VALUES (
      brent_market_id,
      price_date + (i || ' days')::INTERVAL,
      ROUND((base_price * random_factor + (random() * 8 - 4))::NUMERIC, 2)
    )
    ON CONFLICT (market_id, price_date) DO NOTHING;
  END LOOP;

  -- Insert example models
  INSERT INTO models (
    model_id, 
    name, 
    model_type, 
    framework, 
    market_id, 
    parameters, 
    calibration_config,
    calibration_results,
    created_by
  )
  VALUES (
    gen_random_uuid(),
    'TTF GBM Model',
    'single_factor',
    'gbm',
    ttf_market_id,
    '{"volatility": 0.25, "drift": 0.05}'::JSONB,
    '{"method": "historical", "period_days": 252}'::JSONB,
    '{"historical_volatility": 0.28, "historical_mean_return": 0.05, "data_points_used": 252, "calibration_date": "2024-01-15"}'::JSONB,
    'system'
  ),
  (
    gen_random_uuid(),
    'TTF Mean Reverting Model',
    'single_factor',
    'mean_reverting',
    ttf_market_id,
    '{"volatility": 0.30, "mean_reversion": 1.5, "long_term_mean": 28.5}'::JSONB,
    '{"method": "historical", "period_days": 252}'::JSONB,
    '{"historical_volatility": 0.30, "historical_mean_return": 0.02, "data_points_used": 252, "calibration_date": "2024-01-15"}'::JSONB,
    'system'
  )
  ON CONFLICT DO NOTHING;

END $$;

-- Verify data was inserted
SELECT 'Markets created:' as info, COUNT(*) as count FROM markets;
SELECT 'Price records created:' as info, COUNT(*) as count FROM market_prices;
SELECT 'Models created:' as info, COUNT(*) as count FROM models;
