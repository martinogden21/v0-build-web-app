-- Seed an example simulation
INSERT INTO simulations (
  simulation_id,
  name,
  description,
  model_id,
  num_simulations,
  seed,
  start_date,
  end_date,
  status
)
SELECT 
  gen_random_uuid(),
  'Q1 2026 Gas Price Forecast',
  'Monte Carlo simulation for European gas prices Q1 2026',
  (SELECT model_id FROM models WHERE name = 'European Gas Model' LIMIT 1),
  10000,
  42,
  '2026-01-01',
  '2026-03-31',
  'completed'
WHERE NOT EXISTS (SELECT 1 FROM simulations WHERE name = 'Q1 2026 Gas Price Forecast');

-- Add another example simulation
INSERT INTO simulations (
  simulation_id,
  name,
  description,
  model_id,
  num_simulations,
  seed,
  start_date,
  end_date,
  status
)
SELECT 
  gen_random_uuid(),
  'Annual 2026 Risk Analysis',
  'Full year simulation for VaR and risk metrics',
  (SELECT model_id FROM models WHERE name = 'European Gas Model' LIMIT 1),
  50000,
  123,
  '2026-01-01',
  '2026-12-31',
  'draft'
WHERE NOT EXISTS (SELECT 1 FROM simulations WHERE name = 'Annual 2026 Risk Analysis');
