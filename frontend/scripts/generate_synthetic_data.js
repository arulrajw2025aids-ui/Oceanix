import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '../public/data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper for random numbers
const randomNum = (min, max, decimals = 0) => {
  const num = Math.random() * (max - min) + min;
  return Number(num.toFixed(decimals));
};

// --- Generate Vessels ---
const VESSEL_TYPES = ['Deep Sea Trawler', 'Purse Seiner', 'Gillnetter', 'Trawler', 'Longliner', 'Tuna Clipper'];
const PORTS = [
  { port: 'Cuddalore', state: 'Tamil Nadu', lat: [11.0, 12.0], lng: [79.5, 80.5] },
  { port: 'Kochi', state: 'Kerala', lat: [9.0, 10.5], lng: [75.5, 76.5] },
  { port: 'Visakhapatnam', state: 'Andhra Pradesh', lat: [16.5, 18.0], lng: [83.0, 84.5] },
  { port: 'Ratnagiri', state: 'Maharashtra', lat: [16.0, 18.0], lng: [72.5, 73.5] },
  { port: 'Veraval', state: 'Gujarat', lat: [20.0, 22.0], lng: [69.0, 71.0] },
  { port: 'Mangalore', state: 'Karnataka', lat: [12.0, 14.0], lng: [74.0, 75.0] },
  { port: 'Tuticorin', state: 'Tamil Nadu', lat: [8.0, 9.5], lng: [78.0, 79.0] },
  { port: 'Nagapattinam', state: 'Tamil Nadu', lat: [10.0, 11.5], lng: [79.5, 80.5] },
  { port: 'Paradeep', state: 'Odisha', lat: [19.5, 21.0], lng: [86.0, 87.5] },
  { port: 'Port Blair', state: 'Andaman & Nicobar', lat: [11.0, 13.0], lng: [92.0, 93.5] }
];
const STATUSES = ['FISHING', 'TRANSIT', 'NET_DEPLOYED'];

const vessels = [];
for (let i = 1; i <= 100; i++) {
  const portInfo = PORTS[Math.floor(Math.random() * PORTS.length)];
  
  vessels.push({
    vessel_id: `VES-IN-${portInfo.state.substring(0, 2).toUpperCase()}-${String(i).padStart(3, '0')}`,
    name: `Ocean Vessel ${i}`,
    type: VESSEL_TYPES[Math.floor(Math.random() * VESSEL_TYPES.length)],
    port_of_origin: portInfo.port,
    state: portInfo.state,
    coordinates: {
      latitude: randomNum(portInfo.lat[0], portInfo.lat[1], 4),
      longitude: randomNum(portInfo.lng[0], portInfo.lng[1], 4)
    },
    speed_knots: randomNum(0.5, 18.0, 1),
    heading_deg: randomNum(0, 359, 1),
    status: STATUSES[Math.floor(Math.random() * STATUSES.length)]
  });
}

// --- Generate Species ---
const SPECIES_BASE = [
  { common: "Indian Mackerel", scientific: "Rastrelliger kanagurta" },
  { common: "Oil Sardine", scientific: "Sardinella longiceps" },
  { common: "Yellowfin Tuna", scientific: "Thunnus albacares" },
  { common: "King Seer Fish", scientific: "Scomberomorus commerson" },
  { common: "Silver Pomfret", scientific: "Pampus argenteus" },
  { common: "Bombay Duck", scientific: "Harpadon nehereus" },
  { common: "Malabar Trevally", scientific: "Carangoides malabaricus" },
  { common: "Ribbon Fish", scientific: "Trichiurus lepturus" },
  { common: "Emperor Fish", scientific: "Lethrinus microdon" },
  { common: "Skipjack Tuna", scientific: "Katsuwonus pelamis" }
];
const HABITATS = ['Pelagic-neritic', 'Coastal pelagic', 'Oceanic pelagic', 'Coastal & Offshore Reefs', 'Demersal', 'Benthic'];
const CONSERVATION = ['Least Concern', 'Near Threatened', 'Vulnerable', 'Data Deficient'];

const species = [];
for (let i = 1; i <= 200; i++) {
  const base = SPECIES_BASE[i % SPECIES_BASE.length];
  
  species.push({
    species_id: `SPEC-${String(i).padStart(3, '0')}`,
    common_name: `${base.common} Variant ${i}`,
    scientific_name: `${base.scientific} sub. ${i}`,
    local_names: {
      tamil: `TamilName ${i}`,
      malayalam: `MalayalamName ${i}`,
      marathi: `MarathiName ${i}`
    },
    habitat: HABITATS[Math.floor(Math.random() * HABITATS.length)],
    optimal_sst_celsius: {
      min: randomNum(22, 26, 1),
      max: randomNum(27, 31, 1)
    },
    depth_range_meters: [randomNum(5, 30), randomNum(50, 500)],
    conservation_status: CONSERVATION[Math.floor(Math.random() * CONSERVATION.length)]
  });
}

fs.writeFileSync(path.join(DATA_DIR, 'vessels.json'), JSON.stringify(vessels, null, 2));
fs.writeFileSync(path.join(DATA_DIR, 'species.json'), JSON.stringify(species, null, 2));

console.log('Successfully generated 100 vessels and 200 species datasets in public/data/');
