import json
import random

species_list = [
    "Atlantic Bluefin Tuna", "Pacific Bluefin Tuna", "Yellowfin Tuna", "Bigeye Tuna", "Albacore Tuna",
    "Skipjack Tuna", "Indian Mackerel", "Atlantic Mackerel", "Chub Mackerel", "Spanish Mackerel",
    "King Mackerel", "Indian Oil Sardine", "European Sardine", "Pacific Sardine", "Anchovy",
    "European Anchovy", "Indian Anchovy", "Hilsa", "Salmon", "Atlantic Salmon",
    "Pacific Salmon", "Chinook Salmon", "Sockeye Salmon", "Coho Salmon", "Pink Salmon",
    "Chum Salmon", "Sea Trout", "Rainbow Trout", "Cod", "Atlantic Cod",
    "Pacific Cod", "Haddock", "Pollock", "Saithe", "Herring",
    "Atlantic Herring", "Pacific Herring", "Eel", "European Eel", "American Eel",
    "Japanese Eel", "Giant Trevally", "Blue Trevally", "Indian Scad", "Horse Mackerel",
    "Pomfret", "Silver Pomfret", "Black Pomfret", "Rohu", "Catla",
    "Mrigal", "Common Carp", "Grass Carp", "Silver Carp", "Bighead Carp",
    "Tilapia", "Nile Tilapia", "Barramundi", "Asian Sea Bass", "Grouper",
    "Coral Grouper", "Red Grouper", "Snapper", "Red Snapper", "Yellowtail Snapper",
    "Emperor Fish", "Parrotfish", "Surgeonfish", "Butterflyfish", "Lionfish",
    "Swordfish", "Sailfish", "Marlin", "Black Marlin", "Blue Marlin",
    "Striped Marlin", "Mahi-Mahi", "Wahoo", "Cobia", "Milkfish",
    "Mullet", "Grey Mullet", "Sea Bream", "Sea Bass", "Japanese Sea Bass",
    "Scomber", "Ribbonfish", "Indian Ribbonfish", "Bombay Duck", "Indian Halibut",
    "Sole", "Flounder", "Turbot", "Shark", "Whale Shark",
    "Hammerhead Shark", "Tiger Shark", "Reef Shark", "Ray", "Stingray"
]

families = ["Scombridae", "Clupeidae", "Engraulidae", "Salmonidae", "Gadidae", "Anguillidae", "Carangidae", "Cyprinidae", "Cichlidae", "Serranidae", "Lutjanidae", "Xiphiidae", "Istiophoridae", "Coryphaenidae", "Elasmobranchii"]
regions = ["Atlantic Ocean", "Pacific Ocean", "Indian Ocean", "Mediterranean Sea", "Gulf of Mexico", "Bay of Bengal", "Arabian Sea"]
migration_types = ["Oceanodromous", "Anadromous", "Catadromous", "Potamodromous"]
seasons = ["Spring", "Summer", "Autumn", "Winter"]
statuses = ["Normal", "Watch", "Anomaly"]
population_trends = ["Increasing", "Stable", "Declining"]

dataset = []

for i, name in enumerate(species_list):
    lat_start = random.uniform(-40, 40)
    lon_start = random.uniform(-180, 180)
    lat_end = lat_start + random.uniform(-10, 10)
    lon_end = lon_start + random.uniform(-10, 10)
    
    dataset.append({
        "id": f"sp_{i+1}",
        "commonName": name,
        "scientificName": name.replace(" ", "") + "us",
        "family": random.choice(families),
        "habitat": random.choice(["Pelagic", "Demersal", "Benthic", "Reef"]),
        "region": random.choice(regions),
        "migrationType": random.choice(migration_types),
        "migrationDistanceKm": round(random.uniform(500, 8000), 2),
        "currentLatitude": round(lat_start, 4),
        "currentLongitude": round(lon_start, 4),
        "destinationLatitude": round(lat_end, 4),
        "destinationLongitude": round(lon_end, 4),
        "averageSpeedKmPerDay": round(random.uniform(10, 100), 2),
        "peakMigrationMonth": random.randint(1, 12),
        "season": random.choice(seasons),
        "populationTrend": random.choice(population_trends),
        "confidence": round(random.uniform(70, 99), 1),
        "waterTemperature": round(random.uniform(10, 30), 1),
        "depth": round(random.uniform(5, 500), 1),
        "salinity": round(random.uniform(30, 38), 1),
        "currentDirection": f"{random.randint(0, 359)} deg",
        "status": random.choice(statuses)
    })

with open("c:/Users/arul8/OneDrive/Documents/Marine-Vessel-Management-System-main/frontend/src/data/migration100Dataset.json", "w") as f:
    json.dump(dataset, f, indent=2)

print("Created 100 species dataset")
