const API_BASE_URL = 'http://localhost:8000'; // Assuming standard local setup

export const fetchSSTData = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/ocean/sst`);
    if (!response.ok) throw new Error('Failed to fetch SST');
    return await response.json();
  } catch (error) {
    console.error('Error fetching SST:', error);
    return null;
  }
};

export const fetchArgoData = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/ocean/argo`);
    if (!response.ok) throw new Error('Failed to fetch Argo');
    return await response.json();
  } catch (error) {
    console.error('Error fetching Argo data:', error);
    return null;
  }
};

export const fetchCopernicusData = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/ocean/copernicus`);
    if (!response.ok) throw new Error('Failed to fetch Copernicus');
    return await response.json();
  } catch (error) {
    console.error('Error fetching Copernicus data:', error);
    return null;
  }
};

export const fetchWeatherData = async (lat: number = 13.0827, lon: number = 80.2707) => {
  try {
    const response = await fetch(`${API_BASE_URL}/ocean/weather?lat=${lat}&lon=${lon}`);
    if (!response.ok) throw new Error('Failed to fetch Weather');
    return await response.json();
  } catch (error) {
    console.error('Error fetching Weather data:', error);
    return null;
  }
};

// --- New Real Marine APIs ---

export interface ViewportBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export const fetchMarinePorts = async (bounds: ViewportBounds) => {
  const { north, south, east, west } = bounds;
  const response = await fetch(`${API_BASE_URL}/api/marine/ports?north=${north}&south=${south}&east=${east}&west=${west}`);
  if (!response.ok) throw new Error('Failed to fetch ports');
  return await response.json();
};

export const fetchMarineProtectedAreas = async (bounds: ViewportBounds) => {
  const { north, south, east, west } = bounds;
  const response = await fetch(`${API_BASE_URL}/api/marine/protected-areas?north=${north}&south=${south}&east=${east}&west=${west}`);
  if (!response.ok) throw new Error('Failed to fetch protected areas');
  return await response.json();
};

export const fetchMarineSpecies = async (bounds: ViewportBounds) => {
  const { north, south, east, west } = bounds;
  const response = await fetch(`${API_BASE_URL}/api/marine/species?north=${north}&south=${south}&east=${east}&west=${west}`);
  if (!response.ok) throw new Error('Failed to fetch species');
  return await response.json();
};

export const fetchMarineAvailability = async (bounds: ViewportBounds) => {
  const { north, south, east, west } = bounds;
  const response = await fetch(`${API_BASE_URL}/api/marine/availability?north=${north}&south=${south}&east=${east}&west=${west}`);
  if (!response.ok) throw new Error('Failed to fetch availability');
  return await response.json();
};

export const fetchMarineTemperature = async (bounds: ViewportBounds) => {
  const { north, south, east, west } = bounds;
  const response = await fetch(`${API_BASE_URL}/api/marine/temperature?north=${north}&south=${south}&east=${east}&west=${west}`);
  if (!response.ok) throw new Error('Failed to fetch temperature');
  return await response.json();
};

export const fetchMarineWaves = async (bounds: ViewportBounds) => {
  const { north, south, east, west } = bounds;
  const response = await fetch(`${API_BASE_URL}/api/marine/waves?north=${north}&south=${south}&east=${east}&west=${west}`);
  if (!response.ok) throw new Error('Failed to fetch waves');
  return await response.json();
};
