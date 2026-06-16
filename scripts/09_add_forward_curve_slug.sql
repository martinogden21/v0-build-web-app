-- Add slug field to forward_curves table
ALTER TABLE forward_curves
ADD COLUMN IF NOT EXISTS slug VARCHAR(255) UNIQUE;

-- Create index for faster slug lookups
CREATE INDEX IF NOT EXISTS idx_forward_curves_slug ON forward_curves(slug);

-- Generate slugs for existing curves (if any)
UPDATE forward_curves
SET slug = LOWER(REGEXP_REPLACE(name, '[^a-zA-Z0-9]+', '-', 'g'))
WHERE slug IS NULL;
