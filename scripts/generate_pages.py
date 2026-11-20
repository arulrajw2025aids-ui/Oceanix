import os

roles = {
    'fisherman': [
        'FishermanOverview',
        'LiveMarineMap',
        'FishAvailability',
        'FishMigration',
        'FishingZones',
        'WeatherConditions',
        'TripPlanner',
        'MarketPrices'
    ],
    'exporter': [
        'ExporterOverview',
        'MarketIntelligence',
        'SupplyForecast',
        'PriceForecast',
        'SupplierNetwork',
        'DemandAnalytics',
        'LogisticsPorts',
        'ExportInsights'
    ],
    'researcher': [
        'ResearcherOverview',
        'SpeciesIntelligence',
        'Ocean3DMap',
        'MarineEnvironment',
        'MigrationAnalytics',
        'PollutionMonitoring',
        'BiodiversityAnalytics',
        'DataExplorer'
    ]
}

template = """import { Compass } from 'lucide-react';

const {name} = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-primary">{name}</h1>
      </div>
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <p className="text-muted">This is the {name} page.</p>
      </div>
    </div>
  );
};

export default {name};
"""

for role, pages in roles.items():
    # Ensure directories exist
    os.makedirs(f'frontend/src/pages/{role}', exist_ok=True)
    for page in pages:
        path = f'frontend/src/pages/{role}/{page}.tsx'
        if not os.path.exists(path):
            with open(path, 'w') as f:
                f.write(template.replace('{name}', page))
