import csv
import json
import math
import random
from pathlib import Path

# ============================================================
# OCEANIX - SYNTHETIC FISH MIGRATION DATASET GENERATOR
# ============================================================

random.seed(42)

OUTPUT_CSV = "fish_migration_dataset.csv"
OUTPUT_JSON = "fish_migration_dataset.json"

HISTORICAL_YEARS = list(range(2019, 2025))
PREDICTION_YEAR = 2025

SPECIES_DATA = """
Yellowfin Tuna|Thunnus albacares|Indian Ocean
Bigeye Tuna|Thunnus obesus|Indian Ocean
Skipjack Tuna|Katsuwonus pelamis|Indian Ocean
Albacore Tuna|Thunnus alalunga|Indian Ocean
Southern Bluefin Tuna|Thunnus maccoyii|Indian Ocean
Atlantic Bluefin Tuna|Thunnus thynnus|Atlantic Ocean
Pacific Bluefin Tuna|Thunnus orientalis|Pacific Ocean
Longtail Tuna|Thunnus tonggol|Indian Ocean
Kawakawa|Euthynnus affinis|Indian Ocean
Frigate Tuna|Auxis thazard|Indian Ocean
Bullet Tuna|Auxis rochei|Indian Ocean
Atlantic Bonito|Sarda sarda|Atlantic Ocean
Eastern Pacific Bonito|Sarda chiliensis|Pacific Ocean
Atlantic Mackerel|Scomber scombrus|Atlantic Ocean
Chub Mackerel|Scomber japonicus|Pacific Ocean
Indian Mackerel|Rastrelliger kanagurta|Indian Ocean
Spanish Mackerel|Scomberomorus commerson|Indian Ocean
King Mackerel|Scomberomorus cavalla|Atlantic Ocean
Atlantic Horse Mackerel|Trachurus trachurus|Atlantic Ocean
Jack Mackerel|Trachurus symmetricus|Pacific Ocean
Indian Oil Sardine|Sardinella longiceps|Indian Ocean
European Pilchard|Sardina pilchardus|Atlantic Ocean
Pacific Sardine|Sardinops sagax|Pacific Ocean
Japanese Sardine|Sardinops melanostictus|Pacific Ocean
South American Sardine|Sardinops sagax|Pacific Ocean
Round Sardinella|Sardinella aurita|Atlantic Ocean
Indian Sardinella|Sardinella sindensis|Indian Ocean
Goldstripe Sardinella|Sardinella gibbosa|Indian Ocean
Madeiran Sardine|Sardinella maderensis|Atlantic Ocean
Rainbow Sardine|Dussumieria acuta|Indian Ocean
Anchovy|Engraulis encrasicolus|Atlantic Ocean
Japanese Anchovy|Engraulis japonicus|Pacific Ocean
Peruvian Anchoveta|Engraulis ringens|Pacific Ocean
Indian Anchovy|Stolephorus indicus|Indian Ocean
Commerson's Anchovy|Stolephorus commersonnii|Indian Ocean
European Sprat|Sprattus sprattus|Atlantic Ocean
Pacific Herring|Clupea pallasii|Pacific Ocean
Atlantic Herring|Clupea harengus|Atlantic Ocean
American Shad|Alosa sapidissima|Atlantic Ocean
European Sprat|Sprattus sprattus|Atlantic Ocean
Atlantic Cod|Gadus morhua|Atlantic Ocean
Pacific Cod|Gadus macrocephalus|Pacific Ocean
Greenland Cod|Gadus ogac|Arctic Ocean
Haddock|Melanogrammus aeglefinus|Atlantic Ocean
Pollock|Pollachius pollachius|Atlantic Ocean
Saithe|Pollachius virens|Atlantic Ocean
Alaska Pollock|Gadus chalcogrammus|Pacific Ocean
Blue Whiting|Micromesistius poutassou|Atlantic Ocean
Hake|Merluccius merluccius|Atlantic Ocean
Argentine Hake|Merluccius hubbsi|Atlantic Ocean
Pacific Hake|Merluccius productus|Pacific Ocean
Silver Hake|Merluccius bilinearis|Atlantic Ocean
Cape Hake|Merluccius capensis|Atlantic Ocean
Redfish|Sebastes marinus|Atlantic Ocean
Pacific Ocean Perch|Sebastes alutus|Pacific Ocean
Sablefish|Anoplopoma fimbria|Pacific Ocean
Lingcod|Ophiodon elongatus|Pacific Ocean
European Hake|Merluccius merluccius|Atlantic Ocean
Atlantic Halibut|Hippoglossus hippoglossus|Atlantic Ocean
Pacific Halibut|Hippoglossus stenolepis|Pacific Ocean
Greenland Halibut|Reinhardtius hippoglossoides|Arctic Ocean
European Plaice|Pleuronectes platessa|Atlantic Ocean
American Plaice|Hippoglossoides platessoides|Atlantic Ocean
Yellowfin Sole|Limanda aspera|Pacific Ocean
Japanese Flounder|Paralichthys olivaceus|Pacific Ocean
Southern Flounder|Paralichthys lethostigma|Atlantic Ocean
Summer Flounder|Paralichthys dentatus|Atlantic Ocean
European Flounder|Platichthys flesus|Atlantic Ocean
Atlantic Dab|Limanda limanda|Atlantic Ocean
Common Sole|Solea solea|Atlantic Ocean
Senegalese Sole|Solea senegalensis|Atlantic Ocean
Megrim|Lepidorhombus whiffiagonis|Atlantic Ocean
Turbot|Scophthalmus maximus|Atlantic Ocean
Brill|Scophthalmus rhombus|Atlantic Ocean
Atlantic Salmon|Salmo salar|Atlantic Ocean
Chinook Salmon|Oncorhynchus tshawytscha|Pacific Ocean
Chum Salmon|Oncorhynchus keta|Pacific Ocean
Coho Salmon|Oncorhynchus kisutch|Pacific Ocean
Sockeye Salmon|Oncorhynchus nerka|Pacific Ocean
Pink Salmon|Oncorhynchus gorbuscha|Pacific Ocean
Atlantic Sea Trout|Salmo trutta|Atlantic Ocean
Arctic Char|Salvelinus alpinus|Arctic Ocean
Lake Trout|Salvelinus namaycush|Arctic Ocean
Rainbow Trout|Oncorhynchus mykiss|Pacific Ocean
European Eel|Anguilla anguilla|Atlantic Ocean
American Eel|Anguilla rostrata|Atlantic Ocean
Japanese Eel|Anguilla japonica|Pacific Ocean
Shortfin Eel|Anguilla australis|Pacific Ocean
Giant Trevally|Caranx ignobilis|Indian Ocean
Bluefin Trevally|Caranx melampygus|Pacific Ocean
Bigeye Trevally|Caranx sexfasciatus|Indian Ocean
Golden Trevally|Gnathandon speciosus|Pacific Ocean
Horse-eye Jack|Caranx latus|Atlantic Ocean
Crevalle Jack|Caranx hippos|Atlantic Ocean
Yellow Jack|Carangoides bartholomaei|Atlantic Ocean
Rainbow Runner|Elagatis bipinnulata|Indian Ocean
Greater Amberjack|Seriola dumerili|Atlantic Ocean
Yellowtail Amberjack|Seriola lalandi|Pacific Ocean
Japanese Amberjack|Seriola quinqueradiata|Pacific Ocean
Almaco Jack|Seriola rivoliana|Pacific Ocean
Atlantic Tarpon|Megalops atlanticus|Atlantic Ocean
Indo-Pacific Tarpon|Megalops cyprinoides|Indian Ocean
Milkfish|Chanos chanos|Indian Ocean
Atlantic Cobia|Rachycentron canadum|Atlantic Ocean
Black Pomfret|Parastromateus niger|Indian Ocean
Silver Pomfret|Pampus argenteus|Indian Ocean
Chinese Pomfret|Pampus chinensis|Indian Ocean
Atlantic Pompano|Trachinotus carolinus|Atlantic Ocean
Florida Pompano|Trachinotus carolinus|Atlantic Ocean
Permit|Trachinotus falcatus|Atlantic Ocean
Palometa|Trachinotus goodei|Atlantic Ocean
Red Drum|Sciaenops ocellatus|Atlantic Ocean
Black Drum|Pogonias cromis|Atlantic Ocean
Atlantic Croaker|Micropogonias undulatus|Atlantic Ocean
Yellow Croaker|Larimichthys polyactis|Pacific Ocean
Large Yellow Croaker|Larimichthys crocea|Pacific Ocean
Atlantic Weakfish|Cynoscion regalis|Atlantic Ocean
Spotted Seatrout|Cynoscion nebulosus|Atlantic Ocean
European Seabass|Dicentrarchus labrax|Atlantic Ocean
Asian Seabass|Lates calcarifer|Indian Ocean
White Seabass|Atractoscion nobilis|Pacific Ocean
Japanese Sea Bass|Lateolabrax japonicus|Pacific Ocean
Barramundi|Lates calcarifer|Indian Ocean
Grouper|Epinephelus coioides|Indian Ocean
Brownspotted Grouper|Epinephelus chlorostigma|Indian Ocean
Malabar Grouper|Epinephelus malabaricus|Indian Ocean
Orange-spotted Grouper|Epinephelus coioides|Indian Ocean
Camouflage Grouper|Epinephelus polyphekadion|Pacific Ocean
Potato Grouper|Epinephelus tukula|Indian Ocean
Giant Grouper|Epinephelus lanceolatus|Indian Ocean
Red Grouper|Epinephelus morio|Atlantic Ocean
Black Grouper|Mycteroperca bonaci|Atlantic Ocean
Gag Grouper|Mycteroperca microlepis|Atlantic Ocean
Nassau Grouper|Epinephelus striatus|Atlantic Ocean
Snowy Grouper|Hyporthodus niveatus|Atlantic Ocean
Atlantic Mahi-Mahi|Coryphaena hippurus|Atlantic Ocean
Indo-Pacific Mahi-Mahi|Coryphaena hippurus|Pacific Ocean
Wahoo|Acanthocybium solandri|Pacific Ocean
Atlantic Sailfish|Istiophorus albicans|Atlantic Ocean
Indo-Pacific Sailfish|Istiophorus platypterus|Indian Ocean
Black Marlin|Istiompax indica|Indian Ocean
Blue Marlin|Makaira nigricans|Atlantic Ocean
Striped Marlin|Kajikia audax|Pacific Ocean
Swordfish|Xiphias gladius|Indian Ocean
Indo-Pacific Swordfish|Xiphias gladius|Pacific Ocean
Blue Shark|Prionace glauca|Atlantic Ocean
Shortfin Mako|Isurus oxyrinchus|Pacific Ocean
Longfin Mako|Isurus paucus|Pacific Ocean
Oceanic Whitetip Shark|Carcharhinus longimanus|Indian Ocean
Silky Shark|Carcharhinus falciformis|Indian Ocean
Tiger Shark|Galeocerdo cuvier|Indian Ocean
Bull Shark|Carcharhinus leucas|Indian Ocean
Blacktip Shark|Carcharhinus limbatus|Atlantic Ocean
Spinner Shark|Carcharhinus brevipinna|Atlantic Ocean
Dusky Shark|Carcharhinus obscurus|Indian Ocean
Sandbar Shark|Carcharhinus plumbeus|Atlantic Ocean
Great Hammerhead|Sphyrna mokarran|Atlantic Ocean
Scalloped Hammerhead|Sphyrna lewini|Pacific Ocean
Whale Shark|Rhincodon typus|Indian Ocean
Basking Shark|Cetorhinus maximus|Atlantic Ocean
Manta Ray|Mobula birostris|Indian Ocean
Reef Manta Ray|Mobula alfredi|Indian Ocean
Oceanic Manta Ray|Mobula birostris|Pacific Ocean
Mobula Ray|Mobula mobular|Atlantic Ocean
Atlantic Stingray|Dasyatis sabina|Atlantic Ocean
Blue Spotted Stingray|Taeniura lymma|Indian Ocean
Cowtail Stingray|Pastinachus ater|Indian Ocean
Common Eagle Ray|Myliobatis aquila|Atlantic Ocean
Spotted Eagle Ray|Aetobatus narinari|Atlantic Ocean
Atlantic Guitarfish|Rhinobatos rhinobatos|Atlantic Ocean
Giant Freshwater Stingray|Urogymnus polylepis|Indian Ocean
Blacktip Reef Shark|Carcharhinus melanopterus|Indian Ocean
Whitetip Reef Shark|Triaenodon obesus|Indian Ocean
Grey Reef Shark|Carcharhinus amblyrhynchos|Pacific Ocean
Silvertip Shark|Carcharhinus albimarginatus|Indian Ocean
Leopard Shark|Triakis semifasciata|Pacific Ocean
Nurse Shark|Ginglymostoma cirratum|Atlantic Ocean
Zebra Shark|Stegostoma tigrinum|Indian Ocean
Epaulette Shark|Hemiscyllium ocellatum|Pacific Ocean
Goblin Shark|Mitsukurina owstoni|Pacific Ocean
Frilled Shark|Chlamydoselachus anguineus|Atlantic Ocean
Giant Oceanic Sunfish|Mola alexandrini|Pacific Ocean
Ocean Sunfish|Mola mola|Atlantic Ocean
Southern Sunfish|Mola ramsayi|Indian Ocean
Opah|Lampris megalopsis|Pacific Ocean
Pacific Opah|Lampris megalopsis|Pacific Ocean
Atlantic Butterfish|Peprilus triacanthus|Atlantic Ocean
Atlantic Menhaden|Brevoortia tyrannus|Atlantic Ocean
Gulf Menhaden|Brevoortia patronus|Atlantic Ocean
Pacific Threadfin|Polydactylus sexfilis|Pacific Ocean
Indian Threadfin|Polydactylus indicus|Indian Ocean
Fourfinger Threadfin|Eleutheronema tetradactylum|Indian Ocean
Giant Threadfin|Polydactylus quadrifilis|Atlantic Ocean
Red Mullet|Mullus barbatus|Atlantic Ocean
Striped Red Mullet|Mullus surmuletus|Atlantic Ocean
Yellowstripe Goatfish|Mulloidichthys flavolineatus|Indian Ocean
Blue Goatfish|Parupeneus cyclostomus|Indian Ocean
Common Goatfish|Mullus barbatus|Atlantic Ocean
Emperor Red Snapper|Lutjanus sebae|Indian Ocean
Mangrove Snapper|Lutjanus argentimaculatus|Indian Ocean
Red Snapper|Lutjanus campechanus|Atlantic Ocean
Yellowtail Snapper|Ocyurus chrysurus|Atlantic Ocean
Lane Snapper|Lutjanus synagris|Atlantic Ocean
Cubera Snapper|Lutjanus cyanopterus|Atlantic Ocean
Dog Snapper|Lutjanus jocu|Atlantic Ocean
Emperor Snapper|Lutjanus johnii|Indian Ocean
Queen Snapper|Etelis oculatus|Atlantic Ocean
Pink Snapper|Pristipomoides filamentosus|Pacific Ocean
Jobfish|Pristipomoides multidens|Indian Ocean
Red Emperor|Lutjanus sebae|Indian Ocean
Red Lionfish|Pterois volitans|Pacific Ocean
Blackspot Snapper|Lutjanus fulviflamma|Indian Ocean
Coral Trout|Plectropomus leopardus|Pacific Ocean
Humpback Grouper|Cromileptes altivelis|Indian Ocean
Moorish Idol|Zanclus cornutus|Indian Ocean
Parrotfish|Chlorurus sordidus|Indian Ocean
Bullethead Parrotfish|Chlorurus sordidus|Pacific Ocean
Napoleon Wrasse|Cheilinus undulatus|Indian Ocean
Common Rabbitfish|Siganus sutor|Indian Ocean
Goldlined Rabbitfish|Siganus lineatus|Indian Ocean
Dusky Rabbitfish|Siganus luridus|Atlantic Ocean
Pacific Barracuda|Sphyraena argentea|Pacific Ocean
Great Barracuda|Sphyraena barracuda|Indian Ocean
Yellowtail Barracuda|Sphyraena flavicauda|Indian Ocean
European Barracuda|Sphyraena sphyraena|Atlantic Ocean
Pacific Mackerel Scad|Decapterus macrosoma|Pacific Ocean
Indian Scad|Decapterus russelli|Indian Ocean
Round Scad|Decapterus punctatus|Atlantic Ocean
Bigeye Scad|Selar crumenophthalmus|Pacific Ocean
Yellowtail Scad|Atule mate|Indian Ocean
Blue Runner|Caranx crysos|Atlantic Ocean
Bar Jack|Caranx ruber|Atlantic Ocean
"""

