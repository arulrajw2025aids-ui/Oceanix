export interface FishMigrationRecord {
  species_id: string;
  common_name: string;
  scientific_name: string;
  migration_season: string;

  start_lat: number;
  start_lon: number;

  end_lat: number;
  end_lon: number;

  waypoints: [number, number][];

  avg_depth_meters: number;
  preferred_sst_celsius: number;

  environmental_triggers: string[];

  historical_year: number | null;
  predicted_year: number | null;

  climate_anomaly_impact: string;
  confidence_score: number;
}
