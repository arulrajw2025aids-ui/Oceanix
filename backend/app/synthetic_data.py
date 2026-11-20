import os
import random
import sys
from datetime import datetime, timedelta

# Ensure the backend directory is in path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import engine, Base, SessionLocal
from app.models import (
    User, Vessel, FishObservation, FishingActivity, MarineGrid,
    MigrationPrediction, MarketRate, ExportForecast, PollutionData, EnvironmentalData
)
from app.auth import get_password_hash

def seed_data():
    print("Seeding synthetic data into Oceanix Database...")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # 1. Clear existing data
    print("Clearing old data...")
    for table in [PollutionData, EnvironmentalData, ExportForecast, MarketRate, MigrationPrediction, MarineGrid, FishingActivity, FishObservation, Vessel, User]:
        db.query(table).delete()
    
    # 2. Create Users
    print("Creating users...")
    users_data = [
        ("John Fisherman", "fisherman@oceanix.com", "Fisherman"),
        ("Marine Exporter", "exporter@oceanix.com", "Exporter"),
        ("Dr. Researcher", "researcher@oceanix.com", "Researcher")
    ]
    for name, email, role in users_data:
        user = User(
            full_name=name,
            email=email,
            hashed_password=get_password_hash("password123"),
            user_type=role
        )
        db.add(user)
    
    db.commit()

    # Base coords: Bay of Bengal (lat: 10.0 to 20.0, lon: 80.0 to 95.0)
    def random_lat(): return random.uniform(10.0, 20.0)
    def random_lon(): return random.uniform(80.0, 95.0)

    # 3. Fish Species & Depths
    species_config = {
        "Tuna": {"depth": (120, 350), "price": (400, 500)},
        "Sardine": {"depth": (20, 150), "price": (100, 150)},
        "Mackerel": {"depth": (50, 200), "price": (200, 250)},
        "Anchovy": {"depth": (0, 50), "price": (80, 120)},
        "Shrimp": {"depth": (100, 500), "price": (600, 800)}
    }

    # 4. Generate Marine Grid & Environment
    print("Generating Marine Grid and Environmental Data...")
    for i in range(100):
        lat = random_lat()
        lon = random_lon()
        
        # Environmental
        env = EnvironmentalData(
            latitude=lat,
            longitude=lon,
            sea_surface_temp=random.uniform(24.0, 30.0),
            salinity=random.uniform(33.0, 36.0),
            ph=random.uniform(7.8, 8.4),
            dissolved_oxygen=random.uniform(4.0, 8.0),
            chlorophyll=random.uniform(0.1, 5.0),
            turbidity=random.uniform(1.0, 10.0)
        )
        db.add(env)
        
        # Grid
        species = random.choice(list(species_config.keys()))
        depth = random.uniform(*species_config[species]["depth"])
        grid = MarineGrid(
            cell_id=f"GRID_{i}",
            latitude=lat,
            longitude=lon,
            species=species,
            availability_index=random.uniform(20.0, 95.0),
            fishing_pressure=random.uniform(10.0, 90.0),
            sea_temperature=env.sea_surface_temp,
            chlorophyll=env.chlorophyll,
            depth=depth
        )
        db.add(grid)
        
        # Fish Observation
        obs = FishObservation(
            species=species,
            latitude=lat,
            longitude=lon,
            availability=grid.availability_index,
            biomass=random.uniform(1000, 10000)
        )
        db.add(obs)

    # 5. Market Rates & Forecasts
    print("Generating Market Rates...")
    now = datetime.utcnow()
    for species, cfg in species_config.items():
        base_price = sum(cfg["price"]) / 2
        
        # Historical
        for i in range(30):
            past_date = now - timedelta(days=30-i)
            mr = MarketRate(
                species=species,
                date=past_date,
                price_per_kg=base_price + random.uniform(-20, 20),
                market="Chennai Port",
                demand=random.uniform(40, 90),
                supply=random.uniform(30, 80),
                is_prediction=False
            )
            db.add(mr)
            
        # Predictions
        for i in range(1, 91, 10):
            future_date = now + timedelta(days=i)
            trend = (i * 0.5) # Slight upward trend
            mr_pred = MarketRate(
                species=species,
                date=future_date,
                price_per_kg=base_price + trend + random.uniform(-10, 10),
                market="Chennai Port",
                demand=random.uniform(60, 95),
                supply=random.uniform(20, 70),
                is_prediction=True
            )
            db.add(mr_pred)

    # 6. Pollution Data
    print("Generating Pollution Data...")
    pollution_types = ["Plastic Pollution", "Oil Spill", "Chemical Discharge"]
    for i in range(15):
        pol = PollutionData(
            latitude=random_lat(),
            longitude=random_lon(),
            pollution_risk=random.uniform(40, 95),
            affected_area_sqkm=random.uniform(1, 50),
            pollution_type=random.choice(pollution_types)
        )
        db.add(pol)

    # 7. Migration Predictions
    print("Generating Migration Data...")
    for species in species_config.keys():
        src_lat = random_lat()
        src_lon = random_lon()
        for i in range(5):
            dest_lat = src_lat + random.uniform(0.5, 2.0)
            dest_lon = src_lon + random.uniform(-1.0, 1.0)
            mig = MigrationPrediction(
                species=species,
                source_lat=src_lat,
                source_lon=src_lon,
                dest_lat=dest_lat,
                dest_lon=dest_lon,
                prediction_date=now + timedelta(days=(i+1)*7),
                confidence=random.uniform(60, 95)
            )
            db.add(mig)
            src_lat, src_lon = dest_lat, dest_lon # Path linking

    db.commit()
    print("Synthetic data seeded successfully!")

if __name__ == "__main__":
    seed_data()
