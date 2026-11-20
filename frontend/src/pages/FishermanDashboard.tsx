import React, { useState } from 'react';
import Ocean3DMap from '../components/Ocean3DMap';
import { Activity, Fish, Compass, Navigation, Layers, Anchor, Clock, CloudRain, ThermometerSun } from 'lucide-react';
import { WeatherWidget } from '../components/OceanDataWidgets/WeatherWidget';
import { SSTWidget } from '../components/OceanDataWidgets/SSTWidget';
const FishermanDashboard = () => {
  const [activeTab, setActiveTab] = useState('availability');
  const [selectedSpecies, setSelectedSpecies] = useState('Tuna');
  const [predictionDays, setPredictionDays] = useState(7);
  const [depthFilter, setDepthFilter] = useState(1000);

  const [mapLayers, setMapLayers] = useState({
    showFish: true,
    showVessels: true,
    showMigration: true,
    showPressure: false,
    showDepth: true
  });

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-background text-text overflow-hidden">
      
      {/* LEFT SIDEBAR: Controls */}
      <div className="w-80 border-r border-white/10 bg-surface/50 p-4 flex flex-col gap-6 overflow-y-auto">
        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Anchor className="text-primary w-5 h-5"/> Fisherman Console
          </h2>
          <p className="text-sm text-muted">Predict where fish will be available in the future and how they may migrate.</p>
        </div>

        <div className="space-y-4">
          <div className="bg-black/20 p-4 rounded-xl border border-white/5">
            <h3 className="font-semibold mb-3 flex items-center gap-2 text-sm"><Fish className="w-4 h-4"/> Target Species</h3>
            <select 
              className="w-full bg-surface border border-white/10 rounded-lg p-2 outline-none focus:border-primary text-sm"
              value={selectedSpecies}
              onChange={(e) => setSelectedSpecies(e.target.value)}
            >
              <option value="Tuna">Tuna</option>
              <option value="Sardine">Sardine</option>
              <option value="Mackerel">Mackerel</option>
              <option value="Anchovy">Anchovy</option>
              <option value="Shrimp">Shrimp</option>
            </select>
          </div>

          <div className="bg-black/20 p-4 rounded-xl border border-white/5">
            <h3 className="font-semibold mb-3 flex items-center gap-2 text-sm"><Layers className="w-4 h-4"/> Depth Filter: {depthFilter}m</h3>
            <input 
              type="range" 
              min="0" max="4000" step="50"
              value={depthFilter}
              onChange={(e) => setDepthFilter(parseInt(e.target.value))}
              className="w-full accent-primary"
            />
            <div className="flex justify-between text-xs text-muted mt-1">
              <span>0m</span>
              <span>4000m+</span>
            </div>
          </div>

          <div className="bg-black/20 p-4 rounded-xl border border-white/5">
            <h3 className="font-semibold mb-3 text-sm">Map Layers</h3>
            <div className="space-y-2 text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={mapLayers.showFish} onChange={(e) => setMapLayers({...mapLayers, showFish: e.target.checked})} className="accent-primary"/>
                Fish Availability
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={mapLayers.showMigration} onChange={(e) => setMapLayers({...mapLayers, showMigration: e.target.checked})} className="accent-primary"/>
                Fish Migration
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={mapLayers.showVessels} onChange={(e) => setMapLayers({...mapLayers, showVessels: e.target.checked})} className="accent-primary"/>
                Live Vessels
              </label>
            </div>
          </div>
          
          {/* New Widgets */}
          <div className="space-y-4 pt-4 border-t border-white/10">
            <h3 className="font-semibold text-sm">Ocean Data Sources</h3>
            <WeatherWidget />
            <SSTWidget />
          </div>
        </div>
      </div>

      {/* CENTER: 3D MAP */}
      <div className="flex-1 p-4 relative">
        <Ocean3DMap 
          layers={mapLayers} 
          filters={{ species: selectedSpecies, maxDepth: depthFilter }} 
        />
        <div className="absolute top-8 left-8 bg-black/60 backdrop-blur border border-warning/30 p-2 rounded text-xs text-warning flex items-center gap-2">
          <Activity className="w-3 h-3"/> SYNTHETIC DATA - PROTOTYPE
        </div>
      </div>

      {/* RIGHT SIDEBAR: Intelligence */}
      <div className="w-96 border-l border-white/10 bg-surface/50 p-4 flex flex-col gap-4 overflow-y-auto">
        <div className="flex border-b border-white/10 mb-2">
          <button onClick={() => setActiveTab('availability')} className={`flex-1 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'availability' ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-white'}`}>Availability</button>
          <button onClick={() => setActiveTab('migration')} className={`flex-1 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'migration' ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-white'}`}>Migration</button>
        </div>

        {activeTab === 'availability' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
            <h3 className="font-bold flex items-center gap-2"><Clock className="w-4 h-4"/> Future Prediction</h3>
            <div className="flex gap-2">
              {[7, 14, 30, 90].map(d => (
                <button 
                  key={d} 
                  onClick={() => setPredictionDays(d)}
                  className={`flex-1 py-1 rounded text-xs border ${predictionDays === d ? 'bg-primary border-primary text-white' : 'border-white/20 text-muted hover:border-white/50'}`}
                >
                  {d}D
                </button>
              ))}
            </div>
            
            <div className="bg-black/20 p-4 rounded-xl border border-white/5">
              <div className="text-sm text-muted mb-1">{selectedSpecies}</div>
              <div className="text-2xl font-bold text-success mb-2">82/100</div>
              <div className="text-xs text-muted">Predicted Availability in {predictionDays} days based on current fishing pressure and environment.</div>
            </div>

            <div className="bg-black/20 p-4 rounded-xl border border-white/5 space-y-3">
              <h4 className="text-sm font-semibold">Forecast Timeline</h4>
              <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                <span className="text-muted">Current</span>
                <span className="font-medium text-white">68/100</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                <span className="text-muted">7 Days</span>
                <span className="font-medium text-success">74/100</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                <span className="text-muted">14 Days</span>
                <span className="font-medium text-success">82/100</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted">30 Days</span>
                <span className="font-medium text-warning">76/100</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'migration' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
            <h3 className="font-bold flex items-center gap-2"><Navigation className="w-4 h-4"/> Migration Path</h3>
            <div className="bg-black/20 p-4 rounded-xl border border-white/5">
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm text-muted">Direction</span>
                <span className="text-sm font-bold text-white">Northeast</span>
              </div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm text-muted">Est. Distance</span>
                <span className="text-sm font-bold text-white">125 km</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted">Confidence</span>
                <span className="text-sm font-bold text-success">87%</span>
              </div>
            </div>
            
            <div className="bg-black/20 p-4 rounded-xl border border-warning/30 text-warning/90 text-sm">
              <p>Oceanix prototype predictions use synthetic/simulated data and machine-learning models for demonstration and decision-support purposes.</p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default FishermanDashboard;
