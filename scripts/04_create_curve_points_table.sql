-- Create curve_points table for individual points on forward curves
CREATE TABLE IF NOT EXISTS curve_points (
    point_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    curve_id UUID NOT NULL REFERENCES forward_curves(curve_id) ON DELETE CASCADE,
    point_date DATE NOT NULL,
    price DECIMAL(18, 6) NOT NULL CHECK (price >= 0),
    days_from_ref INTEGER NOT NULL,
    UNIQUE(curve_id, point_date)
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_curve_points_curve_id ON curve_points(curve_id);
CREATE INDEX IF NOT EXISTS idx_curve_points_date ON curve_points(curve_id, point_date);
