import { useState, useEffect, useMemo } from 'react';
import { 
  MapPin, 
  Droplets, 
  Fuel, 
  Navigation, 
  ShieldAlert, 
  Fish, 
  BrainCircuit,
  Star,
  Anchor
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, CircleMarker, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useNavigate } from 'react-router-dom';
import { renderToString } from 'react-dom/server';

import { marineDataService } from '../../services/marineDataService';
import type { MarineDataPoint } from '../../types/marine';

// --- Icons ---
const createIcon = (IconComponent: any, colorClass: string, bgColorClass: string = 'bg-white', borderColor: string = 'border-slate-200') => {
  const iconHtml = renderToString(
    <div className={`p-1 rounded-full shadow-md border ${borderColor} ${bgColorClass} flex items-center justify-center`} style={{ width: '28px', height: '28px' }}>
      <IconComponent className={`w-4 h-4 ${colorClass}`} />
    </div>
  );
  return L.divIcon({
    html: iconHtml,
    className: 'custom-leaflet-icon bg-transparent border-0',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14]
  });
};

const portIcon = createIcon(Anchor, 'text-slate-700', 'bg-white', 'border-slate-400');

// Calculate distance between two coords in km
function getDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

const FitBounds = ({ points, centerKey }: { points: [number, number][], centerKey: string }) => {
  const map = useMap();
  useEffect(() => {
    if (points.length > 0) {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 8 });
      
      // Invalidate size in case tab was hidden
      setTimeout(() => map.invalidateSize(), 100);
    }
  }, [map, points, centerKey]); // Re-fit when centerKey (port) changes
  return null;
};

interface RankedZone extends MarineDataPoint {
  rank: number;
  score: number;
  distanceKm: number;
  fuelEstL: number;
  expectedCatch: string;
  weatherSafety: string;
}

