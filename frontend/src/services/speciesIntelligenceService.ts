import { speciesData } from '../data/speciesData';

export interface SpeciesIntelligence {
  name: string;
  scientificName: string;
  confidence: number;
  observedDepth?: string;
  temperature?: string;
  preferredDepth: string;
  temperatureRange: string;
  habitat: string;
  populationStatus: string;
  lat?: number;
  lon?: number;
}

export interface RegionIntelligence {
  region: string;
  species: SpeciesIntelligence[];
}

export const DEFAULT_SPECIES_DATA: SpeciesIntelligence = {
  name: "Yellowfin Tuna",
  scientificName: "Thunnus albacares",
  confidence: 93,
  observedDepth: "120 m",
  temperature: "24.0 °C",
  preferredDepth: "50–250 m",
  temperatureRange: "20–30°C",
  habitat: "Open ocean",
  populationStatus: "Near Threatened",
  lat: 1.7975,
  lon: 41.7449
};

const SPECIES_DB = [
  {
    id: "yellowfin-tuna",
    commonName: "Yellowfin Tuna",
    scientificName: "Thunnus albacares",
    regions: ["Arabian Sea", "Bay of Bengal", "Indian Ocean", "Open Indian Ocean"],
    minDepth: 50,
    maxDepth: 250,
    minTemperature: 20,
    maxTemperature: 30,
    confidenceBase: 87,
    populationStatus: "Stable",
    habitat: "Open ocean"
  },
  {
    id: "skipjack-tuna",
    commonName: "Skipjack Tuna",
    scientificName: "Katsuwonus pelamis",
    regions: ["Indian Ocean", "Bay of Bengal", "Arabian Sea", "Open Indian Ocean"],
    minDepth: 20,
    maxDepth: 200,
    minTemperature: 21,
    maxTemperature: 29,
    confidenceBase: 91,
    populationStatus: "Stable",
    habitat: "Tropical open ocean"
  },
  {
    id: "bigeye-tuna",
    commonName: "Bigeye Tuna",
    scientificName: "Thunnus obesus",
    regions: ["Indian Ocean", "Open Indian Ocean", "Arabian Sea"],
    minDepth: 100,
    maxDepth: 500,
    minTemperature: 10,
    maxTemperature: 26,
    confidenceBase: 88,
    populationStatus: "Vulnerable",
    habitat: "Tropical & subtropical pelagic"
  },
  {
    id: "albacore-tuna",
    commonName: "Albacore Tuna",
    scientificName: "Thunnus alalunga",
    regions: ["Open Indian Ocean", "Indian Ocean"],
    minDepth: 50,
    maxDepth: 400,
    minTemperature: 10,
    maxTemperature: 22,
    confidenceBase: 86,
    populationStatus: "Near Threatened",
    habitat: "Open ocean pelagic"
  },
  {
    id: "bluefin-tuna",
    commonName: "Bluefin Tuna",
    scientificName: "Thunnus thynnus",
    regions: ["Open Indian Ocean", "Indian Ocean"],
    minDepth: 10,
    maxDepth: 500,
    minTemperature: 8,
    maxTemperature: 20,
    confidenceBase: 74,
    populationStatus: "Endangered",
    habitat: "Pelagic open ocean"
  },
  {
    id: "indian-oil-sardine",
    commonName: "Indian Oil Sardine",
    scientificName: "Sardinella longiceps",
    regions: ["Arabian Sea", "Kerala Coast", "Tamil Nadu Coast", "Indian coastal region"],
    minDepth: 10,
    maxDepth: 100,
    minTemperature: 23,
    maxTemperature: 29,
    confidenceBase: 89,
    populationStatus: "Monitoring",
    habitat: "Coastal pelagic"
  },
  {
    id: "swordfish",
    commonName: "Swordfish",
    scientificName: "Xiphias gladius",
    regions: ["Arabian Sea", "Indian Ocean", "Open Indian Ocean"],
    minDepth: 200,
    maxDepth: 600,
    minTemperature: 15,
    maxTemperature: 22,
    confidenceBase: 78,
    populationStatus: "Stable",
    habitat: "Mesopelagic zone"
  },
  {
    id: "mahi-mahi",
    commonName: "Mahi Mahi",
    scientificName: "Coryphaena hippurus",
    regions: ["Arabian Sea", "Indian Ocean", "Open Indian Ocean", "Bay of Bengal"],
    minDepth: 0,
    maxDepth: 85,
    minTemperature: 21,
    maxTemperature: 30,
    confidenceBase: 85,
    populationStatus: "Stable",
    habitat: "Epipelagic zone"
  },
  {
    id: "hilsa",
    commonName: "Hilsa",
    scientificName: "Tenualosa ilisha",
    regions: ["Bay of Bengal", "Indian coastal region"],
    minDepth: 10,
    maxDepth: 50,
    minTemperature: 22,
    maxTemperature: 28,
    confidenceBase: 88,
    populationStatus: "Monitoring",
    habitat: "Estuarine and coastal"
  },
  {
    id: "indian-mackerel",
    commonName: "Indian Mackerel",
    scientificName: "Rastrelliger kanagurta",
    regions: ["Arabian Sea", "Bay of Bengal", "Tamil Nadu Coast", "Indian coastal region"],
    minDepth: 20,
    maxDepth: 90,
    minTemperature: 25,
    maxTemperature: 30,
    confidenceBase: 82,
    populationStatus: "Stable",
    habitat: "Coastal pelagic"
  },
  {
    id: "atlantic-mackerel",
    commonName: "Atlantic Mackerel",
    scientificName: "Scomber scombrus",
    regions: ["Open Indian Ocean", "Indian Ocean"],
    minDepth: 10,
    maxDepth: 200,
    minTemperature: 8,
    maxTemperature: 20,
    confidenceBase: 85,
    populationStatus: "Stable",
    habitat: "Coastal and pelagic"
  },
  {
    id: "anchovy",
    commonName: "Anchovy",
    scientificName: "Engraulis encrasicolus",
    regions: ["Indian coastal region", "Bay of Bengal", "Arabian Sea"],
    minDepth: 10,
    maxDepth: 100,
    minTemperature: 12,
    maxTemperature: 22,
    confidenceBase: 86,
    populationStatus: "Stable",
    habitat: "Coastal pelagic"
  }
];

