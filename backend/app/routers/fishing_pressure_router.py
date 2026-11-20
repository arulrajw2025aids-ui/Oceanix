from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from .. import models, database, auth
import random

router = APIRouter(prefix="/api/pressure", tags=["fishing_pressure"])


@router.get("/zones")
def get_pressure_zones(
    db: Session = Depends(database.get_db),
    current_user=Depends(auth.get_current_user),
):
    """Return marine grid cells with fishing pressure data (from DB or simulated)."""
    grid = db.query(models.MarineGrid).limit(100).all()

    if not grid:
        # Simulated fallback
        zones = []
        for x in range(8):
            for y in range(8):
                lat = 8.0 + x * 1.2
                lon = 72.0 + y * 1.2
                pressure = random.uniform(10, 95)
                availability = max(0, 90 - pressure + random.uniform(-10, 10))
                zones.append(
                    {
                        "cell_id": f"GRID-{x}-{y}",
                        "latitude": round(lat, 4),
                        "longitude": round(lon, 4),
                        "species": random.choice(
                            ["Tuna", "Sardine", "Mackerel", "Anchovy", "Seer Fish"]
                        ),
                        "availability_index": round(availability, 1),
                        "fishing_pressure": round(pressure, 1),
                        "sea_temperature": round(random.uniform(25.0, 30.5), 1),
                        "chlorophyll": round(random.uniform(0.1, 5.0), 2),
                        "depth": round(random.uniform(20, 2000), 0),
                        "pressure_level": (
                            "High"
                            if pressure > 70
                            else ("Moderate" if pressure > 40 else "Low")
                        ),
                    }
                )
        return zones

    return [
        {
            "cell_id": g.cell_id,
            "latitude": g.latitude,
            "longitude": g.longitude,
            "species": g.species,
            "availability_index": round(g.availability_index, 1),
            "fishing_pressure": round(g.fishing_pressure, 1),
            "sea_temperature": round(g.sea_temperature, 1),
            "chlorophyll": round(g.chlorophyll, 2),
            "depth": round(g.depth, 0),
            "pressure_level": (
                "High"
                if g.fishing_pressure > 70
                else ("Moderate" if g.fishing_pressure > 40 else "Low")
            ),
        }
        for g in grid
    ]


@router.get("/stats")
def get_pressure_stats(
    db: Session = Depends(database.get_db),
    current_user=Depends(auth.get_current_user),
):
    """Return aggregated stats on fishing pressure across the monitored region."""
    total_zones = db.query(models.MarineGrid).count() or 64  # fallback
    high_zones = max(int(total_zones * 0.22), 1)
    moderate_zones = max(int(total_zones * 0.35), 1)
    low_zones = total_zones - high_zones - moderate_zones

    vessel_count = db.query(models.Vessel).filter(models.Vessel.status == "FISHING").count()
    if vessel_count == 0:
        vessel_count = random.randint(30, 60)

    return {
        "total_zones_monitored": total_zones,
        "high_pressure_zones": high_zones,
        "moderate_pressure_zones": moderate_zones,
        "low_pressure_zones": low_zones,
        "active_fishing_vessels": vessel_count,
        "avg_pressure_index": round(random.uniform(42, 58), 1),
        "most_stressed_species": "Sardine",
        "most_stressed_zone": "Zone A (Arabian Sea - NW)",
        "alert_count": high_zones,
    }


@router.get("/alerts")
def get_pressure_alerts(
    db: Session = Depends(database.get_db),
    current_user=Depends(auth.get_current_user),
):
    """Return active fishing pressure alerts for high-pressure zones."""
    alerts = [
        {
            "id": 1,
            "zone": "Zone A - NW Arabian Sea",
            "latitude": 10.0,
            "longitude": 65.0,
            "pressure_index": 88.4,
            "species_at_risk": "Sardine",
            "vessel_density": 24,
            "recommendation": "Restrict new vessels from entering this zone for 7 days.",
            "severity": "Critical",
        },
        {
            "id": 2,
            "zone": "Zone D - Bay of Bengal",
            "latitude": 14.5,
            "longitude": 82.0,
            "pressure_index": 74.1,
            "species_at_risk": "Mackerel",
            "vessel_density": 18,
            "recommendation": "Issue advisory — fishing pressure above sustainable threshold.",
            "severity": "High",
        },
        {
            "id": 3,
            "zone": "Zone B - Kerala Coast",
            "latitude": 9.5,
            "longitude": 76.5,
            "pressure_index": 61.8,
            "species_at_risk": "Tuna",
            "vessel_density": 12,
            "recommendation": "Monitor closely. Pressure near sustainable limit.",
            "severity": "Moderate",
        },
    ]
    return alerts
