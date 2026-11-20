import type { MarineDataPoint, MarineFilters } from '../types/marine';
import { cleanMarineData } from '../utils/cleanMarineData';

class MarineDataService {
  private data: MarineDataPoint[] = [];
  private isLoaded = false;

  async loadMarineData(): Promise<void> {
    if (this.isLoaded) return;
    try {
      const response = await fetch('/data/oceanix_fisherman_map_data.csv');
      if (!response.ok) throw new Error('Failed to load marine dataset');
      const csvText = await response.text();
      this.data = cleanMarineData(csvText);
      this.isLoaded = true;
    } catch (error) {
      console.error('MarineDataService Error:', error);
      throw error;
    }
  }

  getAllData(): MarineDataPoint[] {
    return this.data;
  }

  getFishingZones(): MarineDataPoint[] {
    return this.data.filter(d => d.layer === 'fishing_zone');
  }

  getPorts(): MarineDataPoint[] {
    return this.data.filter(d => d.layer === 'port');
  }

  getMarineLife(): MarineDataPoint[] {
    return this.data.filter(d => d.layer === 'marine_life');
  }

  getAvailabilityHeatmap(): MarineDataPoint[] {
    // Only return points that actually have availability to act as heatmap seeds
    return this.data.filter(d => d.layer === 'availability_heatmap' && d.availabilityPercent != null);
  }

  getEnvironmentData(): MarineDataPoint[] {
    return this.data.filter(d => d.layer === 'environment');
  }

  filterMarineData(filters: Partial<MarineFilters>, layers: Set<string>): MarineDataPoint[] {
    return this.data.filter(point => {
      // 1. Layer filter
      if (!layers.has(point.layer)) return false;

      // 2. Species filter
      if (filters.species && point.species && !point.species.toLowerCase().includes(filters.species.toLowerCase())) {
         return false;
      }

      // 3. Availability filter
      if (filters.minAvailability != null && point.availabilityPercent != null && point.availabilityPercent < filters.minAvailability) return false;
      if (filters.maxAvailability != null && point.availabilityPercent != null && point.availabilityPercent > filters.maxAvailability) return false;

      // 4. Fishing Pressure filter
      if (filters.fishingPressure && filters.fishingPressure.length > 0) {
        if (!point.fishingPressure || !filters.fishingPressure.includes(point.fishingPressure)) return false;
      }

      // 5. Depth filter
      if (filters.minDepth != null && point.depthM != null && point.depthM < filters.minDepth) return false;
      if (filters.maxDepth != null && point.depthM != null && point.depthM > filters.maxDepth) return false;

      // 6. Temperature filter
      if (filters.minTemperature != null && point.temperatureC != null && point.temperatureC < filters.minTemperature) return false;
      if (filters.maxTemperature != null && point.temperatureC != null && point.temperatureC > filters.maxTemperature) return false;

      // 7. Wave height filter
      if (filters.minWaveHeight != null && point.waveHeightM != null && point.waveHeightM < filters.minWaveHeight) return false;
      if (filters.maxWaveHeight != null && point.waveHeightM != null && point.waveHeightM > filters.maxWaveHeight) return false;

      return true;
    });
  }

  searchMarineData(query: string): MarineDataPoint[] {
    if (!query) return [];
    const lowerQuery = query.toLowerCase();
    return this.data.filter(point => 
      (point.name && point.name.toLowerCase().includes(lowerQuery)) ||
      (point.species && point.species.toLowerCase().includes(lowerQuery)) ||
      (point.id.toLowerCase().includes(lowerQuery))
    );
  }
}

export const marineDataService = new MarineDataService();
