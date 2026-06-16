-- Add name field to forward_curves table to match spec
ALTER TABLE forward_curves 
ADD COLUMN IF NOT EXISTS name VARCHAR(255);

-- Add status field for consistency with other entities
ALTER TABLE forward_curves 
ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'archived', 'draft'));

-- Update existing records to have a default name
UPDATE forward_curves 
SET name = CONCAT('Curve ', curve_id::text)
WHERE name IS NULL;