SPECIES = []

for line in SPECIES_DATA.strip().splitlines():
    parts = line.split("|")
    if len(parts) != 3:
        continue
    common_name, scientific_name, region = parts
    SPECIES.append({
        "common_name": common_name.strip(),
        "scientific_name": scientific_name.strip(),
        "region": region.strip()
    })

unique_species = []
seen = set()
for species in SPECIES:
    key = (species["common_name"], species["scientific_name"])
    if key not in seen:
        seen.add(key)
        unique_species.append(species)

SPECIES = unique_species[:200]
if len(SPECIES) != 200:
    raise ValueError(f"Expected 200 species but catalog contains {len(SPECIES)}.")

REGIONS = {
    "Indian Ocean": {"lat_min": -35, "lat_max": 25, "lon_min": 40, "lon_max": 110},
    "Pacific Ocean": {"lat_min": -45, "lat_max": 45, "lon_min": 120, "lon_max": 180},
    "Atlantic Ocean": {"lat_min": -45, "lat_max": 65, "lon_min": -80, "lon_max": 20},
    "Arctic Ocean": {"lat_min": 60, "lat_max": 82, "lon_min": -180, "lon_max": 180}
}

SEASON_OPTIONS = ["Spring", "Summer", "Autumn", "Winter", "Spring-Summer", "Summer-Autumn", "Winter-Spring", "Monsoon", "Pre-Monsoon", "Post-Monsoon"]
TRIGGERS = ["Sea surface temperature", "Water temperature", "Plankton bloom", "Prey abundance", "Ocean currents", "Monsoon currents", "Upwelling", "Food availability", "Spawning cycle", "Day length", "Dissolved oxygen", "Salinity change", "Thermal fronts", "Chlorophyll concentration", "Seasonal productivity"]

