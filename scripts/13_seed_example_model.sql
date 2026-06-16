-- Seed an example model with 3 markets using UUIDs

-- First, ensure we have markets to reference (using gen_random_uuid for new entries)
INSERT INTO markets (market_id, name, market_type, region, unit, currency, status)
VALUES 
  (gen_random_uuid(), 'TTF', 'gas', 'EU', 'MWh', 'EUR', 'active'),
  (gen_random_uuid(), 'NBP', 'gas', 'UK', 'therm', 'GBP', 'active'),
  (gen_random_uuid(), 'JKM', 'lng', 'Asia', 'MMBtu', 'USD', 'active')
ON CONFLICT DO NOTHING;

-- Create an example model (using existing schema with required fields)
INSERT INTO models (model_id, name, model_type, framework, market_id, parameters, description, status)
SELECT 
  gen_random_uuid(),
  'European Gas Model',
  'single_factor',
  'mean_reverting',
  (SELECT market_id FROM markets WHERE name = 'TTF' LIMIT 1),
  '{"volatility": 0.32, "mean_reversion": 2.5}'::jsonb,
  'Multi-market stochastic model for European and Asian gas markets',
  'active'
WHERE NOT EXISTS (SELECT 1 FROM models WHERE name = 'European Gas Model');

-- Link markets to the model (using subqueries to get the IDs)
INSERT INTO model_markets (model_id, market_id)
SELECT 
  (SELECT model_id FROM models WHERE name = 'European Gas Model' LIMIT 1),
  market_id
FROM markets 
WHERE name IN ('TTF', 'NBP', 'JKM')
ON CONFLICT (model_id, market_id) DO NOTHING;

-- Add market parameters for TTF
INSERT INTO market_parameters (model_id, market_id, model_type, distribution_type, implied_volatility, mean_reversion, jump_volatility, jump_frequency, jump_filter)
SELECT 
  (SELECT model_id FROM models WHERE name = 'European Gas Model' LIMIT 1),
  (SELECT market_id FROM markets WHERE name = 'TTF' LIMIT 1),
  'single_factor', 'lognormal', '[0.32, 0.35, 0.30, 0.28, 0.25, 0.22, 0.20, 0.22, 0.25, 0.28, 0.30, 0.32]', 2.5, 0.4, 0.5, 0.3
ON CONFLICT (model_id, market_id) DO UPDATE SET
  model_type = EXCLUDED.model_type,
  distribution_type = EXCLUDED.distribution_type,
  implied_volatility = EXCLUDED.implied_volatility,
  mean_reversion = EXCLUDED.mean_reversion,
  jump_volatility = EXCLUDED.jump_volatility,
  jump_frequency = EXCLUDED.jump_frequency,
  jump_filter = EXCLUDED.jump_filter;

-- Add market parameters for NBP
INSERT INTO market_parameters (model_id, market_id, model_type, distribution_type, implied_volatility, mean_reversion, jump_volatility, jump_frequency, jump_filter)
SELECT 
  (SELECT model_id FROM models WHERE name = 'European Gas Model' LIMIT 1),
  (SELECT market_id FROM markets WHERE name = 'NBP' LIMIT 1),
  'single_factor', 'lognormal', '[0.30, 0.33, 0.28, 0.26, 0.23, 0.20, 0.18, 0.20, 0.23, 0.26, 0.28, 0.30]', 2.2, 0.3, 0.4, 0.2
ON CONFLICT (model_id, market_id) DO UPDATE SET
  model_type = EXCLUDED.model_type,
  distribution_type = EXCLUDED.distribution_type,
  implied_volatility = EXCLUDED.implied_volatility,
  mean_reversion = EXCLUDED.mean_reversion,
  jump_volatility = EXCLUDED.jump_volatility,
  jump_frequency = EXCLUDED.jump_frequency,
  jump_filter = EXCLUDED.jump_filter;

-- Add market parameters for JKM
INSERT INTO market_parameters (model_id, market_id, model_type, distribution_type, implied_volatility, mean_reversion, jump_volatility, jump_frequency, jump_filter)
SELECT 
  (SELECT model_id FROM models WHERE name = 'European Gas Model' LIMIT 1),
  (SELECT market_id FROM markets WHERE name = 'JKM' LIMIT 1),
  'single_factor', 'lognormal', '[0.40, 0.42, 0.38, 0.35, 0.32, 0.30, 0.28, 0.30, 0.33, 0.36, 0.38, 0.40]', 1.8, 0.5, 0.6, 0.4
ON CONFLICT (model_id, market_id) DO UPDATE SET
  model_type = EXCLUDED.model_type,
  distribution_type = EXCLUDED.distribution_type,
  implied_volatility = EXCLUDED.implied_volatility,
  mean_reversion = EXCLUDED.mean_reversion,
  jump_volatility = EXCLUDED.jump_volatility,
  jump_frequency = EXCLUDED.jump_frequency,
  jump_filter = EXCLUDED.jump_filter;

-- Add cross-market correlations (TTF-NBP)
INSERT INTO cross_market_parameters (model_id, market_id_1, market_id_2, correlation)
SELECT 
  (SELECT model_id FROM models WHERE name = 'European Gas Model' LIMIT 1),
  (SELECT market_id FROM markets WHERE name = 'TTF' LIMIT 1),
  (SELECT market_id FROM markets WHERE name = 'NBP' LIMIT 1),
  0.85
ON CONFLICT (model_id, market_id_1, market_id_2) DO UPDATE SET correlation = EXCLUDED.correlation;

-- Add cross-market correlations (TTF-JKM)
INSERT INTO cross_market_parameters (model_id, market_id_1, market_id_2, correlation)
SELECT 
  (SELECT model_id FROM models WHERE name = 'European Gas Model' LIMIT 1),
  (SELECT market_id FROM markets WHERE name = 'TTF' LIMIT 1),
  (SELECT market_id FROM markets WHERE name = 'JKM' LIMIT 1),
  0.65
ON CONFLICT (model_id, market_id_1, market_id_2) DO UPDATE SET correlation = EXCLUDED.correlation;

-- Add cross-market correlations (NBP-JKM)
INSERT INTO cross_market_parameters (model_id, market_id_1, market_id_2, correlation)
SELECT 
  (SELECT model_id FROM models WHERE name = 'European Gas Model' LIMIT 1),
  (SELECT market_id FROM markets WHERE name = 'NBP' LIMIT 1),
  (SELECT market_id FROM markets WHERE name = 'JKM' LIMIT 1),
  0.55
ON CONFLICT (model_id, market_id_1, market_id_2) DO UPDATE SET correlation = EXCLUDED.correlation;