function getRegionFromCoordinates(lat: number, lon: number): string {
    if (lat > 66) return "Arctic Ocean";
    if (lat < -50) return "Southern Ocean";
    if (lat >= 30 && lat <= 45 && lon >= -5 && lon <= 40) return "Mediterranean Sea";
    if (lat >= 5 && lat <= 26 && lon >= 50 && lon < 77) {
        if (lon < 77 && lat < 15) return "Kerala Coast";
        return "Arabian Sea";
    }
    if (lat >= 5 && lat <= 23 && lon >= 77 && lon <= 100) {
        if (lon < 85 && lat < 15) return "Tamil Nadu Coast";
        return "Bay of Bengal";
    }
    if (Math.abs(lat) < 5 && lon > 40 && lon < 100) {
        return "Indian coastal region";
    }
    if (lon >= -80 && lon <= 0 && lat > 0) return "North Atlantic";
    if (lon >= -60 && lon <= 20 && lat <= 0) return "South Atlantic";
    if ((lon > 100 || lon < -100) && lat > 0) return "North Pacific";
    if ((lon > 100 || lon < -70) && lat <= 0) return "South Pacific";
    return "Open Indian Ocean";
}

export class SpeciesIntelligenceService {
  static analyzeLocation(lat: number, lon: number, depth: number, temperature: number): RegionIntelligence {
    const region = getRegionFromCoordinates(lat, lon);
    const candidates: SpeciesIntelligence[] = [];

    // Find closest record by lat/lon in 202-species dataset
    let closestRecord: any = null;
    let minCoordDist = Infinity;
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      for (const item of speciesData) {
        if (item.latitude != null && item.longitude != null) {
          const d = Math.hypot(item.latitude - lat, item.longitude - lon);
          if (d < minCoordDist) {
            minCoordDist = d;
            closestRecord = item;
          }
        }
      }
    }