def clamp(value, low, high):
    return max(low, min(high, value))

def normalize_longitude(lon):
    while lon > 180: lon -= 360
    while lon < -180: lon += 360
    return lon

def fix_longitude(lat, lon):
    if 8.0 <= lat <= 22.0:
        if 72.5 <= lon <= 80.5:
            if lon > 77.0:
                return 80.8 + (lon - 77.0) * 0.5
            else:
                return 72.0 - (77.0 - lon) * 0.5
    if 6.0 <= lat < 8.0 and 79.0 <= lon <= 82.0:
        return 82.5 + (lon - 79.0) * 0.5
    return lon

def distance_km(lat1, lon1, lat2, lon2):
    radius = 6371.0
    p1 = math.radians(lat1)
    p2 = math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * radius * math.asin(math.sqrt(a))

def get_route(region):
    box = REGIONS[region]
    start_lat = random.uniform(box["lat_min"] + 5, box["lat_max"] - 5)
    start_lon = random.uniform(box["lon_min"], box["lon_max"])
    lat_change = random.uniform(-12, 12)
    lon_change = random.uniform(-18, 18)
    end_lat = clamp(start_lat + lat_change, box["lat_min"] + 2, box["lat_max"] - 2)
    end_lon = normalize_longitude(start_lon + lon_change)
    return start_lat, start_lon, end_lat, end_lon

