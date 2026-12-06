# OCEANIX

**Smart Marine Data Intelligence & Fish Forecasting Platform**

Oceanix is an AI-powered marine intelligence platform that combines LIVE vessel tracking, fish availability prediction, fish migration prediction, fishing-pressure analysis, future fish-rate/export-rate forecasting, and an interactive marine map.

## Project Architecture

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, React-Leaflet, Recharts.
- **Backend**: Python, FastAPI, SQLAlchemy, GeoAlchemy2.
- **Database**: PostgreSQL with PostGIS extension for geospatial data.
- **Forecasting**: Simulated and demo-mode predictions.

## Features

- **Live Vessel Tracking**: Real-time AIS map plotting and simulation.
- **AI Fish Forecasting**: Predicts future fish availability and migration paths based on pressure and environmental features.
- **Market Intelligence**: Future market rate and export quantity predictions.
- **Role-based Dashboards**: Custom views for Fishermen, Exporters, Officers, and Admins.

## Prerequisites

- Python 3.10+
- Node.js 18+
- PostgreSQL with PostGIS installed (or use the provided `docker-compose.yml`)

## Installation & Setup (Demo Mode)

### 1. Database Setup
```bash
# Start PostgreSQL/PostGIS via Docker
docker-compose up -d
```

### 2. Backend Setup
```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
cd backend
pip install -r requirements.txt

# Setup Demo (Generates ~20,000 synthetic records and initializes ML)
cd ../scripts
python setup_demo.py

# Start the server
cd ../backend
uvicorn main:app --reload
```

### 3. Frontend Setup
```bash
# In a new terminal
cd frontend
npm install
npm run dev
```

## Environment Variables
See `.env.example` for details.

## Deploy to Vercel

The root `vercel.json` deploys the Vite frontend and FastAPI backend as separate Vercel Services and routes them on one domain. Frontend routes use the SPA fallback; `/api/*`, `/ocean/*`, `/ws/*`, and the FastAPI docs routes go to the backend. The API health check is available at `/api/health`.

1. Import this GitHub repository into Vercel and keep the project root set to the repository root so Vercel can read `vercel.json`.
2. Add these environment variables to the Vercel project for Production and Preview:
   - `DATABASE_URL`: a hosted PostgreSQL connection string. Vercel's filesystem is ephemeral, so the local SQLite database is only used for development.
   - `JWT_SECRET`: a unique, long random secret.
   - Add `GFW_API_TOKEN` and `GROQ_API_KEY` if those integrations are needed.
3. Deploy the `main` branch. The frontend and backend will be available from the same Vercel domain.

The Vercel frontend build runs Vite directly; `npm run build` remains the local TypeScript-checking build. The current codebase has pre-existing TypeScript diagnostics, so run `npm run build` locally to see them. The backend creates its SQLAlchemy tables at startup and fails clearly if `DATABASE_URL` or `JWT_SECRET` is missing. WebSocket connections require Fluid Compute to be enabled for older Vercel projects.

## Scientific Disclaimer
Oceanix prototype predictions are generated using synthetic/simulated data and machine-learning models for demonstration and decision-support purposes. They are not a substitute for scientifically validated fisheries stock assessments or official maritime information.
