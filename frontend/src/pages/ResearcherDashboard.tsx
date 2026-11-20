import { useState } from 'react';
import OceanGlobe3D from '../components/OceanGlobe3D';
import { Activity, Beaker, Fish, Droplets, AlertTriangle, Wind, Sparkles } from 'lucide-react';
import { ArgoProfileWidget } from '../components/OceanDataWidgets/ArgoProfileWidget';
import { CopernicusWidget } from '../components/OceanDataWidgets/CopernicusWidget';
import { SpeciesIntelligenceService, DEFAULT_SPECIES_DATA, type SpeciesIntelligence } from '../services/speciesIntelligenceService';

const ResearcherDashboard = () => {
  const [activeTab, setActiveTab] = useState('species');
  const [selectedSpecies, setSelectedSpecies] = useState('All');
  const [selectedSpeciesData, setSelectedSpeciesData] = useState<SpeciesIntelligence>(DEFAULT_SPECIES_DATA);

  const [mapLayers, setMapLayers] = useState({
    showFish: true,
    showVessels: false,
    showMigration: true,
    showPressure: false,
    showDepth: true,
    showPollution: true
  });

  const handleStudySpeciesChange = (speciesName: string) => {
    setSelectedSpecies(speciesName);
    if (speciesName !== 'All') {
      const resolved = SpeciesIntelligenceService.resolveSpeciesIntelligence(speciesName);
      setSelectedSpeciesData(resolved);
    } else {
      setSelectedSpeciesData(DEFAULT_SPECIES_DATA);
    }
  };

  const handleMapSpeciesSelect = (species: SpeciesIntelligence) => {
    setSelectedSpecies(species.name);
    setSelectedSpeciesData(species);
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-background text-text overflow-hidden">
      
      {/* LEFT SIDEBAR: Controls */}
      <div className="w-80 border-r border-white/10 bg-surface/50 p-4 flex flex-col gap-6 overflow-y-auto">
        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Beaker className="text-primary w-5 h-5"/> Researcher Console
          </h2>
          <p className="text-sm text-muted">Study species distribution, environment, and pollution.</p>
        </div>

        <div className="space-y-4">
          <div className="bg-black/20 p-4 rounded-xl border border-white/5">
            <h3 className="font-semibold mb-3 flex items-center gap-2 text-sm"><Fish className="w-4 h-4"/> Study Species</h3>
            <select 
              className="w-full bg-surface border border-white/10 rounded-lg p-2 outline-none focus:border-primary text-sm text-white"
              value={selectedSpecies}
              onChange={(e) => handleStudySpeciesChange(e.target.value)}
            >
              <option value="All">All Species</option>
              {Array.from(new Set([
                selectedSpecies !== 'All' ? selectedSpecies : null,
                "Yellowfin Tuna",
                "Bigeye Tuna",
                "Skipjack Tuna",
                "Albacore Tuna",
                "Bluefin Tuna",
                "Indian Oil Sardine",
                "Indian Mackerel",
                "Anchovy",
                "Swordfish",
                "Mahi Mahi",
                "American Plaice",
                "Atlantic Salmon",
                "Atlantic Cod"
              ].filter(Boolean))).map(sp => (
                <option key={sp as string} value={sp as string}>{sp as string}</option>
              ))}
            </select>
          </div>

          <div className="bg-black/20 p-4 rounded-xl border border-white/5">
            <h3 className="font-semibold mb-3 text-sm">Observation Layers</h3>
            <div className="space-y-2 text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={mapLayers.showFish} onChange={(e) => setMapLayers({...mapLayers, showFish: e.target.checked})} className="accent-primary"/>
                Species Distribution
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={mapLayers.showMigration} onChange={(e) => setMapLayers({...mapLayers, showMigration: e.target.checked})} className="accent-primary"/>
                Migration Paths
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={mapLayers.showPollution} onChange={(e) => setMapLayers({...mapLayers, showPollution: e.target.checked})} className="accent-primary"/>
                Pollution Monitor
              </label>
            </div>
          </div>
          
          <div className="bg-black/20 p-4 rounded-xl border border-white/5">
            <h3 className="font-semibold mb-2 text-sm flex items-center gap-2"><Droplets className="w-4 h-4"/> Water Quality Index</h3>
            <div className="w-full bg-white/10 rounded-full h-2.5 mb-1">
              <div className="bg-warning h-2.5 rounded-full w-[65%]"></div>
            </div>
            <div className="text-xs text-muted flex justify-between">
              <span>Poor</span>
              <span>Moderate</span>
              <span>Excellent</span>
            </div>
          </div>
        </div>
      </div>

      {/* CENTER: 3D MAP */}
      <div className="flex-1 p-4 relative">
        <OceanGlobe3D 
          className="rounded-xl border border-white/10 shadow-2xl" 
          selectedSpeciesName={selectedSpecies !== 'All' ? selectedSpecies : undefined}
          onSpeciesSelect={handleMapSpeciesSelect}
        />
        <div className="absolute top-8 left-8 bg-black/60 backdrop-blur border border-warning/30 p-2 rounded text-xs text-warning flex items-center gap-2 z-10 pointer-events-none">
          <Activity className="w-3 h-3"/> SYNTHETIC DATA - PROTOTYPE
        </div>
      </div>

      {/* RIGHT SIDEBAR: Intelligence */}
      <div className="w-96 border-l border-white/10 bg-surface/50 p-4 flex flex-col gap-4 overflow-y-auto">
        <div className="flex border-b border-white/10 mb-2">
          <button onClick={() => setActiveTab('species')} className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${activeTab === 'species' ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-white'}`}>Species</button>
          <button onClick={() => setActiveTab('environment')} className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${activeTab === 'environment' ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-white'}`}>Environment</button>
          <button onClick={() => setActiveTab('pollution')} className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${activeTab === 'pollution' ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-white'}`}>Pollution</button>
        </div>

        {/* Species Intelligence Panel */}
        {activeTab === 'species' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2 text-base text-white">
                <Fish className="w-4 h-4 text-cyan-400"/> Species Intelligence
              </h3>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                Live Selected
              </span>
            </div>

            <div className="bg-black/30 p-4 rounded-xl border border-cyan-500/20 relative overflow-hidden">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="text-xl font-black text-white">{selectedSpeciesData.name}</h4>
                  <p className="text-xs italic text-cyan-300/80 font-mono mt-0.5">{selectedSpeciesData.scientificName || "Not available"}</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-black text-cyan-400">{selectedSpeciesData.confidence}%</div>
                  <div className="text-[9px] uppercase tracking-wider text-slate-400">Confidence</div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                <div className="bg-surface/60 p-2.5 rounded-lg border border-white/5">
                  <div className="text-[10px] text-muted">Observed Depth</div>
                  <div className="font-bold text-white mt-0.5">{selectedSpeciesData.observedDepth || "Not available"}</div>
                </div>
                <div className="bg-surface/60 p-2.5 rounded-lg border border-white/5">
                  <div className="text-[10px] text-muted">Temperature</div>
                  <div className="font-bold text-white mt-0.5">{selectedSpeciesData.temperature || "Not available"}</div>
                </div>
                <div className="bg-surface/60 p-2.5 rounded-lg border border-white/5">
                  <div className="text-[10px] text-muted">Preferred Depth</div>
                  <div className="font-bold text-cyan-300 mt-0.5">{selectedSpeciesData.preferredDepth || "Not available"}</div>
                </div>
                <div className="bg-surface/60 p-2.5 rounded-lg border border-white/5">
                  <div className="text-[10px] text-muted">Temp Range</div>
                  <div className="font-bold text-cyan-300 mt-0.5">{selectedSpeciesData.temperatureRange || "Not available"}</div>
                </div>
                <div className="col-span-2 bg-surface/60 p-2.5 rounded-lg border border-white/5">
                  <div className="text-[10px] text-muted">Habitat</div>
                  <div className="font-semibold text-slate-200 mt-0.5">{selectedSpeciesData.habitat || "Not available"}</div>
                </div>
                <div className="col-span-2 bg-surface/60 p-2.5 rounded-lg border border-white/5 flex justify-between items-center">
                  <span className="text-[10px] text-muted">Population Status</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    selectedSpeciesData.populationStatus?.toLowerCase().includes('endangered') || selectedSpeciesData.populationStatus?.toLowerCase().includes('threatened')
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  }`}>
                    {selectedSpeciesData.populationStatus || "Not available"}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-black/20 p-3 rounded-xl border border-white/5 text-xs text-muted flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>Click any species pin or migration arc on the 3D Ocean Map to update this intelligence panel immediately.</span>
            </div>
          </div>
        )}

        {activeTab === 'environment' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
            <h3 className="font-bold flex items-center gap-2"><Wind className="w-4 h-4"/> Marine Conditions</h3>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-black/20 p-3 rounded-xl border border-white/5">
                <div className="text-xs text-muted mb-1">Temperature</div>
                <div className="text-lg font-bold text-white">28.4°C</div>
              </div>
              <div className="bg-black/20 p-3 rounded-xl border border-white/5">
                <div className="text-xs text-muted mb-1">Salinity</div>
                <div className="text-lg font-bold text-white">35.2 PSU</div>
              </div>
              <div className="bg-black/20 p-3 rounded-xl border border-white/5">
                <div className="text-xs text-muted mb-1">Chlorophyll</div>
                <div className="text-lg font-bold text-white">1.8 mg/m³</div>
              </div>
              <div className="bg-black/20 p-3 rounded-xl border border-white/5">
                <div className="text-xs text-muted mb-1">pH Level</div>
                <div className="text-lg font-bold text-white">8.1</div>
              </div>
            </div>

            <div className="space-y-4 mt-6">
              <h4 className="font-semibold text-sm">Live Ocean Data</h4>
              <ArgoProfileWidget />
              <CopernicusWidget />
            </div>

            <div className="bg-black/20 p-4 rounded-xl border border-white/5 mt-4 text-sm">
              <h4 className="font-semibold mb-2">Analytics</h4>
              <p className="text-muted">Observed relationship in prototype dataset: Higher sea temperatures correlate with reduced sardine availability in shallow zones.</p>
            </div>
          </div>
        )}

        {activeTab === 'pollution' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
            <h3 className="font-bold flex items-center gap-2"><AlertTriangle className="w-4 h-4"/> Pollution Monitoring</h3>
            
            <div className="bg-danger/10 p-4 rounded-xl border border-danger/30">
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm text-danger font-bold">Plastic Pollution</span>
                <span className="text-xs bg-danger text-white px-2 py-0.5 rounded">HIGH RISK</span>
              </div>
              <div className="text-xs text-danger/80 mb-2">Area: 42 km²</div>
              <div className="text-xs text-muted">Nearby Species: Sardine, Mackerel</div>
              <button className="mt-3 w-full py-2 bg-danger/20 text-danger text-xs font-bold rounded hover:bg-danger/30 transition-colors">
                Investigate Hotspot
              </button>
            </div>

            <div className="bg-warning/10 p-4 rounded-xl border border-warning/30">
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm text-warning font-bold">Chemical Discharge</span>
                <span className="text-xs bg-warning text-black px-2 py-0.5 rounded">MODERATE</span>
              </div>
              <div className="text-xs text-warning/80 mb-2">Area: 18 km²</div>
              <div className="text-xs text-muted">Nearby Species: Shrimp</div>
            </div>
            
            <div className="bg-black/20 p-4 rounded-xl border border-warning/30 text-warning/90 text-sm mt-4">
              <p>Pollution and environmental indicators are simulated in prototype mode unless connected to verified external datasets.</p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default ResearcherDashboard;