def generate_waypoints(start_lat, start_lon, end_lat, end_lon, count=None):
    if count is None:
        count = random.randint(3, 5)
    waypoints = []
    for i in range(1, count + 1):
        ratio = i / (count + 1)
        lat = start_lat + (end_lat - start_lat) * ratio
        lon = start_lon + (end_lon - start_lon) * ratio
        curvature = math.sin(ratio * math.pi)
        lat += random.uniform(-1.0, 1.0) * curvature
        lon += random.uniform(-1.2, 1.2) * curvature
        lon = fix_longitude(lat, normalize_longitude(lon))
        waypoints.append([round(lat, 4), round(lon, 4)])
    return waypoints

def apply_noise(lat, lon, intensity=0.7):
    return (lat + random.gauss(0, intensity), lon + random.gauss(0, intensity))

def apply_poleward_shift(lat, lon, warming_multiplier):
    magnitude = random.uniform(0.15, 0.60) * warming_multiplier
    if lat > 0: lat += magnitude
    elif lat < 0: lat -= magnitude
    else: lat += random.choice([-1, 1]) * magnitude * 0.5
    lon += random.uniform(-0.25, 0.25) * warming_multiplier
    return lat, normalize_longitude(lon)

def climate_description(distance):
    distance = round(distance)
    descriptions = [
        f"Route shifted approximately {distance} km poleward due to ocean warming.",
        f"Feeding habitat projected to move approximately {distance} km toward higher latitudes.",
        f"Thermal habitat shifted approximately {distance} km because of increasing sea temperatures.",
        f"Predicted migration corridor moved approximately {distance} km north/south under warming conditions.",
        f"Climate-driven warming simulated a route displacement of approximately {distance} km."
    ]
    return random.choice(descriptions)

