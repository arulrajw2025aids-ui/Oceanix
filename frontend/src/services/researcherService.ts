import { 
  MOCK_SPECIES, 
  MOCK_ENVIRONMENT, 
  MOCK_MIGRATION, 
  MOCK_POLLUTION,
  type SpeciesData,
  type EnvironmentData,
  type MigrationData,
  type PollutionData
} from '../data/researcherData';

// Helper to simulate API network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export class ResearcherService {
  
  /**
   * Fetch species intelligence data
   */
  static async getSpeciesData(speciesName: string): Promise<SpeciesData> {
    await delay(600); // Simulate network latency
    // In production: return await axios.get(`/api/researcher/species/${encodeURIComponent(speciesName)}`).then(res => res.data);
    
    const data = MOCK_SPECIES[speciesName];
    if (!data) {
      throw new Error(`Species data for ${speciesName} not found.`);
    }
    return data;
  }

  /**
   * Fetch environmental metrics by region
   */
  static async getEnvironmentData(regionName: string): Promise<EnvironmentData> {
    await delay(700);
    const data = MOCK_ENVIRONMENT[regionName];
    if (!data) {
      // Fallback to global if specific region lacks data
      return MOCK_ENVIRONMENT['Global'];
    }
    return data;
  }

  /**
   * Fetch migration route analytics
   */
  static async getMigrationData(speciesName: string): Promise<MigrationData> {
    await delay(800);
    const data = MOCK_MIGRATION[speciesName];
    if (!data) {
      // Return a generic fallback or throw
      throw new Error(`Migration data for ${speciesName} not found.`);
    }
    return data;
  }

  /**
   * Fetch pollution and anomaly data
   */
  static async getPollutionData(_region: string = 'Global', typeFilter: string = 'All'): Promise<PollutionData> {
    await delay(900);
    
    // Create a copy to apply filters safely
    const data = JSON.parse(JSON.stringify(MOCK_POLLUTION)) as PollutionData;
    
    if (typeFilter !== 'All') {
      data.hotspots = data.hotspots.filter(h => h.type === typeFilter);
    }
    
    return data;
  }
}
