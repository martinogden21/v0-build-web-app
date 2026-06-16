# Energy Analytics Platform

A professional full-stack web application for energy traders to manage market data, configure stochastic models, and run Monte Carlo simulations for commodity price forecasting.

## Architecture

This application follows a strict 4-layer architecture:

1. **Web UI Layer** (React/Next.js) - User interface and visualization
2. **REST API Layer** (Next.js API Routes) - HTTP endpoints and request handling
3. **Business Layer** (TypeScript Services) - Business logic and workflow orchestration
4. **Numerics Layer** (Python/TypeScript) - Pure mathematical calculations

Each layer only calls the layer below it, ensuring clean separation of concerns.

## Features

### Market Screen
- Create and manage commodity markets (Gas, Power, Oil)
- Upload historical price data via CSV
- Build forward curves using multiple methods (flat, linear, seasonal)
- Visualize historical prices and forward curves
- Export curve data

### Model Screen
- Configure stochastic price models (GBM, Mean Reverting, Black)
- Adjust model parameters with real-time validation
- Calibrate models using historical data
- View calibration results and statistics
- Compare multiple models

### Analysis Screen
- Run Monte Carlo simulations with up to 100,000 paths
- Configure simulation parameters (dates, time steps, random seed)
- Track simulation progress in real-time
- View comprehensive results with percentile analysis
- Visualize fan charts and terminal price distributions
- Export simulation results

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS v4
- **Backend**: Next.js API Routes, TypeScript
- **Database**: PostgreSQL (Neon)
- **Numerics**: Python (NumPy, SciPy), TypeScript
- **Charts**: Recharts
- **UI Components**: shadcn/ui

## Setup Instructions

### 1. Database Setup

Run the SQL scripts in order to create the database schema:

\`\`\`bash
# Execute these scripts in your Neon database console or via the v0 UI
scripts/01_create_markets_table.sql
scripts/02_create_market_prices_table.sql
scripts/03_create_forward_curves_table.sql
scripts/04_create_curve_points_table.sql
scripts/05_create_models_table.sql
scripts/06_create_analyses_table.sql
scripts/07_create_analysis_results_table.sql
\`\`\`

### 2. Environment Variables

The following environment variables are automatically configured via Neon integration:

- `DATABASE_URL` - PostgreSQL connection string
- `POSTGRES_URL` - Alternative connection string
- `PGHOST`, `PGUSER`, `PGPASSWORD`, `PGDATABASE` - Individual connection parameters

### 3. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 4. Run Development Server

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Usage Guide

### Creating Your First Market

1. Navigate to the **Market** tab
2. Click **+ New Market**
3. Fill in market details:
   - Name: e.g., "TTF Natural Gas"
   - Type: Gas, Power, or Oil
   - Region: EU, US, or Asia
   - Unit: e.g., "EUR/MWh"
   - Currency: EUR, USD, or GBP
4. Click **Create Market**

### Uploading Price Data

1. Select a market from the sidebar
2. Click **Upload Prices**
3. Prepare a CSV file with format:
   \`\`\`csv
   date,price
   2024-01-01,28.50
   2024-01-02,29.10
   \`\`\`
4. Drag and drop or browse to select your CSV
5. Preview the data and click **Upload**

### Building a Forward Curve

1. Select a market with price data
2. In the Forward Curve Builder section:
   - Choose method: Flat or Linear
   - Set tenor (months): 1-60
   - Select reference date
3. Click **Build Curve**
4. View the curve chart and data points

### Configuring a Model

1. Navigate to the **Model** tab
2. Click **+ New Model**
3. Configure model:
   - Name: e.g., "TTF GBM Model"
   - Type: Single Factor
   - Framework: GBM, Mean Reverting, or Black
   - Market: Select from dropdown
4. Adjust parameters using sliders
5. Set calibration method and period
6. Click **Create & Calibrate**

### Running a Simulation

1. Navigate to the **Analysis** tab
2. Click **+ New Analysis**
3. Configure simulation:
   - Name: e.g., "Q1 2025 Forecast"
   - Model: Select calibrated model
   - Start/End dates
   - Number of paths: 100-100,000
   - Time step: Daily or Weekly
   - Optional: Set random seed for reproducibility
   - Optional: Enable antithetic variates
4. Click **Run Simulation**
5. Monitor progress in real-time
6. View results when complete

## CSV Format Requirements

### Price Data Upload

\`\`\`csv
date,price
2024-01-01,28.50
2024-01-02,29.10
\`\`\`

**Requirements:**
- Header row must be: `date,price`
- Date format: `YYYY-MM-DD`
- Price: Positive number
- No missing values
- Dates must be unique

## API Documentation

### Base URL
`/api/v1`

### Endpoints

#### Markets
- `POST /api/markets` - Create market
- `GET /api/markets` - List markets
- `GET /api/markets/[id]` - Get market details
- `POST /api/markets/[id]/prices` - Upload prices
- `POST /api/markets/[id]/curves` - Build forward curve
- `GET /api/markets/[id]/curves` - List curves
- `GET /api/markets/[id]/curves/[curve_id]` - Get curve details

#### Models
- `POST /api/models` - Create model
- `GET /api/models` - List models
- `GET /api/models/[id]` - Get model details
- `PUT /api/models/[id]` - Update model

#### Analysis
- `POST /api/analysis` - Create simulation
- `GET /api/analysis` - List analyses
- `GET /api/analysis/[id]/status` - Get simulation status
- `GET /api/analysis/[id]/results` - Get simulation results
- `DELETE /api/analysis/[id]` - Delete analysis

#### Health
- `GET /api/health` - Health check

## Model Types

### Geometric Brownian Motion (GBM)
- **Use case**: Commodities with exponential growth/decay
- **Parameters**: Volatility (σ), Drift (μ)
- **Equation**: dS = μS dt + σS dW

### Mean Reverting
- **Use case**: Commodities that revert to long-term average
- **Parameters**: Volatility (σ), Mean Reversion Speed (κ), Long-term Mean (θ)
- **Equation**: dS = κ(θ - S) dt + σS dW

### Black Model
- **Use case**: Forward price modeling
- **Parameters**: Volatility (σ)
- **Equation**: dF = σF dW

## Simulation Features

### Antithetic Variates
Variance reduction technique that generates paired paths with negated random numbers, reducing simulation variance by up to 50%.

### Time Steps
- **Daily**: 365 steps per year, higher accuracy
- **Weekly**: 52 steps per year, faster computation

### Path Count
- **100-1,000**: Quick tests
- **10,000**: Standard analysis
- **100,000**: High-precision results

## Performance Considerations

- Simulations with 10,000 paths typically complete in 5-15 seconds
- 100,000 paths may take 30-60 seconds
- Database queries are optimized with indexes
- Forward curves are cached for reuse

## Troubleshooting

### "Relation does not exist" Error
Run all SQL scripts in the `scripts/` folder to create database tables.

### Simulation Not Starting
Ensure the selected model has been calibrated and the market has price data.

### CSV Upload Fails
Check CSV format matches requirements: `date,price` header, `YYYY-MM-DD` dates, positive prices.

### Charts Not Displaying
Ensure the market has sufficient price data (minimum 10 data points recommended).

## Future Enhancements

- Multi-factor models
- Correlation modeling for portfolio analysis
- Advanced curve construction methods (cubic spline, seasonal adjustment)
- Real-time market data integration
- PDF report generation
- User authentication and multi-tenancy
- Scenario comparison tools
- Risk metrics (VaR, CVaR)

## License

Proprietary - All rights reserved

## Support

For issues or questions, contact your system administrator.
