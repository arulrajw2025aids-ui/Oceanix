import type { FishMigrationRecord } from '../types/fishMigration';

export const fetchMigrationData = async (): Promise<FishMigrationRecord[]> => {
  try {
    const response = await fetch('/data/fish_migration_dataset.json');
    if (!response.ok) {
      throw new Error('Failed to fetch fish migration dataset');
    }
    const data: FishMigrationRecord[] = await response.json();
    return data;
  } catch (error) {
    console.error('Error loading migration data:', error);
    return [];
  }
};

export const getUniqueSpecies = (records: FishMigrationRecord[]): { id: string, name: string }[] => {
  const speciesMap = new Map<string, string>();
  records.forEach(r => {
    if (!speciesMap.has(r.species_id)) {
      speciesMap.set(r.species_id, r.common_name);
    }
  });
  
  return Array.from(speciesMap.entries())
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
};

export const getRecordsForSpecies = (records: FishMigrationRecord[], speciesId: string): FishMigrationRecord[] => {
  return records.filter(r => r.species_id === speciesId).sort((a, b) => {
    // Sort historical years first, then prediction
    const aYear = a.historical_year || a.predicted_year || 0;
    const bYear = b.historical_year || b.predicted_year || 0;
    return aYear - bYear;
  });
};

/**
 * Calculates the Haversine distance between two coordinates in km
 */
export const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

/**
 * Calculates the total path distance including waypoints
 */
export const calculatePathDistance = (start_lat: number, start_lon: number, end_lat: number, end_lon: number, waypoints: [number, number][]): number => {
  if (!waypoints || waypoints.length === 0) {
    return calculateDistance(start_lat, start_lon, end_lat, end_lon);
  }
  
  let totalDistance = calculateDistance(start_lat, start_lon, waypoints[0][0], waypoints[0][1]);
  for (let i = 0; i < waypoints.length - 1; i++) {
    totalDistance += calculateDistance(waypoints[i][0], waypoints[i][1], waypoints[i+1][0], waypoints[i+1][1]);
  }
  totalDistance += calculateDistance(waypoints[waypoints.length - 1][0], waypoints[waypoints.length - 1][1], end_lat, end_lon);
  
  return totalDistance;
};

/**
 * Returns a cardinal direction string between two points
 */
export const calculateDirection = (lat1: number, lon1: number, lat2: number, lon2: number): string => {
  const dLon = (lon2 - lon1);
  const y = Math.sin(dLon * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180);
  const x = Math.cos(lat1 * Math.PI / 180) * Math.sin(lat2 * Math.PI / 180) -
            Math.sin(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.cos(dLon * Math.PI / 180);
  let brng = Math.atan2(y, x) * 180 / Math.PI;
  brng = (brng + 360) % 360;

  const directions = ["North", "North-East", "East", "South-East", "South", "South-West", "West", "North-West"];
  const index = Math.round(((brng %= 360) < 0 ? brng + 360 : brng) / 45) % 8;
  return directions[index];
};
