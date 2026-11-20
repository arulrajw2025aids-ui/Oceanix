import React, { useState } from 'react';
import Ocean3DMap from '../components/Ocean3DMap';
import { Activity, Fish, TrendingUp, BarChart2, Briefcase, Globe, CloudRain } from 'lucide-react';
import { WeatherWidget } from '../components/OceanDataWidgets/WeatherWidget';

const ExporterDashboard = () => {
  const [activeTab, setActiveTab] = useState('market');
  const [selectedSpecies, setSelectedSpecies] = useState('Tuna');
  const [depthFilter, setDepthFilter] = useState(1000);

  const [mapLayers, setMapLayers] = useState({
    showFish: true,
    showVessels: false,
    showMigration: false,
    showPressure: false,
    showDepth: true,
    showPollution: false
  });

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-background text-text overflow-hidden">
      
      {/* LEFT SIDEBAR: Controls */}
      <div className="w-80 border-r border-white/10 bg-surface/50 p-4 flex flex-col gap-6 overflow-y-auto">
        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Briefcase className="text-primary w-5 h-5"/> Exporter Console
          </h2>
          <p className="text-sm text-muted">Predict future fish market rates and understand fish supply.</p>
        </div>

        <div className="space-y-4">
          <div className="bg-black/20 p-4 rounded-xl border border-white/5">
            <h3 className="font-semibold mb-3 flex items-center gap-2 text-sm"><Fish className="w-4 h-4"/> Export Species</h3>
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
            <h3 className="font-semibold mb-3 text-sm">3D Supply Map Layers</h3>
            <div className="space-y-2 text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={mapLayers.showFish} onChange={(e) => setMapLayers({...mapLayers, showFish: e.target.checked})} className="accent-primary"/>
                Species Availability
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={mapLayers.showMigration} onChange={(e) => setMapLayers({...mapLayers, showMigration: e.target.checked})} className="accent-primary"/>
                Supply Movement (Migration)
              </label>
            </div>
          </div>
          
          <div className="bg-primary/10 p-4 rounded-xl border border-primary/30">
            <h3 className="font-semibold mb-2 text-sm text-primary flex items-center gap-2"><Globe className="w-4 h-4"/> Top Destination</h3>
            <div className="text-2xl font-bold text-white mb-1">Japan</div>
            <div className="text-xs text-primary/80">Highest demand for {selectedSpecies}</div>
          </div>
          
          {/* New Widgets */}
          <div className="space-y-4 pt-4 border-t border-white/10">
            <h3 className="font-semibold text-sm">Port Weather Conditions</h3>
            <WeatherWidget />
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
          <button onClick={() => setActiveTab('market')} className={`flex-1 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'market' ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-white'}`}>Market Rate</button>
          <button onClick={() => setActiveTab('supply')} className={`flex-1 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'supply' ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-white'}`}>Supply Forecast</button>
        </div>

        {activeTab === 'market' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
            <h3 className="font-bold flex items-center gap-2"><TrendingUp className="w-4 h-4"/> Price Prediction</h3>
            
            <div className="bg-black/20 p-4 rounded-xl border border-white/5">
              <div className="text-sm text-muted mb-1">Current Rate</div>
              <div className="text-2xl font-bold text-white mb-2">₹420/kg</div>
              <div className="flex gap-2">
                <span className="text-xs px-2 py-1 bg-success/20 text-success rounded">High Demand</span>
                <span className="text-xs px-2 py-1 bg-warning/20 text-warning rounded">Avg Supply</span>
              </div>
            </div>

            <div className="bg-black/20 p-4 rounded-xl border border-white/5 space-y-3">
              <h4 className="text-sm font-semibold">Future Market Rates</h4>
              <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                <span className="text-muted">7 Days</span>
                <span className="font-medium text-success">₹435/kg</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                <span className="text-muted">30 Days</span>
                <span className="font-medium text-success">₹468/kg</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted">90 Days</span>
                <span className="font-medium text-success">₹510/kg</span>
              </div>
            </div>
            
            {/* Fake Chart representation */}
            <div className="h-32 bg-black/20 rounded-xl border border-white/5 flex items-end p-2 gap-2 mt-4">
               <div className="flex-1 bg-white/10 rounded-t h-[40%]"></div>
               <div className="flex-1 bg-white/20 rounded-t h-[45%]"></div>
               <div className="flex-1 bg-white/30 rounded-t h-[55%]"></div>
               <div className="flex-1 bg-primary/50 rounded-t h-[70%]"></div>
               <div className="flex-1 bg-primary/70 rounded-t h-[85%]"></div>
               <div className="flex-1 bg-primary rounded-t h-[100%]"></div>
            </div>
          </div>
        )}

        {activeTab === 'supply' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
            <h3 className="font-bold flex items-center gap-2"><BarChart2 className="w-4 h-4"/> Supply Overview</h3>
            <div className="bg-black/20 p-4 rounded-xl border border-white/5">
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm text-muted">Current Supply</span>
                <span className="text-sm font-bold text-white">82 tonnes</span>
              </div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm text-muted">Predicted Supply (30D)</span>
                <span className="text-sm font-bold text-success">96 tonnes</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted">Fishing Activity</span>
                <span className="text-sm font-bold text-warning">Increasing</span>
              </div>
            </div>
            
            <div className="bg-black/20 p-4 rounded-xl border border-warning/30 text-warning/90 text-sm mt-4">
              <p>Oceanix prototype predictions use synthetic/simulated data and machine-learning models for demonstration and decision-support purposes.</p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default ExporterDashboard;
