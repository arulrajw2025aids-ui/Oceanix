export interface SpeciesData {
  id: string;
  name: string;
  populationHealth: number; // 0-100
  avgAdultWeight: number; // kg
  avgAdultLength: number; // m
  activeTags: number;
  historicalTrend: { year: string; size: number; weight: number }[];
  liveTelemetry: { tagId: string; depth: number; temp: number; lat: number; lng: number; lastUpdated: string }[];
}

export interface EnvironmentData {
  region: string;
  globalSalinity: number;
  oceanAcidification: number;
  surfaceTemperature: number;
  seaLevelRise: number;
  phDeclineTrend: { year: string; ph: number }[];
  alerts: { id: string; type: string; severity: string; time: string; impact: string; action: string }[];
  coralReefHealth: { name: string; health: number; status: 'Healthy' | 'Bleaching Warning' | 'Critical' }[];
}

export interface MigrationData {
  speciesId: string;
  avgPathDeviation: number; // km
  tempCorrelation: number; // percentage
  migrationTiming: number; // days offset
  routePoints: { type: 'Historical' | 'Current' | 'Predicted'; lat: number; lng: number; temp: number; year: number; deviation: number; location: string }[];
}

export interface PollutionData {
  region: string;
  microplastics: { value: number; unit: string; trend: 'up' | 'down'; status: string };
  chemicalRunoff: { value: number; unit: string; trend: 'up' | 'down'; status: string };
  acousticPollution: { value: number; unit: string; trend: 'up' | 'down'; status: string };
  hotspots: { id: string; location: string; type: 'Plastic' | 'Chemical' | 'Oil Spill' | 'Acoustic'; severity: 'Low' | 'Moderate' | 'High' | 'Critical'; lat: number; lng: number; date: string; impact: string; confidence: number }[];
  trendChart: { date: string; plastic: number; chemical: number; acoustic: number; oil: number }[];
  marineLifeImpact: { category: string; severity: string; species: string; region: string; description: string }[];
}

