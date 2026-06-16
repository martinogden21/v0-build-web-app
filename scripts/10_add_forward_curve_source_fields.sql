-- Add source type and generation fields to forward_curves table
ALTER TABLE forward_curves
ADD COLUMN source_type VARCHAR(20) DEFAULT 'imported' CHECK (source_type IN ('imported', 'generated')),
ADD COLUMN generation_method VARCHAR(50) CHECK (generation_method IN ('from_prices', 'from_curve', 'shape_applied', NULL)),
ADD COLUMN source_price_dataset_id UUID REFERENCES price_datasets(dataset_id) ON DELETE SET NULL,
ADD COLUMN source_curve_id UUID REFERENCES forward_curves(curve_id) ON DELETE SET NULL,
ADD COLUMN generation_params JSONB;

-- Add comments for documentation
COMMENT ON COLUMN forward_curves.source_type IS 'How the curve was created: imported or generated';
COMMENT ON COLUMN forward_curves.generation_method IS 'Method used if generated: from_prices, from_curve, or shape_applied';
COMMENT ON COLUMN forward_curves.source_price_dataset_id IS 'Reference to price dataset if generated from prices';
COMMENT ON COLUMN forward_curves.source_curve_id IS 'Reference to source curve if generated from another curve';
COMMENT ON COLUMN forward_curves.generation_params IS 'JSON parameters specific to the generation method';
