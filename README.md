# OCEANIX

**Smart Marine Data Intelligence & Fish Forecasting Platform**

Oceanix is an AI-powered marine intelligence platform that combines LIVE vessel tracking, fish availability prediction, fish migration prediction, fishing-pressure analysis, future fish-rate/export-rate forecasting, and an interactive marine map.

## Project Architecture

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, React-Leaflet, Recharts.
- **Backend**: Python, FastAPI, SQLAlchemy, GeoAlchemy2.
- **Database**: PostgreSQL with PostGIS extension for geospatial data.
- **Machine Learning**: Scikit-learn, XGBoost (Simulated output for demo).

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

## Scientific Disclaimer
Oceanix prototype predictions are generated using synthetic/simulated data and machine-learning models for demonstration and decision-support purposes. They are not a substitute for scientifically validated fisheries stock assessments or official maritime information.