def choose_environmental_data():
    sst = random.uniform(7.0, 30.0)
    depth = random.choice([random.randint(10, 60), random.randint(50, 150), random.randint(100, 300), random.randint(250, 800), random.randint(500, 1500)])
    triggers = random.sample(TRIGGERS, random.randint(3, 5))
    season = random.choice(SEASON_OPTIONS)
    return (round(sst, 1), depth, triggers, season)

def generate_historical_record(species, route, environmental_data, year):
    (base_start_lat, base_start_lon, base_end_lat, base_end_lon) = route
    (preferred_sst, base_depth, triggers, season) = environmental_data
    year_offset = abs(year - HISTORICAL_YEARS[-1])
    noise = 0.35 + (year_offset * 0.08)
    start_lat, start_lon = apply_noise(base_start_lat, base_start_lon, noise)
    start_lon = fix_longitude(start_lat, start_lon)
    end_lat, end_lon = apply_noise(base_end_lat, base_end_lon, noise)
    end_lon = fix_longitude(end_lat, end_lon)
    waypoints = generate_waypoints(start_lat, start_lon, end_lat, end_lon)
    confidence = round(random.uniform(72, 96), 1)
    return {
        "species_id": species["species_id"],
        "common_name": species["common_name"],
        "scientific_name": species["scientific_name"],
        "migration_season": season,
        "start_lat": round(start_lat, 4),
        "start_lon": round(start_lon, 4),
        "end_lat": round(end_lat, 4),
        "end_lon": round(end_lon, 4),
        "waypoints": waypoints,
        "avg_depth_meters": base_depth,
        "preferred_sst_celsius": preferred_sst,
        "environmental_triggers": triggers,
        "historical_year": year,
        "predicted_year": None,
        "climate_anomaly_impact": "Historical route variation simulated from annual oceanographic variability.",
        "confidence_score": confidence
    }