export const MOCK_SPECIES: Record<string, SpeciesData> = {
  'Bluefin Tuna': {
    id: 'bft',
    name: 'Bluefin Tuna',
    populationHealth: 74.2,
    avgAdultWeight: 240,
    avgAdultLength: 2.1,
    activeTags: 1452,
    historicalTrend: [
      { year: '1990', size: 2.5, weight: 280 },
      { year: '2000', size: 2.4, weight: 260 },
      { year: '2010', size: 2.2, weight: 250 },
      { year: '2020', size: 2.1, weight: 242 },
      { year: '2024', size: 2.1, weight: 240 },
    ],
    liveTelemetry: [
      { tagId: 'TAG-BFT-902', depth: 45, temp: 16.2, lat: 34.2, lng: 138.4, lastUpdated: '2 mins ago' },
      { tagId: 'TAG-BFT-903', depth: 120, temp: 14.1, lat: 35.1, lng: 139.2, lastUpdated: '5 mins ago' },
      { tagId: 'TAG-BFT-904', depth: 10, temp: 18.5, lat: 33.8, lng: 137.9, lastUpdated: '12 mins ago' },
    ]
  },
  'Yellowfin Tuna': {
    id: 'yft',
    name: 'Yellowfin Tuna',
    populationHealth: 82.5,
    avgAdultWeight: 180,
    avgAdultLength: 1.8,
    activeTags: 890,
    historicalTrend: [
      { year: '1990', size: 1.9, weight: 195 },
      { year: '2000', size: 1.9, weight: 190 },
      { year: '2010', size: 1.8, weight: 185 },
      { year: '2020', size: 1.8, weight: 182 },
      { year: '2024', size: 1.8, weight: 180 },
    ],
    liveTelemetry: [
      { tagId: 'TAG-YFT-112', depth: 25, temp: 22.1, lat: 14.5, lng: 85.2, lastUpdated: '1 min ago' },
      { tagId: 'TAG-YFT-113', depth: 60, temp: 19.5, lat: 15.2, lng: 86.1, lastUpdated: '8 mins ago' },
    ]
  },
  'Swordfish': {
    id: 'swf',
    name: 'Swordfish',
    populationHealth: 68.4,
    avgAdultWeight: 120,
    avgAdultLength: 2.5,
    activeTags: 432,
    historicalTrend: [
      { year: '1990', size: 3.0, weight: 150 },
      { year: '2000', size: 2.8, weight: 140 },
      { year: '2010', size: 2.6, weight: 130 },
      { year: '2020', size: 2.5, weight: 125 },
      { year: '2024', size: 2.5, weight: 120 },
    ],
    liveTelemetry: [
      { tagId: 'TAG-SWF-055', depth: 400, temp: 8.2, lat: 25.4, lng: -75.2, lastUpdated: '15 mins ago' },
    ]
  },
  'Mahi Mahi': {
    id: 'mah',
    name: 'Mahi Mahi',
    populationHealth: 88.1,
    avgAdultWeight: 15,
    avgAdultLength: 1.0,
    activeTags: 215,
    historicalTrend: [
      { year: '1990', size: 1.2, weight: 18 },
      { year: '2000', size: 1.1, weight: 17 },
      { year: '2010', size: 1.1, weight: 16 },
      { year: '2020', size: 1.0, weight: 15.5 },
      { year: '2024', size: 1.0, weight: 15 },
    ],
    liveTelemetry: [
      { tagId: 'TAG-MAH-441', depth: 5, temp: 26.5, lat: 20.1, lng: -155.4, lastUpdated: 'Just now' },
    ]
  },
  'Mackerel': {
    id: 'mac',
    name: 'Mackerel',
    populationHealth: 92.3,
    avgAdultWeight: 2,
    avgAdultLength: 0.4,
    activeTags: 5420,
    historicalTrend: [
      { year: '1990', size: 0.5, weight: 2.5 },
      { year: '2000', size: 0.45, weight: 2.3 },
      { year: '2010', size: 0.42, weight: 2.1 },
      { year: '2020', size: 0.4, weight: 2.0 },
      { year: '2024', size: 0.4, weight: 2.0 },
    ],
    liveTelemetry: [
      { tagId: 'SHOAL-MAC-99', depth: 15, temp: 18.5, lat: 55.2, lng: 3.1, lastUpdated: '1 hr ago' },
    ]
  }
};

export const MOCK_ENVIRONMENT: Record<string, EnvironmentData> = {
  'Tamil Nadu Coast': {
    region: 'Tamil Nadu Coast',
    globalSalinity: 34.5,
    oceanAcidification: 8.05,
    surfaceTemperature: 29.4,
    seaLevelRise: 3.4,
    phDeclineTrend: [
      { year: '1980', ph: 8.12 },
      { year: '1990', ph: 8.10 },
      { year: '2000', ph: 8.08 },
      { year: '2010', ph: 8.06 },
      { year: '2024', ph: 8.05 },
    ],
    alerts: [
      { id: 'a1', type: 'Temperature Spike', severity: 'High', time: '2 hours ago', impact: 'Potential coral bleaching risk increased by 40%.', action: 'Monitor reef stations closely.' },
      { id: 'a2', type: 'El Niño conditions strengthening', severity: 'Moderate', time: '1 day ago', impact: 'Expected shift in pelagic fish migration patterns.', action: 'Analyze historical El Niño data for correlation.' }
    ],
    coralReefHealth: [
      { name: 'Gulf of Mannar Reefs', health: 65, status: 'Bleaching Warning' },
      { name: 'Palk Bay Reefs', health: 42, status: 'Critical' },
    ]
  },
  'Global': {
    region: 'Global Overview',
    globalSalinity: 35.0,
    oceanAcidification: 8.04,
    surfaceTemperature: 18.2,
    seaLevelRise: 3.3,
    phDeclineTrend: [
      { year: '1980', ph: 8.11 },
      { year: '1990', ph: 8.09 },
      { year: '2000', ph: 8.07 },
      { year: '2010', ph: 8.05 },
      { year: '2024', ph: 8.04 },
    ],
    alerts: [
      { id: 'a3', type: 'El Niño conditions strengthening', severity: 'Moderate', time: '1 day ago', impact: 'Expected shift in global pelagic fish migration patterns.', action: 'Analyze historical El Niño data for correlation.' }
    ],
    coralReefHealth: [
      { name: 'Great Barrier Reef', health: 58, status: 'Bleaching Warning' },
      { name: 'Mesoamerican Reef', health: 72, status: 'Healthy' },
      { name: 'Red Sea Coral Reef', health: 85, status: 'Healthy' }
    ]
  }
};