const FishingZones = () => {
  const navigate = useNavigate();
  const [allFishingZones, setAllFishingZones] = useState<MarineDataPoint[]>([]);
  const [ports, setPorts] = useState<MarineDataPoint[]>([]);
  const [selectedPortId, setSelectedPortId] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        await marineDataService.loadMarineData();
        const allData = marineDataService.getAllData();
        
        // Filter fishing zones
        const fz = allData.filter(d => d.layer === 'fishing_zone' && d.availabilityPercent != null);
        setAllFishingZones(fz);

        // Filter ports
        const p = allData.filter(d => d.layer === 'port');
        setPorts(p);

        if (p.length > 0) {
          // Default to Kochi Port or first port
          const kochi = p.find(port => port.name.toLowerCase().includes('kochi'));
          setSelectedPortId(kochi ? kochi.id : p[0].id);
        }
      } catch (err) {
        console.error("Failed to load zones", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const selectedPort = useMemo(() => {
    return ports.find(p => p.id === selectedPortId) || null;
  }, [ports, selectedPortId]);

  const zones = useMemo(() => {
    if (!selectedPort || allFishingZones.length === 0) return [];

    const ranked: RankedZone[] = allFishingZones.map(z => {
      const distanceKm = Math.round(getDistance(selectedPort.latitude, selectedPort.longitude, z.latitude, z.longitude));
      
      // AI Score heuristics
      let score = (z.availabilityPercent! / 10); // Base 0-10
      if (z.suitability === 'High') score += 1;
      if (z.suitability === 'Low') score -= 1.5;
      if (z.fishingPressure === 'High') score -= 1;
      
      // Optionally adjust score slightly by distance (e.g. closer is better)
      // score -= (distanceKm / 500); // Small penalty for distance
      
      score = Math.min(10, Math.max(1, score));

      const fuelEstL = Math.round(distanceKm * 2.5); // Mock 2.5 L per km
      
      let weatherSafety = 'Safe';
      if (z.waveHeightM! > 2) weatherSafety = 'Hazardous';
      else if (z.waveHeightM! > 1) weatherSafety = 'Moderate';

      let expectedCatch = 'Low';
      if (z.availabilityPercent! > 75) expectedCatch = 'High';
      else if (z.availabilityPercent! > 40) expectedCatch = 'Medium';

      return {
        ...z,
        score: Number(score.toFixed(1)),
        distanceKm,
        fuelEstL,
        expectedCatch,
        weatherSafety,
        rank: 0
      };
    });

    // Sort by score desc, then distance asc
    ranked.sort((a, b) => b.score !== a.score ? b.score - a.score : a.distanceKm - b.distanceKm);
    
    // Assign ranks and take top 5
    return ranked.slice(0, 5).map((z, idx) => ({ ...z, rank: idx + 1 }));
  }, [selectedPort, allFishingZones]);

  if (loading) {
    return <div className="p-8 text-center text-slate-500 font-bold">Loading top fishing zones...</div>;
  }

  if (zones.length === 0 || !selectedPort) {
    return <div className="p-8 text-center text-slate-500 font-bold">No valid fishing zones or ports found in the dataset.</div>;
  }

  // Coordinates for bounds
  const mapPoints: [number, number][] = [
    [selectedPort.latitude, selectedPort.longitude],
    ...zones.map(z => [z.latitude, z.longitude] as [number, number])
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-primary">AI Fishing Zone Intelligence</h1>
        <p className="text-muted text-sm mt-1">Real-time ranked locations based on marine data analysis</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Ranked Zones List */}
        <div className="lg:col-span-2 flex flex-col gap-4 max-h-[800px] overflow-y-auto pr-2">
          {zones.map((zone) => (
            <div key={zone.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden relative shrink-0 transition-all hover:border-accent">
              {/* Rank Badge */}
              <div className={`absolute top-0 right-0 px-3 py-1 text-white font-bold text-sm rounded-bl-xl ${
                zone.rank === 1 ? 'bg-amber-500' : zone.rank === 2 ? 'bg-slate-400' : zone.rank === 3 ? 'bg-amber-700' : 'bg-slate-700'
              }`}>
                #{zone.rank} Ranked
              </div>
              
              <div className="p-5 border-b border-slate-100 pb-3">
                <h2 className="text-xl font-bold text-primary flex items-center gap-2 pr-20">
                  <MapPin className="w-5 h-5 text-accent shrink-0" /> <span className="truncate">{zone.name}</span>
                </h2>
                <div className="flex items-center gap-2 mt-2">
                  <div className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-xs font-bold flex items-center gap-1">
                    <Star className="w-3 h-3" fill="currentColor" /> {zone.score}/10 AI Score
                  </div>
                  <div className="text-xs text-muted font-medium flex items-center gap-1">
                    <BrainCircuit className="w-3 h-3" /> {(zone.availabilityPercent || 0) + 5}% Confidence
                  </div>
                </div>
              </div>
              
              <div className="p-5 grid grid-cols-2 gap-y-4 gap-x-2 bg-slate-50">
                <div>
                  <p className="text-xs text-slate-500 flex items-center gap-1"><Fish className="w-3 h-3"/> Target Species</p>
                  <p className="font-bold text-text truncate">{zone.species || 'Various'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 flex items-center gap-1"><Droplets className="w-3 h-3"/> Availability</p>
                  <p className="font-bold text-text">{zone.availabilityPercent}%</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 flex items-center gap-1"><Navigation className="w-3 h-3"/> Distance</p>
                  <p className="font-bold text-text">{zone.distanceKm} km</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 flex items-center gap-1"><Fuel className="w-3 h-3"/> Fuel Est.</p>
                  <p className="font-bold text-text">{zone.fuelEstL} L</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 flex items-center gap-1"><Droplets className="w-3 h-3"/> Expected Catch</p>
                  <p className={`font-bold ${zone.expectedCatch === 'High' ? 'text-emerald-600' : 'text-amber-600'}`}>{zone.expectedCatch}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 flex items-center gap-1"><ShieldAlert className="w-3 h-3"/> Weather Safety</p>
                  <p className={`font-bold ${zone.weatherSafety === 'Safe' ? 'text-emerald-600' : 'text-amber-600'}`}>{zone.weatherSafety}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Map Visualization */}
        <div className="lg:col-span-3 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col min-h-[500px]">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white z-10 relative shadow-sm">
            <h2 className="font-bold text-primary flex items-center gap-2">
              <MapPin className="w-5 h-5 text-accent" /> Live Recommended Zones Map
            </h2>
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Departure Port</label>
              <select 
                className="text-sm font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-accent"
                value={selectedPortId}
                onChange={(e) => setSelectedPortId(e.target.value)}
              >
                {ports.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex-1 bg-blue-50 relative z-0">
            <MapContainer 
              center={[selectedPort.latitude, selectedPort.longitude]} 
              zoom={5} 
              scrollWheelZoom={true} 
              className="w-full h-full"
            >
              <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <FitBounds points={mapPoints} centerKey={selectedPort.id} />
              
              {/* Home Port */}
              <Marker 
                position={[selectedPort.latitude, selectedPort.longitude]} 
                icon={portIcon}
                eventHandlers={{
                  dblclick: (e) => {
                    e.originalEvent.preventDefault();
                    navigate('/dashboard/researcher/3d-map', {
                      state: { lat: selectedPort.latitude, lon: selectedPort.longitude, species: { name: selectedPort.name, depth: 0, temp: 20, confidence: 100 } }
                    });
                  }
                }}
              >
                <Tooltip direction="top" opacity={1} permanent>
                  <div className="font-bold text-xs text-center">DEPARTURE PORT<br/>{selectedPort.name}</div>
                </Tooltip>
              </Marker>

              {/* Zones */}
              {zones.map(zone => {
                let color = '#f59e0b'; // amber
                let fillColor = '#fcd34d';
                if (zone.rank === 1) { color = '#10b981'; fillColor = '#34d399'; } // emerald for #1
                else if (zone.rank > 3) { color = '#94a3b8'; fillColor = '#cbd5e1'; } // slate for others
                
                return (
                  <CircleMarker
                    key={zone.id}
                    center={[zone.latitude, zone.longitude]}
                    radius={12}
                    pathOptions={{ color, fillColor, fillOpacity: 0.8, weight: 2 }}
                    eventHandlers={{
                      dblclick: (e) => {
                        e.originalEvent.preventDefault();
                        navigate('/dashboard/researcher/3d-map', {
                          state: { lat: zone.latitude, lon: zone.longitude, species: { name: `Fishing Zone #${zone.rank}`, depth: 50, temp: 20, confidence: 95 } }
                        });
                      }
                    }}
                  >
                    <Tooltip direction="top" opacity={1} permanent>
                      <div className="text-center">
                        <span className="font-black text-sm">#{zone.rank}</span><br/>
                        <span className="text-xs font-medium">{zone.distanceKm} km</span>
                      </div>
                    </Tooltip>
                  </CircleMarker>
                );
              })}
            </MapContainer>
          </div>
        </div>

      </div>
    </div>
  );
};

export default FishingZones;