def generate_prediction_record(species, route, environmental_data):
    (base_start_lat, base_start_lon, base_end_lat, base_end_lon) = route
    (preferred_sst, base_depth, triggers, season) = environmental_data
    warming_multiplier = random.uniform(0.8, 1.5)
    start_lat, start_lon = apply_poleward_shift(base_start_lat, base_start_lon, warming_multiplier)
    end_lat, end_lon = apply_poleward_shift(base_end_lat, base_end_lon, warming_multiplier)
    start_lat, start_lon = apply_noise(start_lat, start_lon, 0.15)
    start_lon = fix_longitude(start_lat, start_lon)
    end_lat, end_lon = apply_noise(end_lat, end_lon, 0.15)
    end_lon = fix_longitude(end_lat, end_lon)
    waypoints = generate_waypoints(start_lat, start_lon, end_lat, end_lon)
    old_mid_lat = (base_start_lat + base_end_lat) / 2
    old_mid_lon = (base_start_lon + base_end_lon) / 2
    new_mid_lat = (start_lat + end_lat) / 2
    new_mid_lon = (start_lon + end_lon) / 2
    shift_km = distance_km(old_mid_lat, old_mid_lon, new_mid_lat, new_mid_lon)
    confidence = 92 - (warming_multiplier * random.uniform(2, 7))
    confidence = clamp(confidence, 65, 96)
    predicted_sst = preferred_sst + random.uniform(0.2, 1.0)
    predicted_depth = max(5, int(base_depth * random.uniform(0.95, 1.05)))
    return {
        "species_id": species["species_id"],
        "common_name": species["common_name"],
        "scientific_name": species["scientific_name"],
        "migration_season": season,
        "start_lat": round(start_lat, 4),
        "start_lon": round(start_lon, 4),
        "end_lat": round(end_lat, 4),
        "end_lon": round(end_lon, 4),
        "waypoints": waypoints,
        "avg_depth_meters": predicted_depth,
        "preferred_sst_celsius": round(predicted_sst, 1),
        "environmental_triggers": triggers,
        "historical_year": None,
        "predicted_year": PREDICTION_YEAR,
        "climate_anomaly_impact": climate_description(shift_km),
        "confidence_score": round(confidence, 1)
    }