export const MOCK_MIGRATION: Record<string, MigrationData> = {
  'Bluefin Tuna': {
    speciesId: 'bft',
    avgPathDeviation: 412,
    tempCorrelation: 89,
    migrationTiming: -14,
    routePoints: [
      { type: 'Historical', lat: 34.0, lng: 138.0, temp: 15.5, year: 2010, deviation: 0, location: 'Pacific Base Route' },
      { type: 'Current', lat: 36.5, lng: 138.5, temp: 17.2, year: 2024, deviation: 250, location: 'Northern Shift Route' },
      { type: 'Predicted', lat: 38.0, lng: 139.0, temp: 18.0, year: 2025, deviation: 412, location: 'Projected 2025 Route' },
    ]
  }
};

export const MOCK_POLLUTION: PollutionData = {
  region: 'Global',
  microplastics: { value: 14.2, unit: 'M Tons', trend: 'up', status: 'Critical' },
  chemicalRunoff: { value: 412, unit: 'Active Zones', trend: 'up', status: 'Warning' },
  acousticPollution: { value: 3.2, unit: '+ dB', trend: 'up', status: 'Moderate' },
  hotspots: [
    { id: 'p1', location: 'Great Pacific Garbage Patch', type: 'Plastic', severity: 'Critical', lat: 35.0, lng: -140.0, date: 'Live', impact: 'Severe ingestion hazard for avian and pelagic species.', confidence: 98 },
    { id: 'p2', location: 'Gulf of Mexico', type: 'Chemical', severity: 'High', lat: 25.0, lng: -90.0, date: 'Live', impact: 'Agricultural runoff causing massive hypoxic dead zone.', confidence: 95 },
    { id: 'p3', location: 'North Sea', type: 'Acoustic', severity: 'Moderate', lat: 56.0, lng: 3.0, date: 'Live', impact: 'Shipping noise disrupting cetacean communication.', confidence: 88 },
  ],
  trendChart: [
    { date: 'Jan', plastic: 10, chemical: 5, acoustic: 2, oil: 1 },
    { date: 'Feb', plastic: 11, chemical: 6, acoustic: 2.2, oil: 1.5 },
    { date: 'Mar', plastic: 12, chemical: 7, acoustic: 2.5, oil: 1.2 },
    { date: 'Apr', plastic: 13, chemical: 8, acoustic: 2.8, oil: 2 },
    { date: 'May', plastic: 14.2, chemical: 9, acoustic: 3.2, oil: 1.8 },
  ],
  marineLifeImpact: [
    { category: 'Microplastic Ingestion', severity: 'Critical', species: 'Sea Turtles, Seabirds', region: 'Pacific Ocean', description: 'High concentration of microplastics found in digestive tracts.' },
    { category: 'Acoustic Disruption', severity: 'High', species: 'Whales, Dolphins', region: 'North Atlantic', description: 'Increased shipping traffic causing communication breakdowns.' },
    { category: 'Chemical Exposure', severity: 'Moderate', species: 'Coral Reefs', region: 'Caribbean', description: 'Agricultural runoff linked to accelerated bleaching events.' }
  ]
};
