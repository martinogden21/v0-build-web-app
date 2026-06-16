"""
Forward Curve Builder - Numerics Layer
Pure mathematical functions for building forward curves from historical data.
"""

import numpy as np
from datetime import datetime, timedelta
from typing import List, Tuple, Dict


def build_flat_curve(
    reference_price: float,
    reference_date: datetime,
    tenor_months: int,
    time_step_days: int = 1
) -> List[Tuple[datetime, float]]:
    """
    Build a flat forward curve where all future prices equal the reference price.
    
    Args:
        reference_price: The price to use for all forward dates
        reference_date: Starting date for the curve
        tenor_months: Number of months to project forward
        time_step_days: Days between curve points (default: 1 for daily)
    
    Returns:
        List of (date, price) tuples
    """
    curve_points = []
    total_days = tenor_months * 30  # Approximate days
    
    for day in range(0, total_days + 1, time_step_days):
        future_date = reference_date + timedelta(days=day)
        curve_points.append((future_date, reference_price))
    
    return curve_points


def build_linear_curve(
    historical_prices: List[Tuple[datetime, float]],
    reference_date: datetime,
    tenor_months: int,
    time_step_days: int = 1
) -> List[Tuple[datetime, float]]:
    """
    Build a forward curve using linear extrapolation from recent price trend.
    
    Args:
        historical_prices: List of (date, price) tuples
        reference_date: Starting date for the curve
        tenor_months: Number of months to project forward
        time_step_days: Days between curve points
    
    Returns:
        List of (date, price) tuples
    """
    if not historical_prices:
        raise ValueError("No historical prices provided")
    
    # Sort by date
    sorted_prices = sorted(historical_prices, key=lambda x: x[0])
    
    # Use last 30 days to calculate trend
    recent_prices = sorted_prices[-30:]
    
    if len(recent_prices) < 2:
        # Not enough data for trend, use flat curve
        last_price = sorted_prices[-1][1]
        return build_flat_curve(last_price, reference_date, tenor_months, time_step_days)
    
    # Calculate linear trend
    dates_numeric = np.array([(d - recent_prices[0][0]).days for d, _ in recent_prices])
    prices = np.array([p for _, p in recent_prices])
    
    # Linear regression
    coeffs = np.polyfit(dates_numeric, prices, 1)
    slope, intercept = coeffs[0], coeffs[1]
    
    # Build curve
    curve_points = []
    total_days = tenor_months * 30
    ref_days = (reference_date - recent_prices[0][0]).days
    
    for day in range(0, total_days + 1, time_step_days):
        future_date = reference_date + timedelta(days=day)
        days_from_start = ref_days + day
        projected_price = max(0.01, slope * days_from_start + intercept)  # Ensure positive
        curve_points.append((future_date, projected_price))
    
    return curve_points


def calculate_historical_statistics(
    prices: List[float]
) -> Dict[str, float]:
    """
    Calculate statistical measures from historical prices.
    
    Args:
        prices: List of historical prices
    
    Returns:
        Dictionary with min, max, mean, std_dev, volatility
    """
    if not prices:
        return {
            "min": 0.0,
            "max": 0.0,
            "mean": 0.0,
            "std_dev": 0.0,
            "volatility": 0.0
        }
    
    prices_array = np.array(prices)
    
    # Calculate returns for volatility
    if len(prices) > 1:
        returns = np.diff(np.log(prices_array))
        volatility = np.std(returns) * np.sqrt(252)  # Annualized
    else:
        volatility = 0.0
    
    return {
        "min": float(np.min(prices_array)),
        "max": float(np.max(prices_array)),
        "mean": float(np.mean(prices_array)),
        "std_dev": float(np.std(prices_array)),
        "volatility": float(volatility)
    }


# Test the functions
if __name__ == "__main__":
    # Test flat curve
    ref_date = datetime(2024, 1, 1)
    flat_curve = build_flat_curve(28.5, ref_date, 12, 30)
    print(f"Flat curve: {len(flat_curve)} points")
    print(f"First point: {flat_curve[0]}")
    print(f"Last point: {flat_curve[-1]}")
    
    # Test linear curve
    historical = [(datetime(2024, 1, 1) + timedelta(days=i), 28.0 + i * 0.1) 
                  for i in range(60)]
    linear_curve = build_linear_curve(historical, ref_date, 12, 30)
    print(f"\nLinear curve: {len(linear_curve)} points")
    print(f"First point: {linear_curve[0]}")
    print(f"Last point: {linear_curve[-1]}")
    
    # Test statistics
    prices = [28.0 + i * 0.1 for i in range(60)]
    stats = calculate_historical_statistics(prices)
    print(f"\nStatistics: {stats}")
