"""
Monte Carlo Simulation - Numerics Layer
Pure mathematical functions for simulating price paths.
"""

import numpy as np
from typing import List, Tuple, Dict
from datetime import datetime, timedelta


def simulate_gbm_paths(
    initial_price: float,
    drift: float,
    volatility: float,
    num_paths: int,
    num_steps: int,
    dt: float,
    random_seed: int = None,
    antithetic: bool = False
) -> np.ndarray:
    """
    Simulate price paths using Geometric Brownian Motion.
    
    GBM: dS = μS dt + σS dW
    Solution: S(t) = S(0) * exp((μ - σ²/2)t + σW(t))
    
    Args:
        initial_price: Starting price S(0)
        drift: Drift parameter μ (annualized)
        volatility: Volatility parameter σ (annualized)
        num_paths: Number of simulation paths
        num_steps: Number of time steps
        dt: Time step size (in years, e.g., 1/252 for daily)
        random_seed: Random seed for reproducibility
        antithetic: Use antithetic variates for variance reduction
    
    Returns:
        Array of shape (num_paths, num_steps + 1) with simulated prices
    """
    if random_seed is not None:
        np.random.seed(random_seed)
    
    # Adjust number of paths for antithetic variates
    actual_paths = num_paths // 2 if antithetic else num_paths
    
    # Generate random normal variables
    Z = np.random.standard_normal((actual_paths, num_steps))
    
    # Apply antithetic variates if requested
    if antithetic:
        Z = np.vstack([Z, -Z])
    
    # Calculate price paths
    # S(t) = S(0) * exp((μ - σ²/2)t + σ√(dt)Z)
    drift_term = (drift - 0.5 * volatility ** 2) * dt
    diffusion_term = volatility * np.sqrt(dt)
    
    # Cumulative sum of increments
    log_returns = drift_term + diffusion_term * Z
    cumulative_returns = np.cumsum(log_returns, axis=1)
    
    # Add initial price column
    paths = np.zeros((num_paths, num_steps + 1))
    paths[:, 0] = initial_price
    paths[:, 1:] = initial_price * np.exp(cumulative_returns)
    
    return paths


def simulate_mean_reverting_paths(
    initial_price: float,
    mean_reversion: float,
    long_term_mean: float,
    volatility: float,
    num_paths: int,
    num_steps: int,
    dt: float,
    random_seed: int = None,
    antithetic: bool = False
) -> np.ndarray:
    """
    Simulate price paths using Mean Reverting (Ornstein-Uhlenbeck) process.
    
    OU: dX = κ(θ - X) dt + σ dW
    
    Args:
        initial_price: Starting price X(0)
        mean_reversion: Mean reversion speed κ
        long_term_mean: Long-term mean θ
        volatility: Volatility σ
        num_paths: Number of simulation paths
        num_steps: Number of time steps
        dt: Time step size (in years)
        random_seed: Random seed for reproducibility
        antithetic: Use antithetic variates
    
    Returns:
        Array of shape (num_paths, num_steps + 1) with simulated prices
    """
    if random_seed is not None:
        np.random.seed(random_seed)
    
    # Adjust number of paths for antithetic variates
    actual_paths = num_paths // 2 if antithetic else num_paths
    
    # Generate random normal variables
    Z = np.random.standard_normal((actual_paths, num_steps))
    
    # Apply antithetic variates if requested
    if antithetic:
        Z = np.vstack([Z, -Z])
    
    # Initialize paths
    paths = np.zeros((num_paths, num_steps + 1))
    paths[:, 0] = initial_price
    
    # Euler-Maruyama discretization
    for t in range(num_steps):
        X_t = paths[:, t]
        dW = Z[:, t] * np.sqrt(dt)
        dX = mean_reversion * (long_term_mean - X_t) * dt + volatility * dW
        paths[:, t + 1] = np.maximum(0.01, X_t + dX)  # Ensure positive prices
    
    return paths


def calculate_path_statistics(
    paths: np.ndarray
) -> Dict[str, float]:
    """
    Calculate summary statistics from simulated paths.
    
    Args:
        paths: Array of shape (num_paths, num_steps + 1)
    
    Returns:
        Dictionary with mean, std_dev, percentiles, etc.
    """
    # Terminal prices (last column)
    terminal_prices = paths[:, -1]
    
    # Calculate percentiles
    percentiles = np.percentile(terminal_prices, [5, 25, 50, 75, 95])
    
    # Calculate realized volatility (average across paths)
    log_returns = np.diff(np.log(paths), axis=1)
    realized_vol = np.mean(np.std(log_returns, axis=1)) * np.sqrt(252)
    
    return {
        "mean_terminal_price": float(np.mean(terminal_prices)),
        "std_dev": float(np.std(terminal_prices)),
        "p5": float(percentiles[0]),
        "p25": float(percentiles[1]),
        "p50": float(percentiles[2]),
        "p75": float(percentiles[3]),
        "p95": float(percentiles[4]),
        "realized_volatility": float(realized_vol)
    }


# Test the functions
if __name__ == "__main__":
    print("Testing Monte Carlo Simulations:")
    
    # Test GBM
    print("\n1. GBM Simulation:")
    paths_gbm = simulate_gbm_paths(
        initial_price=28.0,
        drift=0.05,
        volatility=0.25,
        num_paths=1000,
        num_steps=252,
        dt=1/252,
        random_seed=42,
        antithetic=True
    )
    
    stats_gbm = calculate_path_statistics(paths_gbm)
    print(f"Paths shape: {paths_gbm.shape}")
    print(f"Initial price: {paths_gbm[0, 0]:.2f}")
    print(f"Mean terminal: {stats_gbm['mean_terminal_price']:.2f}")
    print(f"P50: {stats_gbm['p50']:.2f}")
    print(f"P5-P95 range: [{stats_gbm['p5']:.2f}, {stats_gbm['p95']:.2f}]")
    
    # Test Mean Reverting
    print("\n2. Mean Reverting Simulation:")
    paths_mr = simulate_mean_reverting_paths(
        initial_price=28.0,
        mean_reversion=2.0,
        long_term_mean=30.0,
        volatility=3.0,
        num_paths=1000,
        num_steps=252,
        dt=1/252,
        random_seed=42,
        antithetic=True
    )
    
    stats_mr = calculate_path_statistics(paths_mr)
    print(f"Paths shape: {paths_mr.shape}")
    print(f"Initial price: {paths_mr[0, 0]:.2f}")
    print(f"Mean terminal: {stats_mr['mean_terminal_price']:.2f}")
    print(f"P50: {stats_mr['p50']:.2f}")
    print(f"P5-P95 range: [{stats_mr['p5']:.2f}, {stats_mr['p95']:.2f}]")
