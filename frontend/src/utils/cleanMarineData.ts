import type { MarineDataPoint, MarineLayerType } from '../types/marine';

function isPointInPolygon(point: [number, number], polygon: [number, number][]) {
  const [y, x] = point; // lat, lon
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][1], yi = polygon[i][0];
    const xj = polygon[j][1], yj = polygon[j][0];
    const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

export function isMarineCoordinate(lat: number, lon: number, layer: string = 'environment'): boolean {
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return false;
  
  if (layer === 'port') return true;

  const indiaPolygon: [number, number][] = [
    [23.0, 68.0], [19.0, 72.8], [15.4, 73.8], [12.8, 74.8], [8.0, 77.5], 
    [10.0, 79.5], [13.0, 80.2], [16.0, 81.0], [19.0, 85.0], [21.5, 87.0], 
    [22.0, 89.0], [28.0, 89.0], [33.0, 74.0], [25.0, 68.0]
  ];

  const sriLankaPolygon: [number, number][] = [
    [9.8, 79.8], [5.8, 79.8], [5.8, 81.9], [8.0, 81.9], [9.8, 80.5]
  ];

  if (isPointInPolygon([lat, lon], indiaPolygon)) return false;
  if (isPointInPolygon([lat, lon], sriLankaPolygon)) return false;

  return true;
}

function parseCSVLine(line: string): string[] {
  const result = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"' && (i === 0 || line[i - 1] !== '\\')) {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

export function cleanMarineData(csvText: string): MarineDataPoint[] {
  const lines = csvText.split(/\r?\n/);
  if (lines.length < 2) return [];

  const headers = parseCSVLine(lines[0].toLowerCase());
  const dataPoints: MarineDataPoint[] = [];

  let idCounter = 1;

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const values = parseCSVLine(line);
    const record: any = {};
    
    headers.forEach((header, index) => {
      record[header] = values[index];
    });

    // 1. Validate coordinates
    const lat = Number(record.latitude);
    const lon = Number(record.longitude);
    
    if (isNaN(lat) || isNaN(lon)) continue;

    // 2. Parse numerics
    const availability = record.availability_percent ? Number(record.availability_percent) : null;
    const temp = record.temperature_c ? Number(record.temperature_c) : null;
    const depth = record.depth_m ? Number(record.depth_m) : null;
    const wave = record.wave_height_m ? Number(record.wave_height_m) : null;

    // 3. Normalize enums
    const rawLayer = (record.layer || '').toLowerCase();
    let layer: MarineLayerType = 'environment';
    if (rawLayer === 'fishing_zone') layer = 'fishing_zone';
    else if (rawLayer === 'port') layer = 'port';
    else if (rawLayer === 'marine_life') layer = 'marine_life';
    else if (rawLayer === 'availability_heatmap') layer = 'availability_heatmap';

    // 4. Validate land mask using the layer type
    if (!isMarineCoordinate(lat, lon, layer)) continue;

    // Normalize pressure & suitability
    const normalizeLevel = (val: string): "Low" | "Medium" | "High" | null => {
      if (!val) return null;
      const lower = val.toLowerCase();
      if (lower === 'low') return 'Low';
      if (lower === 'medium') return 'Medium';
      if (lower === 'high') return 'High';
      return null;
    };

    const pressure = normalizeLevel(record.fishing_pressure);
    const suitability = normalizeLevel(record.suitability);

    // 4. Generate ID
    const prefix = layer === 'port' ? 'PORT' : layer === 'fishing_zone' ? 'ZONE' : 'MARINE';
    const id = `${prefix}-${String(idCounter++).padStart(4, '0')}`;

    // 5. Construct normalized object
    const dataPoint: MarineDataPoint = {
      id,
      layer,
      name: record.name || 'Unknown',
      species: record.species || null,
      latitude: lat,
      longitude: lon,
      availabilityPercent: isNaN(availability as number) ? null : availability,
      temperatureC: isNaN(temp as number) ? null : temp,
      depthM: isNaN(depth as number) ? null : depth,
      waveHeightM: isNaN(wave as number) ? null : wave,
      fishingPressure: pressure,
      suitability,
      status: record.status || null,
    };

    dataPoints.push(dataPoint);
  }

  return dataPoints;
}