def generate_dataset():
    records = []
    for index, species_data in enumerate(SPECIES, start=1):
        species = {**species_data, "species_id": f"SPC-{index:03d}"}
        route = get_route(species["region"])
        environmental_data = choose_environmental_data()
        for year in HISTORICAL_YEARS:
            records.append(generate_historical_record(species, route, environmental_data, year))
        records.append(generate_prediction_record(species, route, environmental_data))
    return records

def save_json(records):
    with open(OUTPUT_JSON, "w", encoding="utf-8") as file:
        json.dump(records, file, indent=2, ensure_ascii=False)

def save_csv(records):
    if not records: return
    fieldnames = ["species_id", "common_name", "scientific_name", "migration_season", "start_lat", "start_lon", "end_lat", "end_lon", "waypoints", "avg_depth_meters", "preferred_sst_celsius", "environmental_triggers", "historical_year", "predicted_year", "climate_anomaly_impact", "confidence_score"]
    with open(OUTPUT_CSV, "w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(file, fieldnames=fieldnames)
        writer.writeheader()
        for record in records:
            row = record.copy()
            row["waypoints"] = json.dumps(record["waypoints"])
            row["environmental_triggers"] = json.dumps(record["environmental_triggers"])
            writer.writerow(row)

def main():
    print("=" * 60)
    print("OCEANIX FISH MIGRATION DATASET GENERATOR")
    print("=" * 60)
    records = generate_dataset()
    print(f"Records generated: {len(records)}")
    save_json(records)
    save_csv(records)
    print("Dataset generation complete.")

if __name__ == "__main__":
    main()
