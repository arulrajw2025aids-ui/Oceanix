import { useState, useEffect } from 'react';
import { 
  Fish, 
  TrendingUp, 
  Calendar, 
  MapPin, 
  BrainCircuit,
  Clock,
  Navigation,
  RefreshCw,
  Anchor
} from 'lucide-react';
import { marineDataService } from '../../services/marineDataService';
import type { MarineDataPoint } from '../../types/marine';

// Helper for distance (Haversine) in km
function getDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)));
}

interface LiveZoneData extends MarineDataPoint {
  liveAvailability: number;
  vesselsNearby: number;
  drift: number;
  trend: 'up' | 'down' | 'stable';
}

const FishAvailability = () => {
  // Species Database State

  const [speciesData, setSpeciesData] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterHabitat, setFilterHabitat] = useState('All');

  // Live Zone Forecast State
  const [zones, setZones] = useState<LiveZoneData[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [isSimulating, setIsSimulating] = useState(false);

  useEffect(() => {
    fetch('/data/species.json')
      .then(res => res.json())
      .then(data => setSpeciesData(data))
      .catch(err => console.error("Error loading species data", err));
  }, []);

  // Initialize Marine Data for Zones
  useEffect(() => {
    const loadData = async () => {
      await marineDataService.loadMarineData();
      const allData = marineDataService.getAllData();
      const baseZones = allData.filter(d => d.layer === 'fishing_zone' && d.availabilityPercent != null).map(z => ({
        ...z,
        liveAvailability: z.availabilityPercent || 0,
        vesselsNearby: 0,
        drift: 0,
        trend: 'stable' as const
      }));
      setZones(baseZones);
      
      // Initial tick
      performSimulationTick(baseZones);
    };
    loadData();
  }, []);

  const performSimulationTick = async (currentZones: LiveZoneData[]) => {
    setIsSimulating(true);
    try {
      // 1. Fetch live vessels
      const res = await fetch(`http://localhost:8000/api/demo/vessels?north=90&south=-90&east=180&west=-180`);
      let vessels = [];
      if (res.ok) {
        const data = await res.json();
        vessels = data.vessels || [];
      }

      // 2. Adjust availability
      const nextZones = currentZones.map(zone => {
        // Count vessels within 50km
        const nearby = vessels.filter((v: any) => {
          if (v.latitude == null || v.longitude == null) return false;
          return getDistance(zone.latitude, zone.longitude, v.latitude, v.longitude) <= 50;
        });

        const vCount = nearby.length;
        
        // Vessel penalty: -0.5% per vessel
        const vesselPenalty = vCount * 0.5;
        
        // Environmental drift: random walk between -1.0 and +1.0
        const drift = (Math.random() * 2) - 1.0;
        
        const base = zone.availabilityPercent || 0;
        let newLive = base - vesselPenalty + drift;
        
        // Clamp between 0 and 100
        newLive = Math.max(0, Math.min(100, newLive));
        
        let trend: 'up' | 'down' | 'stable' = 'stable';
        if (newLive > zone.liveAvailability + 0.1) trend = 'up';
        else if (newLive < zone.liveAvailability - 0.1) trend = 'down';

        return {
          ...zone,
          liveAvailability: Number(newLive.toFixed(1)),
          vesselsNearby: vCount,
          drift: Number(drift.toFixed(1)),
          trend
        };
      });

      // Sort by live availability descending
      nextZones.sort((a, b) => b.liveAvailability - a.liveAvailability);

      setZones(nextZones);
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Simulation tick failed", err);
    } finally {
      setIsSimulating(false);
    }
  };

  // Run every minute (60000ms)
  useEffect(() => {
    if (zones.length === 0) return;
    const interval = setInterval(() => {
      performSimulationTick(zones);
    }, 60000);
    return () => clearInterval(interval);
  }, [zones]);

  const habitats = ['All', ...Array.from(new Set(speciesData.map(s => s.habitat)))];

  const filteredSpecies = speciesData.filter(s => {
    const matchesSearch = s.common_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          s.scientific_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesHabitat = filterHabitat === 'All' || s.habitat === filterHabitat;
    return matchesSearch && matchesHabitat;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">Fish Availability Intelligence</h1>
          <p className="text-muted text-sm mt-1">AI-powered availability predictions by species</p>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-blue-50 p-2 rounded-lg"><Fish className="w-5 h-5 text-blue-600" /></div>
            <h3 className="text-sm font-bold text-muted uppercase">Current Availability</h3>
          </div>
          <p className="text-3xl font-bold text-text">82%</p>
          <p className="text-sm text-emerald-600 font-medium mt-1">High volume detected</p>
        </div>
        
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-indigo-50 p-2 rounded-lg"><Calendar className="w-5 h-5 text-indigo-600" /></div>
            <h3 className="text-sm font-bold text-muted uppercase">7-Day Prediction</h3>
          </div>
          <p className="text-3xl font-bold text-text">88%</p>
          <p className="text-sm text-emerald-600 font-medium mt-1 flex items-center gap-1"><TrendingUp className="w-3 h-3"/> Trending up</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-emerald-50 p-2 rounded-lg"><MapPin className="w-5 h-5 text-emerald-600" /></div>
            <h3 className="text-sm font-bold text-muted uppercase">Best Zone</h3>
          </div>
          <p className="text-3xl font-bold text-text">{zones.length > 0 ? zones[0].name : 'Loading...'}</p>
          <p className="text-sm text-slate-500 mt-1">AI Live Ranked</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-purple-50 p-2 rounded-lg"><BrainCircuit className="w-5 h-5 text-purple-600" /></div>
            <h3 className="text-sm font-bold text-muted uppercase">AI Confidence</h3>
          </div>
          <p className="text-3xl font-bold text-text">94%</p>
          <p className="text-sm text-slate-500 mt-1">Based on multi-layer data</p>
        </div>
      </div>


      {/* AI Live Recommended Zones Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white z-10">
          <div>
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-indigo-500" />
              Live AI Zone Updates
            </h2>
            <p className="text-xs text-muted mt-1">Adjusted every minute based on vessel traffic & environment</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-slate-500 hidden sm:inline-block">
              Last: {lastUpdated.toLocaleTimeString()}
            </span>
            <button 
              onClick={() => performSimulationTick(zones)}
              disabled={isSimulating}
              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${isSimulating ? 'animate-spin' : ''}`} /> Simulate 1 Min
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-slate-500 text-xs uppercase tracking-wider">
                <th className="p-4 border-b border-slate-100 font-bold">Zone</th>
                <th className="p-4 border-b border-slate-100 font-bold">Base Availability</th>
                <th className="p-4 border-b border-slate-100 font-bold text-center">Active Vessels</th>
                <th className="p-4 border-b border-slate-100 font-bold">Live Forecast</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {zones.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500 font-medium">Loading live zones from marine data...</td>
                </tr>
              )}
              {zones.map((zone, idx) => (
                <tr key={zone.id} className="hover:bg-slate-50 transition-colors border-b border-slate-100">
                  <td className="p-4">
                    <div className="font-bold text-primary flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-emerald-500" />
                      {zone.name}
                    </div>
                  </td>
                  <td className="p-4 text-slate-500 font-medium">
                    {zone.availabilityPercent}%
                  </td>
                  <td className="p-4 text-center">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      zone.vesselsNearby > 5 ? 'bg-rose-100 text-rose-700' : 
                      zone.vesselsNearby > 0 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      <Anchor className="w-3 h-3" /> {zone.vesselsNearby}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span className={`font-bold text-lg ${
                        zone.liveAvailability >= 70 ? 'text-emerald-600' : 
                        zone.liveAvailability >= 40 ? 'text-amber-600' : 'text-rose-600'
                      }`}>
                        {zone.liveAvailability}%
                      </span>
                      {zone.trend === 'up' && <TrendingUp className="w-4 h-4 text-emerald-500" />}
                      {zone.trend === 'down' && <TrendingUp className="w-4 h-4 text-rose-500 transform rotate-180" />}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5 font-medium">
                      Vessel penalty: {(zone.vesselsNearby * -0.5).toFixed(1)}%
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Species Database Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
          <h2 className="text-lg font-bold text-primary flex items-center gap-2">
            <Fish className="w-5 h-5 text-accent" />
            Species Database ({filteredSpecies.length})
          </h2>
          <div className="flex gap-2 w-full md:w-auto">
            <input 
              type="text" 
              placeholder="Search species..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm flex-1 md:w-64 focus:outline-none focus:border-accent"
            />
            <select 
              value={filterHabitat}
              onChange={e => setFilterHabitat(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:border-accent"
            >
              {habitats.map(h => <option key={h} value={h}>{h}</option>)}
            </select>
          </div>
        </div>
        <div className="overflow-x-auto max-h-[500px]">
          <table className="w-full text-left border-collapse relative">
            <thead className="sticky top-0 bg-slate-50 shadow-sm z-10">
              <tr className="text-slate-500 text-sm border-b border-slate-200">
                <th className="p-4 font-medium">Common Name</th>
                <th className="p-4 font-medium">Scientific Name</th>
                <th className="p-4 font-medium">Local Names</th>
                <th className="p-4 font-medium">Habitat</th>
                <th className="p-4 font-medium">Optimal SST</th>
                <th className="p-4 font-medium">Depth Range</th>
              </tr>
            </thead>
            <tbody>
              {filteredSpecies.map((sp) => (
                <tr key={sp.species_id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors text-sm">
                  <td className="p-4 font-bold text-slate-800">{sp.common_name}</td>
                  <td className="p-4 italic text-slate-600">{sp.scientific_name}</td>
                  <td className="p-4 text-slate-500">
                    <div className="text-xs"><span className="font-semibold text-slate-700">TN:</span> {sp.local_names.tamil}</div>
                    <div className="text-xs mt-1"><span className="font-semibold text-slate-700">KL:</span> {sp.local_names.malayalam}</div>
                  </td>
                  <td className="p-4 text-slate-600">
                    <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded-md text-xs">{sp.habitat}</span>
                  </td>
                  <td className="p-4 text-slate-600">{sp.optimal_sst_celsius.min}°C - {sp.optimal_sst_celsius.max}°C</td>
                  <td className="p-4 text-slate-600">{sp.depth_range_meters[0]}m - {sp.depth_range_meters[1]}m</td>
                </tr>
              ))}
              {filteredSpecies.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">No species match your search criteria.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default FishAvailability;
