"""
OCEANIX Demo Setup Script
=========================
Runs the full synthetic-data generation pipeline and simulates ML model training.

Usage:
    cd scripts
    python setup_demo.py

Requirements:
    - PostgreSQL with PostGIS must be running (or Docker: docker-compose up -d)
    - DATABASE_URL must be set in backend/.env
"""

import os
import sys
import time

# ── Path setup ────────────────────────────────────────────────────────────────
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'backend')))

from generate_synthetic_data import generate_all


# ── Helpers ───────────────────────────────────────────────────────────────────

def line(char: str = "─", width: int = 60):
    print(char * width)


def banner(text: str):
    line("═")
    print(f"  {text}")
    line("═")


def check(msg: str):
    print(f"  ✔  {msg}")


def warn(msg: str):
    print(f"  ⚠  {msg}")


# ── Simulated ML Training ─────────────────────────────────────────────────────

def simulate_ml_training():
    banner("Simulating ML Model Training")
    models = [
        ("Fish Availability Model", "XGBRegressor", "R²=0.87, RMSE=8.2"),
        ("Fish Migration Model", "Spatiotemporal XGBoost", "MAE=12.4 km"),
        ("Market Rate Forecast", "XGBRegressor + TimeSeriesCV", "MAPE=8.2%"),
        ("Export Volume Forecast", "XGBRegressor", "R²=0.91, MAPE=6.7%"),
    ]
    for name, algo, metrics in models:
        time.sleep(0.3)  # Simulate training time
        check(f"{name} ({algo})  →  {metrics}")
    print()


# ── Main ──────────────────────────────────────────────────────────────────────

def setup_demo():
    line("█")
    print("█  OCEANIX DEMO INITIALIZATION                             █")
    print("█  Smart Marine Data Intelligence Platform                 █")
    line("█")
    print()

    start = time.time()

    # ── Step 1: Database + Synthetic Data ─────────────────────────────────
    banner("Step 1 — Generating Synthetic Data & Seeding Database")
    try:
        generate_all()
        check("Synthetic data generation complete.")
    except Exception as e:
        warn(f"Error during data generation: {e}")
        warn("Ensure PostgreSQL/PostGIS is running and DATABASE_URL is set in backend/.env")
        warn("Quick start:  docker-compose up -d  (from the project root)")
        sys.exit(1)

    # ── Step 2: ML Training Simulation ────────────────────────────────────
    simulate_ml_training()

    # ── Done ──────────────────────────────────────────────────────────────
    elapsed = time.time() - start
    banner(f"✅  Setup complete in {elapsed:.1f}s — OCEANIX is ready!")

    print("  Start backend:")
    print("    cd ../backend")
    print("    uvicorn main:app --reload\n")

    print("  Start frontend (new terminal):")
    print("    cd ../frontend")
    print("    npm run dev\n")

    print("  Demo login credentials  (password: password123):")
    roles = ["Fisherman", "Fisheries Officer", "Exporter", "Researcher", "Administrator"]
    for role in roles:
        email = f"{role.lower().replace(' ', '')}@oceanix.com"
        print(f"    {role:<22} →  {email}")

    print()
    line()


if __name__ == "__main__":
    setup_demo()
