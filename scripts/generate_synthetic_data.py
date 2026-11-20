import os
import sys
from datetime import datetime, timedelta
import random

# Adjust sys path so we can import from backend
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'backend')))

from app.database import engine, Base, SessionLocal
from app.models import User, Vessel, FishObservation, FishingActivity, MarineGrid, MigrationPrediction, MarketRate, ExportForecast
from app.auth import get_password_hash

def generate_vessels(db, count=150):
    print(f"Generating {count} synthetic vessels...")
    vessels = []
    types = ["Fishing", "Trawler", "Longliner", "Purse Seiner", "Gillnetter"]
    statuses = ["UNDERWAY", "FISHING", "ANCHORED"]
    
    for i in range(count):
        lat = random.uniform(5.0, 20.0) # Indian ocean / Arabian sea / Bay of Bengal region
        lon = random.uniform(68.0, 89.0)
        v = Vessel(
            mmsi=f"419{random.randint(100000, 999999)}",
            name=f"Oceanix-Vessel-{i}",
            vessel_type=random.choice(types),
            latitude=lat,
            longitude=lon,
            speed=random.uniform(0.0, 15.0),
            heading=random.uniform(0, 360),
            course=random.uniform(0, 360),
            status=random.choice(statuses),
            is_simulated=True
        )
        db.add(v)
        vessels.append(v)
    db.commit()
    return vessels

def generate_users(db):
    print("Generating demo users...")
    roles = ["Fisherman", "Fisheries Officer", "Exporter", "Researcher", "Administrator"]
    for role in roles:
        email = f"{role.lower().replace(' ', '')}@oceanix.com"
        u = db.query(User).filter(User.email == email).first()
        if not u:
            user = User(
                email=email,
                full_name=f"Demo {role}",
                user_type=role,
                hashed_password=get_password_hash("password123")
            )
            db.add(user)
    db.commit()

def generate_marine_grid(db):
    print("Generating marine grid...")
    species_list = ["Tuna", "Sardine", "Mackerel", "Anchovy", "Seer Fish"]
    
    # Generate some simple point grid cells
    for x in range(10):
        for y in range(10):
            lat = 8.0 + (x * 1.0)
            lon = 72.0 + (y * 1.0)
            grid = MarineGrid(
                cell_id=f"GRID-{x}-{y}",
                latitude=lat,
                longitude=lon,
                species=random.choice(species_list),
                availability_index=random.uniform(10, 95),
                fishing_pressure=random.uniform(10, 95),
                sea_temperature=random.uniform(25.0, 30.0),
                chlorophyll=random.uniform(0.1, 5.0),
                depth=random.uniform(20.0, 2000.0)
            )
            db.add(grid)
    db.commit()

def generate_market_rates(db):
    print("Generating market rates...")
    species_list = ["Tuna", "Sardine", "Mackerel", "Anchovy", "Seer Fish"]
    markets = ["Kochi", "Chennai", "Mumbai", "Mangalore", "Visakhapatnam"]
    base_prices = {"Tuna": 400, "Sardine": 150, "Mackerel": 250, "Anchovy": 120, "Seer Fish": 600}
    
    now = datetime.utcnow()
    for species in species_list:
        for m in markets:
            for day in range(30):
                d = now - timedelta(days=day)
                rate = MarketRate(
                    species=species,
                    date=d,
                    price_per_kg=base_prices[species] + random.uniform(-50, 50),
                    market=m,
                    demand=random.uniform(40, 95),
                    supply=random.uniform(40, 95),
                    is_prediction=False
                )
                db.add(rate)
    db.commit()

def generate_all():
    # Create tables
    print("Creating tables...")
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        generate_users(db)
        
        # Check if already seeded
        if db.query(Vessel).count() == 0:
            generate_vessels(db)
            generate_marine_grid(db)
            generate_market_rates(db)
            print("Synthetic data generation complete.")
        else:
            print("Data already exists. Skipping generation.")
    finally:
        db.close()

if __name__ == "__main__":
    generate_all()
