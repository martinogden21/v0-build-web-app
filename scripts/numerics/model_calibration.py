"""
Model Calibration - Numerics Layer
Pure mathematical functions for calibrating stochastic models.
"""

import numpy as np
from typing import List, Tuple, Dict
from datetime import datetime


def calibrate_gbm_historical(
    prices: List[float],
    period_days: int = 252
) -> Dict[str, float]:
    """
    Calibrate Geometric Brownian Motion parameters from historical data.
    
    GBM: dS = μS dt + σS dW
    
    Args:
        prices: Historical price series
        period_days: Number of days to use for calibration
    
    Returns:
        Dictionary with drift (μ), volatility (σ), and metadata
    """
    if len(prices) < 2:
        raise ValueError("Need at least 2 prices for calibration")
    
    # Use most recent period_days
    recent_prices = prices[-period_days:] if len(prices) > period_days else prices
    prices_array = np.array(recent_prices)
    
    # Calculate log returns
    log_returns = np.diff(np.log(prices_array))
    
    # Estimate parameters
    mean_return = np.mean(log_returns)
    volatility = np.std(log_returns)
    
    # Annualize (assuming daily data)
    drift_annual = mean_return * 252
    volatility_annual = volatility * np.sqrt(252)
    
    return {
        "drift": float(drift_annual),
        "volatility": float(volatility_annual),
        "historical_mean_return": float(mean_return),
        "historical_volatility": float(volatility),
        "data_points_used": len(log_returns),
        "calibration_date": datetime.now().isoformat()
    }


def calibrate_mean_reverting_historical(
    prices: List[float],
    period_days: int = 252
) -> Dict[str, float]:
    """
    Calibrate Mean Reverting (Ornstein-Uhlenbeck) parameters from historical data.
    
    OU Process: dX = κ(θ - X) dt + σ dW
    
    Args:
        prices: Historical price series
        period_days: Number of days to use for calibration
    
    Returns:
        Dictionary with mean_reversion (κ), long_term_mean (θ), volatility (σ)
    """
    if len(prices) < 2:
        raise ValueError("Need at least 2 prices for calibration")
    
    # Use most recent period_days
    recent_prices = prices[-period_days:] if len(prices) > period_days else prices
    prices_array = np.array(recent_prices)
    
    # Estimate long-term mean
    long_term_mean = np.mean(prices_array)
    
    # Calculate deviations from mean
    deviations = prices_array - long_term_mean
    
    # Estimate mean reversion speed using AR(1) approximation
    # X(t+1) - θ = φ(X(t) - θ) + ε
    # κ = -log(φ) / Δt
    if len(deviations) > 1:
        lagged_dev = deviations[:-1]
        current_dev = deviations[1:]
        
        # Simple linear regression
        phi = np.sum(lagged_dev * current_dev) / np.sum(lagged_dev ** 2)
        phi = max(0.01, min(0.99, phi))  # Bound phi
        
        # Mean reversion speed (assuming daily data, Δt = 1/252)
        kappa = -np.log(phi) * 252
        
        # Estimate volatility from residuals
        residuals = current_dev - phi * lagged_dev
        volatility = np.std(residuals) * np.sqrt(252)
    else:
        kappa = 1.0
        volatility = np.std(prices_array) * 0.1
    
    return {
        "mean_reversion": float(kappa),
        "long_term_mean": float(long_term_mean),
        "volatility": float(volatility),
        "data_points_used": len(prices_array),
        "calibration_date": datetime.now().isoformat()
    }


# Test the functions
if __name__ == "__main__":
    # Generate synthetic price data
    np.random.seed(42)
    
    # Test GBM calibration
    print("Testing GBM Calibration:")
    S0 = 28.0
    mu = 0.05
    sigma = 0.25
    T = 252
    dt = 1/252
    
    prices_gbm = [S0]
    for _ in range(T):
        dW = np.random.normal(0, np.sqrt(dt))
        S_new = prices_gbm[-1] * np.exp((mu - 0.5 * sigma**2) * dt + sigma * dW)
        prices_gbm.append(S_new)
    
    gbm_params = calibrate_gbm_historical(prices_gbm, 252)
    print(f"True: μ={mu}, σ={sigma}")
    print(f"Estimated: μ={gbm_params['drift']:.4f}, σ={gbm_params['volatility']:.4f}")
    
    # Test Mean Reverting calibration
    print("\nTesting Mean Reverting Calibration:")
    kappa_true = 2.0
    theta_true = 30.0
    sigma_mr = 3.0
    
    prices_mr = [28.0]
    for _ in range(T):
        dW = np.random.normal(0, np.sqrt(dt))
        X = prices_mr[-1]
        dX = kappa_true * (theta_true - X) * dt + sigma_mr * dW
        prices_mr.append(X + dX)
    
    mr_params = calibrate_mean_reverting_historical(prices_mr, 252)
    print(f"True: κ={kappa_true}, θ={theta_true}, σ={sigma_mr}")
    print(f"Estimated: κ={mr_params['mean_reversion']:.4f}, θ={mr_params['long_term_mean']:.4f}, σ={mr_params['volatility']:.4f}")