    if (closestRecord) {
      const depthDisplay = closestRecord.depthRange 
        ? (closestRecord.depthRange.includes('m') ? closestRecord.depthRange : `${closestRecord.depthRange} m`)
        : `${depth} m`;
      candidates.push({
        name: closestRecord.commonName,
        scientificName: closestRecord.scientificName || "Not available",
        confidence: Math.round(closestRecord.confidence || 92),
        observedDepth: `${depth} m`,
        temperature: `${temperature.toFixed(1)} °C`,
        preferredDepth: depthDisplay,
        temperatureRange: closestRecord.temperatureRange || "Not available",
        habitat: closestRecord.habitat || region,
        populationStatus: closestRecord.conservationStatus || closestRecord.populationTrend || "Stable",
        lat,
        lon
      });
    }

    for (const species of SPECIES_DB) {
        if (closestRecord && species.commonName.toLowerCase() === closestRecord.commonName.toLowerCase()) {
          continue;
        }
        let score = 0;
        if (species.regions.includes(region)) score += 45;
        if (temperature >= species.minTemperature && temperature <= species.maxTemperature) score += 30;
        if (depth >= species.minDepth && depth <= species.maxDepth) score += 25;
        
        if (score >= 40) {
            const fuzzyConfidence = Math.min(score + (Math.abs(Math.round(lat * lon * 17)) % 10), 98); 
            candidates.push({
                name: species.commonName,
                scientificName: species.scientificName,
                confidence: fuzzyConfidence,
                observedDepth: `${depth} m`,
                temperature: `${temperature.toFixed(1)} °C`,
                preferredDepth: `${species.minDepth}–${species.maxDepth} m`,
                temperatureRange: `${species.minTemperature}–${species.maxTemperature}°C`,
                habitat: species.habitat,
                populationStatus: species.populationStatus,
                lat,
                lon
            });
        }
    }
    
    candidates.sort((a, b) => b.confidence - a.confidence);
    
