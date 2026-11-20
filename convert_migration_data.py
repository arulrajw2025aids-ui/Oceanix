import json
import random
import os

backend_json_path = "backend/fish_migration_dataset.json"
frontend_ts_path = "frontend/src/data/migrationData.ts"

if not os.path.exists(backend_json_path):
    print(f"Error: {backend_json_path} not found.")
    exit(1)

with open(backend_json_path, "r", encoding="utf-8") as f:
    raw_data = json.load(f)

# The frontend expects a specific format. Let's map it.
converted_data = []
families = ["Scombridae", "Clupeidae", "Engraulidae", "Istiophoridae", "Sphyraenidae", "Serranidae", "Lutjanidae"]
habitats = ["Pelagic", "Demersal", "Benthic", "Reef", "Deep Sea"]
population_trends = ["Increasing", "Stable", "Decreasing", "Unknown"]
directions = ["North", "South", "East", "West", "North-East", "North-West", "South-East", "South-West"]

for item in raw_data:
    # Use only predicted year or recent historical
    if item.get("predicted_year") or item.get("historical_year") == 2024:
        # Calculate rough distance
        start_lat = item["start_lat"]
        start_lon = item["start_lon"]
        end_lat = item["end_lat"]
        end_lon = item["end_lon"]
        
        # Simple distance approx
        dist = ((end_lat - start_lat)**2 + (end_lon - start_lon)**2)**0.5 * 111
        
        status = "Normal"
        if item.get("predicted_year"):
            status = "Anomaly" if "poleward" in item.get("climate_anomaly_impact", "") else "Watch"
            
        record = {
            "id": item["species_id"],
            "commonName": item["common_name"],
            "scientificName": item["scientific_name"],
            "family": random.choice(families),
            "habitat": random.choice(habitats),
            "region": "Global" if "Ocean" not in item.get("common_name", "") else item.get("common_name").split()[-1],
            "migrationType": "Seasonal",
            "migrationDistanceKm": round(dist),
            "currentLatitude": start_lat,
            "currentLongitude": start_lon,
            "destinationLatitude": end_lat,
            "destinationLongitude": end_lon,
            "averageSpeedKmPerDay": round(random.uniform(10, 50), 1),
            "peakMigrationMonth": random.randint(1, 12),
            "season": item["migration_season"],
            "populationTrend": random.choice(population_trends),
            "confidence": item["confidence_score"],
            "waterTemperature": item["preferred_sst_celsius"],
            "depth": item["avg_depth_meters"],
            "salinity": round(random.uniform(32, 37), 1),
            "currentDirection": random.choice(directions),
            "status": status
        }
        converted_data.append(record)
        
        if len(converted_data) >= 100:
            break

ts_content = f"""// Auto-generated migration dataset
import {{ MigrationRecord }} from '../pages/researcher/MigrationAnalytics';

export const migrationData: MigrationRecord[] = {json.dumps(converted_data, indent=2)};
"""

with open(frontend_ts_path, "w", encoding="utf-8") as f:
    f.write(ts_content)

print(f"Successfully converted {len(converted_data)} records to {frontend_ts_path}")
