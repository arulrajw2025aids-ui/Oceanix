import json
import random

species_names = [
    "Atlantic Bluefin Tuna", "Yellowfin Tuna", "Skipjack Tuna", "Bigeye Tuna", "Indian Mackerel",
    "Sardine", "Anchovy", "Hilsa", "Seer Fish", "King Mackerel", "Swordfish", "Marlin",
    "Barracuda", "Grouper", "Snapper", "Cod", "Haddock", "Salmon", "Eel", "Sea Bass",
    "Hammerhead Shark", "Whale Shark", "Great White Shark", "Tiger Shark", "Manta Ray",
    "Stingray", "Blue Whale", "Humpback Whale", "Sperm Whale", "Orca", "Dolphin", "Sea Turtle",
    "Octopus", "Squid", "Cuttlefish", "Nautilus", "Crab", "Lobster", "Shrimp", "Prawn",
    "Mahi Mahi", "Wahoo", "Sailfish", "Albacore Tuna", "Bluefish", "Cobia", "Tarpon",
    "Bonefish", "Permit", "Red Drum", "Black Drum", "Sheepshead", "Flounder", "Halibut",
    "Sole", "Turbot", "Plaice", "Monkfish", "John Dory", "Red Snapper", "Yellowtail Snapper",
    "Mutton Snapper", "Cubera Snapper", "Gag Grouper", "Black Grouper", "Red Grouper",
    "Goliath Grouper", "Nassau Grouper", "Scamp Grouper", "Yellowfin Grouper",
    "Snowy Grouper", "Speckled Hind", "Warsaw Grouper", "Coney", "Graysby", "Red Hind",
    "Rock Hind", "Tiger Grouper", "Yellowmouth Grouper", "Black Sea Bass", "Striped Bass",
    "White Bass", "Hybrid Striped Bass", "White Perch", "Yellow Perch", "Walleye", "Sauger",
    "Northern Pike", "Muskellunge", "Chain Pickerel", "Redfin Pickerel", "Grass Pickerel",
    "Largemouth Bass", "Smallmouth Bass", "Spotted Bass", "Guadalupe Bass", "Shoal Bass",
    "Redeye Bass", "Suwannee Bass", "Bartram's Bass", "Roanoke Bass", "Rock Bass"
]

families = ["Scombridae", "Clupeidae", "Engraulidae", "Istiophoridae", "Sphyraenidae", "Serranidae", "Lutjanidae"]
categories = ["Pelagic", "Demersal", "Benthic", "Reef", "Deep Sea"]
habitats = ["Open Ocean", "Coastal", "Coral Reef", "Estuary", "Deep Water"]
regions = ["Indian Ocean", "Pacific Ocean", "Atlantic Ocean", "Mediterranean Sea", "Global"]
conservation_statuses = ["Least Concern", "Near Threatened", "Vulnerable", "Endangered", "Critically Endangered"]
population_trends = ["Increasing", "Stable", "Decreasing", "Unknown"]

# Ensure we have 200 species names
base_names = species_names.copy()
for i in range(100):
    species_names.append(f"{base_names[i]} (Subspecies {i+1})")

species_list = []
for i, name in enumerate(species_names):
    s = {
        "id": f"sp_{i+1:03d}",
        "commonName": name,
        "scientificName": f"{name.split()[0]} scientificus",
        "family": random.choice(families),
        "category": random.choice(categories),
        "habitat": random.choice(habitats),
        "region": random.choice(regions),
        "depthRange": f"{random.randint(0, 50)}-{random.randint(100, 1000)}m",
        "temperatureRange": f"{random.randint(5, 15)}-{random.randint(20, 30)}°C",
        "conservationStatus": random.choice(conservation_statuses),
        "averageSize": f"{random.randint(10, 300)}cm",
        "averageWeight": f"{random.randint(1, 500)}kg",
        "migrationPattern": random.choice(["Highly Migratory", "Local", "Seasonal", "Unknown"]),
        "populationTrend": random.choice(population_trends),
        "abundance": random.randint(1000, 1000000),
        "confidence": round(random.uniform(60, 99), 1),
        "latitude": round(random.uniform(-50, 50), 4),
        "longitude": round(random.uniform(-180, 180), 4),
        "image": f"https://source.unsplash.com/400x300/?fish,{name.replace(' ', '')}",
        "description": f"The {name} is a fascinating marine species commonly found in the {random.choice(regions)}."
    }
    species_list.append(s)

ts_content = f"""// Auto-generated species dataset with {len(species_list)} species
export interface Species {{
  id: string;
  commonName: string;
  scientificName: string;
  family: string;
  category: string;
  habitat: string;
  region: string;
  depthRange: string;
  temperatureRange: string;
  conservationStatus: string;
  averageSize: string;
  averageWeight: string;
  migrationPattern: string;
  populationTrend: string;
  abundance: number;
  confidence: number;
  latitude: number;
  longitude: number;
  image: string;
  description: string;
}}

export const speciesData: Species[] = {json.dumps(species_list, indent=2)};
"""

import os
os.makedirs("frontend/src/data", exist_ok=True)
with open("frontend/src/data/speciesData.ts", "w", encoding="utf-8") as f:
    f.write(ts_content)
    
print("Successfully generated speciesData.ts")