    return {
        region,
        species: candidates
    };
  }

  static getSpeciesByName(name: string): SpeciesIntelligence | null {
    if (!name) return null;
    const clean = name.trim().toLowerCase();

    // 1. Check SPECIES_DB (exact match first, then partial)
    const exactDb = SPECIES_DB.find(s => s.commonName.toLowerCase() === clean);
    const foundDb = exactDb || SPECIES_DB.find(s => s.commonName.toLowerCase().includes(clean) || clean.includes(s.commonName.toLowerCase()));
    if (foundDb) {
      return {
        name: foundDb.commonName,
        scientificName: foundDb.scientificName || "Not available",
        confidence: foundDb.confidenceBase || 90,
        observedDepth: `${foundDb.minDepth} m`,
        temperature: `${foundDb.minTemperature} °C`,
        preferredDepth: `${foundDb.minDepth}–${foundDb.maxDepth} m`,
        temperatureRange: `${foundDb.minTemperature}–${foundDb.maxTemperature}°C`,
        habitat: foundDb.habitat || "Not available",
        populationStatus: foundDb.populationStatus || "Not available"
      };
    }

    // 2. Check 202-species dataset in speciesData (exact match first, then partial)
    const exactData = speciesData.find(s => s.commonName.toLowerCase() === clean);
    const foundData = exactData 
      || speciesData.find(s => s.commonName.toLowerCase().includes(clean))
      || speciesData.find(s => clean.includes(s.commonName.toLowerCase()));

    if (foundData) {
      const depthDisplay = foundData.depthRange 
        ? (foundData.depthRange.includes('m') ? foundData.depthRange : `${foundData.depthRange} m`)
        : "Not available";
      return {
        name: foundData.commonName,
        scientificName: foundData.scientificName || "Not available",
        confidence: Math.round(foundData.confidence || 90),
        observedDepth: depthDisplay,
        temperature: foundData.temperatureRange || "Not available",
        preferredDepth: depthDisplay,
        temperatureRange: foundData.temperatureRange || "Not available",
        habitat: foundData.habitat || "Not available",
        populationStatus: foundData.conservationStatus || foundData.populationTrend || "Not available",
        lat: foundData.latitude,
        lon: foundData.longitude
      };
    }

    return null;
  }

  static resolveSpeciesIntelligence(input: any): SpeciesIntelligence {
    if (!input) {
      return { ...DEFAULT_SPECIES_DATA };
    }

    if (typeof input === 'string') {
      const trimmed = input.trim();
      if (!trimmed || trimmed.toLowerCase() === 'all' || trimmed.toLowerCase() === 'all species') {
        return { ...DEFAULT_SPECIES_DATA };
      }
      const fromDb = this.getSpeciesByName(trimmed);
      if (fromDb) return fromDb;

      return {
        name: trimmed,
        scientificName: "Not available",
        confidence: 88,
        observedDepth: "Not available",
        temperature: "Not available",
        preferredDepth: "Not available",
        temperatureRange: "Not available",
        habitat: "Not available",
        populationStatus: "Not available"
      };
    }

    // Input is an object - inspect all common name fields
    const rawName = input.name || input.common_name || input.commonName || input.species || input.target_species || (input.platform_type && input.platform_type !== 'Observation' ? input.platform_type : null);
    const name = (rawName && typeof rawName === 'string' && rawName !== 'All') 
      ? rawName.trim() 
      : (input.id ? `Species (${input.id})` : "Marine Observation");

    const ref = this.getSpeciesByName(name);

    // Observed depth
    let observedDepth = "Not available";
    if (input.observedDepth != null && input.observedDepth !== "") {
      observedDepth = String(input.observedDepth).includes('m') ? String(input.observedDepth) : `${input.observedDepth} m`;
    } else if (input.avg_depth_meters != null) {
      observedDepth = `${input.avg_depth_meters} m`;
    } else if (input.depth != null && input.depth !== "") {
      observedDepth = String(input.depth).includes('m') ? String(input.depth) : `${input.depth} m`;
    } else if (input.depthM != null && input.depthM !== "") {
      observedDepth = `${input.depthM} m`;
    } else if (ref?.observedDepth) {
      observedDepth = ref.observedDepth;
    }

    // Observed temperature
    let temperature = "Not available";
    if (input.temperature != null && input.temperature !== "") {
      temperature = String(input.temperature).includes('°C') ? String(input.temperature) : `${input.temperature} °C`;
    } else if (input.preferred_sst_celsius != null) {
      temperature = `${input.preferred_sst_celsius} °C`;
    } else if (input.temperatureC != null) {
      temperature = `${input.temperatureC} °C`;
    } else if (input.temp != null && input.temp !== "") {
      temperature = typeof input.temp === 'number' ? `${input.temp.toFixed(1)} °C` : String(input.temp);
    } else if (ref?.temperature) {
      temperature = ref.temperature;
    }

    // Scientific name
    const scientificName = input.scientificName || input.scientific_name || ref?.scientificName || "Not available";

    // Confidence
    const rawConf = input.confidence ?? input.confidence_score ?? input.conf ?? ref?.confidence ?? 90;
    const confidence = typeof rawConf === 'number' ? Math.round(rawConf) : Number(rawConf) || 90;

    // Preferred depth
    const preferredDepth = input.preferredDepth || input.depthRange || input.preferred_depth || ref?.preferredDepth || "Not available";

    // Temperature range
    const temperatureRange = input.temperatureRange || input.temperature_range || ref?.temperatureRange || "Not available";

    // Habitat
    const habitat = input.habitat || input.typical_habitat || ref?.habitat || "Not available";

    // Population status
    const populationStatus = input.populationStatus || input.population_status || input.conservationStatus || input.conservation_status || ref?.populationStatus || "Not available";

    const lat = input.latitude ?? input.start_lat ?? input.lat ?? ref?.lat;
    const lon = input.longitude ?? input.start_lon ?? input.lon ?? ref?.lon;

    return {
      name,
      scientificName,
      confidence,
      observedDepth,
      temperature,
      preferredDepth,
      temperatureRange,
      habitat,
      populationStatus,
      lat,
      lon
    };
  }
}
