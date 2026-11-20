export type MarineLayerType = 
  | "fishing_zone"
  | "port"
  | "marine_life"
  | "availability_heatmap"
  | "environment";

export type FishingPressureType = "Low" | "Medium" | "High" | null;
export type SuitabilityType = "Low" | "Medium" | "High" | null;

export interface MarineDataPoint {
  id: string;
  layer: MarineLayerType;
  name: string;
  species: string | null;
  latitude: number;
  longitude: number;
  availabilityPercent: number | null;
  temperatureC: number | null;
  depthM: number | null;
  waveHeightM: number | null;
  fishingPressure: FishingPressureType;
  suitability: SuitabilityType;
  status: string | null;
}

export interface MarineFilters {
  species: string | null;
  region: string | null;
  minAvailability: number | null;
  maxAvailability: number | null;
  fishingPressure: string[];
  minDepth: number | null;
  maxDepth: number | null;
  minTemperature: number | null;
  maxTemperature: number | null;
  minWaveHeight: number | null;
  maxWaveHeight: number | null;
  searchQuery: string | null;
}
