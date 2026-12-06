import { useState, useEffect, useRef, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Crosshair, X, Navigation, Search, AlertTriangle } from 'lucide-react';
import { LineChart, Line, XAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { SSTWidget } from '../components/OceanDataWidgets/SSTWidget';
import { fetchVesselsByArea, fetchVesselLocation, type DataDockedVessel } from '../services/dataDockedService';
import { VesselPopup } from '../components/VesselPopup';
import { VesselDetailsPanel } from '../components/VesselDetailsPanel';

const mockChartData = [
  { name: 'Mon', historical: 400, predicted: 440 },
  { name: 'Tue', historical: 300, predicted: 320 },
  { name: 'Wed', historical: 550, predicted: 510 },
  { name: 'Thu', historical: 450, predicted: 490 },
  { name: 'Fri', historical: 600, predicted: 620 },
  { name: 'Sat', historical: 800, predicted: 780 },
  { name: 'Sun', historical: 700, predicted: 750 },
];

const createVesselIcon = (vessel: DataDockedVessel) => {
  const isFishing = vessel.shipType.toLowerCase().includes('fishing');
  const iconUrl = isFishing 
    ? 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png' 
    : 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png';
  
  const rotation = vessel.heading || vessel.course || 0;
  
  return L.divIcon({
    className: 'custom-vessel-icon',
    html: `<div style="transform: rotate(${rotation}deg); width: 25px; height: 41px; transform-origin: 12.5px 41px;">
             <img src="${iconUrl}" style="width: 100%; height: 100%;" />
           </div>`,
    iconSize: [25, 41],
    iconAnchor: [12.5, 41],
    popupAnchor: [0, -41]
  });
};

// Component to handle map view changes (like centering on search)
const MapController = ({ centerObj }: { centerObj: { lat: number, lon: number, zoom: number } | null }) => {
  const map = useMap();
  useEffect(() => {
    if (centerObj) {
      map.flyTo([centerObj.lat, centerObj.lon], centerObj.zoom);
    }
  }, [centerObj, map]);
  return null;
};

const MapEventsHandler = ({ onClick }: { onClick: () => void }) => {
  useMapEvents({
    click: onClick
  });
  return null;
};

const MapDashboard = () => {
  const navigate = useNavigate();
  const handleDoubleClick = (vessel: DataDockedVessel, e: any) => {
    e.originalEvent.preventDefault();
    navigate('/dashboard/researcher/3d-map', {
      state: {
        lat: vessel.latitude,
        lon: vessel.longitude,
        species: {
          name: vessel.shipName || vessel.shipType || vessel.id,
          depth: 0,
          temp: 20,
          confidence: 100
        }
      }
    });
  };
  const [activeSpecies, setActiveSpecies] = useState('All');
  const [layers, setLayers] = useState({
    vessels: true,
    chlorophyll: true,
    seaTemp: true,
    depth: true,
    eez: false
  });
  
  const [selectedZone, setSelectedZone] = useState<any>(null);
  const [selectedVessel, setSelectedVessel] = useState<DataDockedVessel | null>(null);
  
  // Vessel State
  const [vessels, setVessels] = useState<Map<string, DataDockedVessel>>(new Map());
  const [loadingVessels, setLoadingVessels] = useState(false);
  const [vesselError, setVesselError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mapCenter, setMapCenter] = useState<{lat: number, lon: number, zoom: number} | null>(null);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const initialLoadRef = useRef(false);

  // Center on South Indian ocean waters
  const center: [number, number] = [8.08, 77.54];
  const speciesList = ['All', 'Tuna', 'Sardine', 'Mackerel', 'Seer Fish'];

  useEffect(() => {
    let ws: WebSocket | null = null;

    if (layers.vessels) {
      setLoadingVessels(true);
      setVesselError(null);
      
      const websocketUrl = new URL('/ws/vessels', window.location.href);
      websocketUrl.protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      ws = new WebSocket(websocketUrl);
      
      ws.onopen = () => {
        setLoadingVessels(false);
        if (!initialLoadRef.current) {
          initialLoadRef.current = true;
        }
      };
      
      ws.onmessage = (event) => {
        try {
          const vessel = JSON.parse(event.data);
          setVessels(prev => {
            const newMap = new Map(prev);
            newMap.set(vessel.id, vessel);
            return newMap;
          });
          setLastUpdated(new Date().toLocaleTimeString() + ' UTC');
        } catch (err) {
          console.error("Failed to parse vessel data", err);
        }
      };
      
      ws.onerror = (error) => {
        setVesselError('WebSocket connection error');
        setLoadingVessels(false);
      };
      
      ws.onclose = () => {
        console.log('WebSocket closed');
      };
      
    } else {
      setVessels(new Map());
      setLastUpdated(null);
    }

    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, [layers.vessels]);

  const handleMapClick = () => {
    // Only open zone if a vessel isn't selected
    if (!selectedVessel) {
      setSelectedZone({
        lat: (8.08 + Math.random() * 2).toFixed(4),
        lon: (77.54 + Math.random() * 2).toFixed(4),
        depth: Math.floor(Math.random() * 500) + 50,
        pressure: Math.floor(Math.random() * 100)
      });
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setLoadingVessels(true);
    setVesselError(null);
    try {
      const v = await fetchVesselLocation(searchQuery.trim());
      setVessels(prev => {
        const newMap = new Map(prev);
        newMap.set(v.id, v);
        return newMap;
      });
      setMapCenter({ lat: v.latitude, lon: v.longitude, zoom: 12 });
      setSelectedVessel(v);
      setSelectedZone(null); // Close zone panel
    } catch (err: any) {
      setVesselError(err.message || 'Vessel not found');
    } finally {
      setLoadingVessels(false);
    }
  };

  const handleViewDetails = (v: DataDockedVessel) => {
    setSelectedVessel(v);
    setSelectedZone(null);
  };

  const rightPanelActive = selectedZone !== null || selectedVessel !== null;

  return (
    <div className="flex flex-col h-full gap-4 relative">
      
      {/* 1. Interactive Controls Overlay Bar */}
      <div className="bg-surface p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 z-10 relative">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-muted uppercase tracking-wider mr-2">Species:</span>
          <div className="flex flex-wrap gap-2">
            {speciesList.map(species => (
              <button
                key={species}
                onClick={() => setActiveSpecies(species)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  activeSpecies === species ? 'bg-primary text-white' : 'bg-slate-100 text-muted hover:bg-slate-200'
                }`}
              >
                {species}
              </button>
            ))}
          </div>
        </div>
        
        <div className="flex items-center gap-4 flex-wrap">
          <span className="text-sm font-bold text-muted uppercase tracking-wider">Layers:</span>
          <label className="flex items-center gap-2 text-sm text-text cursor-pointer">
            <input type="checkbox" checked={layers.vessels} onChange={(e) => setLayers({...layers, vessels: e.target.checked})} className="rounded text-primary" />
            Real-time Vessels
          </label>
          <label className="flex items-center gap-2 text-sm text-text cursor-pointer">
            <input type="checkbox" checked={layers.chlorophyll} onChange={(e) => setLayers({...layers, chlorophyll: e.target.checked})} className="rounded text-success" />
            Chlorophyll Heatmap
          </label>
          <label className="flex items-center gap-2 text-sm text-text cursor-pointer">
            <input type="checkbox" checked={layers.seaTemp} onChange={(e) => setLayers({...layers, seaTemp: e.target.checked})} className="rounded text-warning" />
            Sea Temperature
          </label>
          <label className="flex items-center gap-2 text-sm text-text cursor-pointer">
            <input type="checkbox" checked={layers.depth} onChange={(e) => setLayers({...layers, depth: e.target.checked})} className="rounded text-primary" />
            Bathymetry
          </label>
        </div>

        {/* Vessel Search */}
        <form onSubmit={handleSearch} className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 focus-within:border-accent">
          <Search className="w-4 h-4 text-muted mr-2" />
          <input 
            type="text" 
            placeholder="Search IMO/MMSI..." 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="bg-transparent border-none outline-none text-sm text-text w-32 placeholder:text-muted"
          />
        </form>
      </div>

      {/* 2. Full-Screen Interactive 2D Map Viewport */}
      <div className="flex-1 rounded-xl overflow-hidden border border-slate-200 relative shadow-sm z-0 flex">
        {/* Loading Overlay */}
        {loadingVessels && (
          <div className="absolute inset-0 z-[1000] bg-background/50 backdrop-blur-sm flex flex-col items-center justify-center pointer-events-none">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-2"></div>
            <span className="font-bold text-primary bg-white/80 px-3 py-1 rounded-full shadow-sm text-sm">Loading vessel data...</span>
          </div>
        )}

        {/* Map Status Overlay */}
        <div className="absolute top-4 left-4 z-[500] flex flex-col gap-2">
          {layers.vessels && (
            <div className="bg-white/90 backdrop-blur shadow-sm border border-slate-200 rounded-lg px-3 py-2 text-xs">
              {vesselError ? (
                <div className="flex items-center gap-2 text-danger font-bold">
                  <AlertTriangle className="w-4 h-4" /> DATA UNAVAILABLE
                  <span className="font-normal text-muted block max-w-xs truncate" title={vesselError}>- {vesselError}</span>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 text-success font-bold mb-1">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-success"></span>
                    </span>
                    LIVE VESSEL DATA
                  </div>
                  <div className="text-muted flex justify-between gap-4">
                    <span>{vessels.size} vessels tracked</span>
                    {lastUpdated && <span>Updated: {lastUpdated}</span>}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
        
        <div className="flex-1 relative cursor-crosshair">
          <MapContainer center={center} zoom={6} scrollWheelZoom={true} className="w-full h-full z-0">
            <MapController centerObj={mapCenter} />
            <MapEventsHandler onClick={handleMapClick} />
            
            {/* Dark Ocean Theme TileLayer */}
            <TileLayer
              attribution='&copy; <a href="https://stadiamaps.com/">Stadia Maps</a>'
              url="https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png"
            />
            
            {layers.vessels && Array.from(vessels.values()).map((vessel) => (
              <Marker 
                key={vessel.id} 
                position={[vessel.latitude, vessel.longitude]}
                icon={createVesselIcon(vessel)}
                eventHandlers={{
                  dblclick: (e) => handleDoubleClick(vessel, e)
                }}
              >
                <Popup className="custom-popup">
                  <VesselPopup vessel={vessel} onViewDetails={handleViewDetails} />
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {/* 3. Right Drawer / Side Panel (Collapsible) */}
        <div className={`w-80 bg-surface border-l border-slate-200 transition-all duration-300 transform flex-shrink-0 ${rightPanelActive ? 'translate-x-0' : 'translate-x-full hidden'}`}>
          {selectedVessel ? (
            <VesselDetailsPanel vessel={selectedVessel} onClose={() => setSelectedVessel(null)} />
          ) : selectedZone ? (
            <div className="p-5 h-full flex flex-col">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-lg text-primary flex items-center gap-2">
                  <Crosshair className="w-5 h-5 text-accent" /> Selected Zone
                </h3>
                <button onClick={() => setSelectedZone(null)} className="text-muted hover:text-danger">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 flex-1">
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <div className="text-xs text-muted mb-1">Coordinates</div>
                  <div className="font-mono font-medium text-sm">Lat: {selectedZone.lat}</div>
                  <div className="font-mono font-medium text-sm">Lon: {selectedZone.lon}</div>
                </div>

                <div className="scale-90 origin-top-left -mb-6 w-[110%]">
                  <SSTWidget />
                </div>

                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 mt-2">
                  <div className="text-xs text-muted mb-1">Bathymetric Depth</div>
                  <div className="font-bold text-primary text-xl">{selectedZone.depth} meters</div>
                </div>

                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <div className="text-xs text-muted mb-1">Fishing Pressure Score</div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-2xl text-warning">{selectedZone.pressure}/100</span>
                    <span className="px-2 py-0.5 bg-warning/20 text-warning text-xs font-bold rounded-full">
                      {selectedZone.pressure > 70 ? 'HIGH' : selectedZone.pressure > 40 ? 'MODERATE' : 'LOW'}
                    </span>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="text-sm font-bold text-primary mb-2">Catch Rates (Hist. vs Pred.)</div>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={mockChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="name" tick={{fontSize: 10}} />
                        <Tooltip />
                        <Line type="monotone" dataKey="historical" stroke="#94a3b8" strokeWidth={2} dot={false} name="Historical" />
                        <Line type="monotone" dataKey="predicted" stroke="#06b6d4" strokeWidth={2} name="Predicted" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <button className="w-full mt-4 bg-primary text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-accent transition-colors">
                <Navigation className="w-4 h-4" /> Dispatch Fleet Here
              </button>
            </div>
          ) : null}
        </div>

      </div>
    </div>
  );
};

export default MapDashboard;
