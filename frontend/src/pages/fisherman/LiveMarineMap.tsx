import { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Layers, 
  Search, 
  Filter, 
  Navigation,
  Fish,
  Anchor,
  AlertTriangle,
  Activity
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, CircleMarker, LayerGroup, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { renderToString } from 'react-dom/server';

// Integration imports
import { fetchVesselLocation, type DataDockedVessel } from '../../services/dataDockedService';
import { VesselDetailsPanel } from '../../components/VesselDetailsPanel';
import { MarineDetailsPanel } from '../../components/MarineDetailsPanel';
import { marineDataService } from '../../services/marineDataService';
import type { MarineDataPoint, MarineFilters } from '../../types/marine';
import { isMarineCoordinate } from '../../utils/cleanMarineData';
import Ocean3DMapComponent from '../../components/Ocean3DMap';
import { useNavigate } from 'react-router-dom';

// --- Icons ---
const createIcon = (IconComponent: any, colorClass: string, bgColorClass: string = 'bg-white', borderColor: string = 'border-slate-200') => {
  const iconHtml = renderToString(
    <div className={`p-1.5 rounded-full shadow-md border ${borderColor} ${bgColorClass} flex items-center justify-center`} style={{ width: '32px', height: '32px' }}>
      <IconComponent className={`w-5 h-5 ${colorClass}`} />
    </div>
  );
  return L.divIcon({
    html: iconHtml,
    className: 'custom-leaflet-icon bg-transparent border-0',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });
};

const getRotatingVesselIcon = (vessel: DataDockedVessel) => {
  const isFishing = vessel.shipType?.toLowerCase().includes('fishing');
  const colorClass = isFishing ? 'text-emerald-500' : 'text-blue-600';
  const bgColorClass = isFishing ? 'bg-emerald-50' : 'bg-blue-50';
  const borderColor = isFishing ? 'border-emerald-200' : 'border-blue-200';
  const rotation = vessel.heading || vessel.course || 0;
  
  const iconHtml = renderToString(
    <div 
      className={`p-1.5 rounded-full shadow-md border ${borderColor} ${bgColorClass} flex items-center justify-center`} 
      style={{ width: '32px', height: '32px', transform: `rotate(${rotation}deg)` }}
    >
      <Navigation className={`w-5 h-5 ${colorClass}`} style={{ transform: 'rotate(-45deg)', fill: 'currentColor' }} />
    </div>
  );
  return L.divIcon({
    html: iconHtml,
    className: 'custom-leaflet-icon bg-transparent border-0',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });
};

const fishIcon = createIcon(Fish, 'text-blue-500');
const portIcon = createIcon(Anchor, 'text-primary', 'bg-blue-50', 'border-blue-200');
const zoneIcon = createIcon(Navigation, 'text-emerald-500', 'bg-emerald-50', 'border-emerald-200');

const INDIA_CENTER: [number, number] = [14.0, 78.0];

// --- Map Controllers ---
const MapController = ({ centerObj }: { centerObj: { lat: number, lon: number, zoom: number } | null }) => {
  const map = useMap();
  useEffect(() => {
    if (centerObj) {
      map.flyTo([centerObj.lat, centerObj.lon], centerObj.zoom, { duration: 1.5 });
    }
  }, [centerObj, map]);
  
  useEffect(() => {
    // Invalidate size on mount to ensure Leaflet renders properly
    setTimeout(() => {
      map.invalidateSize();
    }, 100);
  }, [map]);

  return null;
};

const FitBoundsController = ({ bounds }: { bounds: L.LatLngBounds | null }) => {
  const map = useMap();
  useEffect(() => {
    if (bounds && bounds.isValid()) {
      map.fitBounds(bounds, { maxZoom: 7, padding: [50, 50] });
    }
  }, [bounds, map]);
  return null;
};

const MapEventsHandler = ({ onViewportChange }: { onViewportChange: (map: L.Map) => void }) => {
  const map = useMap();
  useEffect(() => { onViewportChange(map); }, [map, onViewportChange]);
  useMapEvents({
    moveend() { onViewportChange(map); },
    zoomend() { onViewportChange(map); }
  });
  return null;
};

const LiveMarineMap = () => {
  const navigate = useNavigate();
  const handleDoubleClick = (point: any, e: any, fallbackName: string) => {
    e.originalEvent.preventDefault();
    navigate('/dashboard/researcher/3d-map', {
      state: {
        lat: point.latitude != null ? point.latitude : point.lat,
        lon: point.longitude != null ? point.longitude : point.lon,
        species: {
          name: point.species || point.name || point.shipType || point.id || fallbackName,
          depth: point.depthM || point.depth || 50,
          temp: point.temperatureC || point.temperature || 20,
          confidence: point.confidence || 90
        }
      }
    });
  };

  // 1. DEFAULT ENABLE IMPORTANT LAYERS (Updated to single-select)
  const [activeLayers, setActiveLayers] = useState<Set<string>>(new Set(['zones']));
  
  const [showFilters, setShowFilters] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  
  // Data State
  const [marineDataReady, setMarineDataReady] = useState(false);
  const [filteredData, setFilteredData] = useState<MarineDataPoint[]>([]);
  const [stats, setStats] = useState({ zones: 0, ports: 0, observations: 0, heatmap: 0, avgAvail: 0, avgTemp: 0, totalLoaded: 0, validCoords: 0 });
  const [marineError, setMarineError] = useState<string | null>(null);
  const [dataBounds, setDataBounds] = useState<L.LatLngBounds | null>(null);

  // Vessel State
  const [vessels, setVessels] = useState<Map<string, DataDockedVessel>>(new Map());
  const [totalDemo, setTotalDemo] = useState<number>(0);
  
  // Interaction State
  const [searchQuery, setSearchQuery] = useState('');
  const [mapCenter, setMapCenter] = useState<{lat: number, lon: number, zoom: number} | null>(null);
  const [selectedVessel, setSelectedVessel] = useState<DataDockedVessel | null>(null);
  const [selectedFeature, setSelectedFeature] = useState<MarineDataPoint | null>(null);

  const [oceanViewMode, setOceanViewMode] = useState<
    "globe" | "transitioning-to-ocean" | "underwater" | "transitioning-to-globe"
  >("globe");

  const zoomToObservation = (observation: any) => {
    setSelectedFeature(observation);
    setOceanViewMode("underwater");
  };

  // Filters
  const [filters, setFilters] = useState<Partial<MarineFilters>>({});

  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Initial Data Load
  useEffect(() => {
    const initData = async () => {
      try {
        await marineDataService.loadMarineData();
        const allData = marineDataService.getAllData();
        setMarineDataReady(true);
        
        // 2. VERIFY CSV LOADING Logging
        console.log("Marine data loaded:", allData);
        console.log("Fishing zones:", allData.filter(d => d.layer === 'fishing_zone'));
        console.log("Ports:", allData.filter(d => d.layer === 'port'));
        console.log("Marine life:", allData.filter(d => d.layer === 'marine_life'));
        console.log("Heatmap:", allData.filter(d => d.layer === 'availability_heatmap'));
        console.log("Environment:", allData.filter(d => d.layer === 'environment'));

        // 4. CRITICAL COORDINATE CHECK Logging
        console.log(
          "First coordinates:",
          allData.slice(0, 10).map(d => ({
            name: d.name,
            lat: d.latitude,
            lng: d.longitude,
            layer: d.layer
          }))
        );

        // Compute valid bounds for fitting
        const validPoints = allData.filter(d => d.latitude >= -90 && d.latitude <= 90 && d.longitude >= -180 && d.longitude <= 180);
        if (validPoints.length > 0) {
          const bounds = L.latLngBounds(validPoints.map(d => [d.latitude, d.longitude]));
          setDataBounds(bounds);
        }

        updateStats(allData, validPoints.length);
      } catch (err) {
        setMarineError("Unable to load marine dataset");
      }
    };
    initData();
  }, []);

  // Compute stats once loaded
  const updateStats = (all: MarineDataPoint[], validCoordsCount: number) => {
    const zones = all.filter(d => d.layer === 'fishing_zone').length;
    const ports = all.filter(d => d.layer === 'port').length;
    const obs = all.filter(d => d.layer === 'marine_life' || d.layer === 'environment').length;
    const heatmap = all.filter(d => d.layer === 'availability_heatmap').length;
    
    let totalAvail = 0, countAvail = 0;
    let totalTemp = 0, countTemp = 0;
    
    all.forEach(d => {
      if (d.availabilityPercent != null) { totalAvail += d.availabilityPercent; countAvail++; }
      if (d.temperatureC != null) { totalTemp += d.temperatureC; countTemp++; }
    });

    setStats({
      zones, ports, observations: obs, heatmap,
      avgAvail: countAvail > 0 ? Math.round(totalAvail / countAvail) : 0,
      avgTemp: countTemp > 0 ? Number((totalTemp / countTemp).toFixed(1)) : 0,
      totalLoaded: all.length,
      validCoords: validCoordsCount
    });
  };

  // Filter effect
  useEffect(() => {
    if (!marineDataReady) return;
    
    // Map UI layer keys to dataset layer names
    const mappedLayers = new Set<string>();
    if (activeLayers.has('zones')) mappedLayers.add('fishing_zone');
    if (activeLayers.has('ports')) mappedLayers.add('port');
    if (activeLayers.has('marine_life')) mappedLayers.add('marine_life');
    if (activeLayers.has('heatmap')) mappedLayers.add('availability_heatmap');
    if (activeLayers.has('temp') || activeLayers.has('depth') || activeLayers.has('wave')) {
       mappedLayers.add('environment');
    }

    const filtered = marineDataService.filterMarineData(filters, mappedLayers);
    setFilteredData(filtered);
  }, [marineDataReady, filters, activeLayers]);

  const toggleLayer = (layerId: string) => {
    setActiveLayers(new Set([layerId]));
  };

  // Vessel Viewport Fetch
  const handleViewportChange = useCallback(async (map: L.Map) => {
    if (!activeLayers.has('vessels')) return;
    
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      const bounds = map.getBounds();
      try {
        const res = await fetch(`http://localhost:8000/api/demo/vessels?north=${bounds.getNorth()}&south=${bounds.getSouth()}&east=${bounds.getEast()}&west=${bounds.getWest()}`);
        if (res.ok) {
          const data = await res.json();
          setTotalDemo(data.total || 0);
          const newMap = new Map<string, DataDockedVessel>();
          data.vessels?.forEach((v: any) => {
            if (v.latitude != null && v.longitude != null && isMarineCoordinate(v.latitude, v.longitude, 'vessel')) {
              newMap.set(v.id || v.vessel_id, v as DataDockedVessel);
            }
          });
          setVessels(newMap);
        }
      } catch (err) {
        // Ignore demo vessels error
      }
    }, 750);
  }, [activeLayers]);

  // Search
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;

    const marineResults = marineDataService.searchMarineData(q);
    if (marineResults.length > 0) {
      const target = marineResults[0];
      setMapCenter({ lat: target.latitude, lon: target.longitude, zoom: 10 });
      setSelectedFeature(target);
      setSelectedVessel(null);
      const layerMap: Record<string, string> = { 'fishing_zone': 'zones', 'port': 'ports', 'marine_life': 'marine_life', 'availability_heatmap': 'heatmap', 'environment': 'temp' };
      if (!activeLayers.has(layerMap[target.layer])) {
         toggleLayer(layerMap[target.layer]);
      }
      return;
    }

    try {
      const v = await fetchVesselLocation(q);
      setVessels(prev => {
        const m = new Map(prev);
        m.set(v.id, v);
        return m;
      });
      if (!activeLayers.has('vessels')) toggleLayer('vessels');
      setMapCenter({ lat: v.latitude, lon: v.longitude, zoom: 10 });
      setSelectedVessel(v);
      setSelectedFeature(null);
    } catch (err) {
      // Ignore if not found
    }
  };

  // Legacy zoom function removed

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col space-y-4">
      {/* Top Bar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-primary">Live Marine Map</h1>
            <span className="flex items-center gap-1 text-[10px] font-bold bg-rose-50 text-rose-600 px-2 py-0.5 rounded-full border border-rose-200 animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 block"></span> LIVE
            </span>
          </div>
          <p className="text-sm text-muted">Oceanix Marine Intelligence</p>
        </div>
      </div>

      {/* Summary Stats & Filters Panel */}
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col">
             <span className="text-xs font-bold text-slate-400 uppercase">Fishing Zones</span>
             <span className="text-xl font-black text-slate-700">{stats.zones}</span>
          </div>
          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col">
             <span className="text-xs font-bold text-slate-400 uppercase">Ports</span>
             <span className="text-xl font-black text-slate-700">{stats.ports}</span>
          </div>
          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col">
             <span className="text-xs font-bold text-slate-400 uppercase">Observations</span>
             <span className="text-xl font-black text-slate-700">{stats.observations}</span>
          </div>
          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col">
             <span className="text-xs font-bold text-slate-400 uppercase">Avg Availability</span>
             <span className="text-xl font-black text-emerald-600">{stats.avgAvail}%</span>
          </div>
          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col">
             <span className="text-xs font-bold text-slate-400 uppercase">Avg SST</span>
             <span className="text-xl font-black text-rose-600">{stats.avgTemp}°C</span>
          </div>
        </div>

        {showFilters && (
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4 animate-in slide-in-from-top-2">
            <div>
              <label className="text-xs font-bold text-slate-500 mb-1 block">Species</label>
              <select className="w-full border-slate-200 rounded-lg text-sm" onChange={e => setFilters(p => ({...p, species: e.target.value || null}))}>
                <option value="">All Species</option>
                <option value="Tuna">Tuna</option>
                <option value="Sardine">Sardine</option>
                <option value="Mackerel">Mackerel</option>
                <option value="Anchovy">Anchovy</option>
                <option value="Pomfret">Pomfret</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 mb-1 block">Fishing Pressure</label>
              <select className="w-full border-slate-200 rounded-lg text-sm" onChange={e => setFilters(p => ({...p, fishingPressure: e.target.value ? [e.target.value] : []}))}>
                <option value="">Any</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 mb-1 block">Min Availability (%)</label>
              <input type="range" min="0" max="100" defaultValue="0" className="w-full accent-emerald-500" onChange={e => setFilters(p => ({...p, minAvailability: Number(e.target.value)}))} />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 mb-1 block">Max Depth (m)</label>
              <input type="range" min="0" max="1000" defaultValue="1000" className="w-full accent-sky-500" onChange={e => setFilters(p => ({...p, maxDepth: Number(e.target.value)}))} />
            </div>
          </div>
        )}

        {showDebug && (
          <div className="bg-slate-800 text-green-400 p-4 rounded-xl text-xs font-mono shadow-inner overflow-hidden flex flex-col">
            <h3 className="text-white font-bold mb-2 text-sm">Marine Data Debug</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p>CSV Loaded: {marineDataReady ? '✓' : '✗'}</p>
                <p>Total Records: {stats.totalLoaded}</p>
                <p>Valid Coordinates: {stats.validCoords}</p>
                <p className="text-red-400">Invalid Records: {stats.totalLoaded - stats.validCoords}</p>
              </div>
              <div>
                <p>Fishing Zones: {stats.zones}</p>
                <p>Ports: {stats.ports}</p>
                <p>Marine Life: {marineDataService.getAllData().filter(d => d.layer === 'marine_life').length}</p>
                <p>Heatmap: {stats.heatmap}</p>
                <p>Environment: {marineDataService.getAllData().filter(d => d.layer === 'environment').length}</p>
                <p>Vessels: {totalDemo} demo</p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 flex gap-4 overflow-hidden relative">
        {/* Sidebar Layers */}
        <div className="w-64 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden hidden md:flex z-10">
          <div className="p-4 border-b border-slate-100 flex items-center gap-2">
            <Layers className="w-5 h-5 text-accent" />
            <h2 className="font-bold text-primary">Map Layers</h2>
          </div>
          <div className="p-4 overflow-y-auto flex-1 space-y-6">
            
            <div>
              <h3 className="text-xs font-bold text-muted uppercase tracking-wider mb-3">Fishing Zones</h3>
              <div className="space-y-2">
                {[
                  { id: 'zones', label: 'Fishing Zones' },
                  { id: 'ports', label: 'Port Locations' },
                  { id: 'vessels', label: 'Vessel Tracking (Demo)' },
                ].map(layer => (
                  <label key={layer.id} className="flex items-center gap-3 cursor-pointer group">
                    <input type="radio" name="marine-layer" className="hidden" checked={activeLayers.has(layer.id)} onChange={() => toggleLayer(layer.id)} />
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${activeLayers.has(layer.id) ? 'bg-accent border-accent' : 'border-slate-300 group-hover:border-accent'}`}>
                      {activeLayers.has(layer.id) && <div className="w-2.5 h-2.5 bg-white rounded-full"></div>}
                    </div>
                    <span className="text-sm text-text font-medium">{layer.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold text-muted uppercase tracking-wider mb-3">Marine Life</h3>
              <div className="space-y-2">
                {[
                  { id: 'marine_life', label: 'Species Locations' },
                  { id: 'heatmap', label: 'Availability Heatmap' },
                ].map(layer => (
                  <label key={layer.id} className="flex items-center gap-3 cursor-pointer group">
                    <input type="radio" name="marine-layer" className="hidden" checked={activeLayers.has(layer.id)} onChange={() => toggleLayer(layer.id)} />
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${activeLayers.has(layer.id) ? 'bg-accent border-accent' : 'border-slate-300 group-hover:border-accent'}`}>
                      {activeLayers.has(layer.id) && <div className="w-2.5 h-2.5 bg-white rounded-full"></div>}
                    </div>
                    <span className="text-sm text-text font-medium">{layer.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold text-muted uppercase tracking-wider mb-3">Environment</h3>
              <div className="space-y-2">
                {[
                  { id: 'temp', label: 'Ocean Temperature' },
                  { id: 'depth', label: 'Depth / Bathymetry' },
                  { id: 'wave', label: 'Wave Height' },
                ].map(layer => (
                  <label key={layer.id} className="flex items-center gap-3 cursor-pointer group">
                    <input type="radio" name="marine-layer" className="hidden" checked={activeLayers.has(layer.id)} onChange={() => toggleLayer(layer.id)} />
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${activeLayers.has(layer.id) ? 'bg-accent border-accent' : 'border-slate-300 group-hover:border-accent'}`}>
                      {activeLayers.has(layer.id) && <div className="w-2.5 h-2.5 bg-white rounded-full"></div>}
                    </div>
                    <span className="text-sm text-text font-medium">{layer.label}</span>
                  </label>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Map Area */}
        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-200 relative overflow-hidden z-0 flex">
          
          {!marineDataReady && (
            <div className="absolute inset-0 z-[1000] bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center">
              <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin mb-4"></div>
              <h2 className="font-bold text-primary text-lg">Loading Oceanix Marine Data...</h2>
            </div>
          )}

          {marineError && (
             <div className="absolute inset-0 z-[1000] bg-white/80 backdrop-blur-[2px] flex flex-col items-center justify-center pointer-events-none">
                <AlertTriangle className="w-10 h-10 text-red-500 mb-2" />
                <span className="font-bold text-red-700">{marineError}</span>
             </div>
          )}

          <div className="absolute bottom-4 left-4 z-[500] pointer-events-none flex flex-col gap-1">
            <div className="bg-white/90 backdrop-blur-md shadow-md border border-slate-200 rounded-lg px-3 py-2 text-[10px] uppercase font-bold tracking-wider text-slate-500 flex flex-col">
               <span className="flex items-center gap-2 mb-1"><Activity className="w-3 h-3" /> DATA SOURCE: SYNTHETIC DEMO DATASET</span>
               <span className="text-emerald-600">• {stats.totalLoaded} records loaded</span>
            </div>
            
            {activeLayers.has('heatmap') && (
              <div className="bg-white/90 backdrop-blur-md shadow-md border border-slate-200 rounded-lg p-2 text-xs font-bold text-slate-600 pointer-events-auto">
                <div className="mb-1 text-[10px] uppercase tracking-wider">Availability Heatmap</div>
                <div className="flex items-center gap-2 mb-1"><div className="w-3 h-3 rounded-full bg-blue-500"></div> LOW 0-40%</div>
                <div className="flex items-center gap-2 mb-1"><div className="w-3 h-3 rounded-full bg-amber-500"></div> MEDIUM 41-70%</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-red-500"></div> HIGH 71-100%</div>
              </div>
            )}
          </div>

          <MapContainer 
            center={INDIA_CENTER} 
            zoom={5} 
            scrollWheelZoom={true} 
            className="w-full h-full rounded-2xl"
          >
            <MapController centerObj={mapCenter} />
            <FitBoundsController bounds={dataBounds} />
            <MapEventsHandler onViewportChange={handleViewportChange} />
            
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* ORDER OF LAYERS via separate LayerGroups */}
            
            {/* Heatmap Layer */}
            {activeLayers.has('heatmap') && (
              <LayerGroup>
                {filteredData.filter(d => d.layer === 'availability_heatmap').map(point => {
                  let color = '#3b82f6';
                  if (point.availabilityPercent! > 70) color = '#ef4444';
                  else if (point.availabilityPercent! > 40) color = '#f59e0b';
                  return (
                    <CircleMarker
                      key={point.id}
                      center={[point.latitude, point.longitude]}
                      radius={15}
                      pathOptions={{ color, fillColor: color, fillOpacity: 0.6, stroke: false }}
                      eventHandlers={{ 
                        click: () => { setSelectedFeature(point); setSelectedVessel(null); },
                        dblclick: (e) => handleDoubleClick(point, e, "Heatmap Cell")
                      }}
                    >
                      <Tooltip>
                        <b>HEATMAP CELL</b><br/>
                        Availability: {point.availabilityPercent}%
                      </Tooltip>
                    </CircleMarker>
                  );
                })}
              </LayerGroup>
            )}

            {/* Environment Layer */}
            <LayerGroup>
              {filteredData.filter(d => d.layer === 'environment').map(point => {
                if (point.temperatureC != null && activeLayers.has('temp')) {
                  // Ocean Temperature
                  let color = '#3b82f6'; // < 26
                  if (point.temperatureC >= 26 && point.temperatureC <= 28) color = '#f59e0b'; // 26-28
                  else if (point.temperatureC > 28) color = '#ef4444'; // > 28
                  
                  return (
                    <CircleMarker
                      key={`${point.id}-temp`}
                      center={[point.latitude, point.longitude]}
                      radius={7}
                      pathOptions={{ color, fillColor: color, fillOpacity: 0.8, weight: 2 }}
                      eventHandlers={{ 
                        click: () => { setSelectedFeature(point); setSelectedVessel(null); },
                        dblclick: (e) => handleDoubleClick(point, e, "Ocean Temperature")
                      }}
                    >
                      <Tooltip>
                        <b>OCEAN TEMPERATURE</b><br/>
                        Temperature: {point.temperatureC}°C<br/>
                        Depth: {point.depthM || 'N/A'} m<br/>
                        Wave Height: {point.waveHeightM || 'N/A'} m<br/>
                        Location: {point.latitude.toFixed(2)}° N, {point.longitude.toFixed(2)}° E
                      </Tooltip>
                    </CircleMarker>
                  );
                } else if (point.depthM != null && activeLayers.has('depth')) {
                  // Depth
                  let radius = 5;
                  let classification = 'Shallow';
                  if (point.depthM > 500) { radius = 12; classification = 'Deep'; }
                  else if (point.depthM > 100) { radius = 8; classification = 'Medium'; }
                  
                  return (
                    <CircleMarker
                      key={`${point.id}-depth`}
                      center={[point.latitude, point.longitude]}
                      radius={radius}
                      pathOptions={{ color: '#0ea5e9', fillColor: '#38bdf8', fillOpacity: 0.7, weight: 2 }}
                      eventHandlers={{ 
                        click: () => { setSelectedFeature(point); setSelectedVessel(null); },
                        dblclick: (e) => handleDoubleClick(point, e, "Depth Observation")
                      }}
                    >
                      <Tooltip>
                        <b>DEPTH ({classification})</b><br/>
                        Depth: {point.depthM} m<br/>
                        Temperature: {point.temperatureC || 'N/A'}°C<br/>
                        Wave Height: {point.waveHeightM || 'N/A'} m
                      </Tooltip>
                    </CircleMarker>
                  );
                } else if (point.waveHeightM != null && activeLayers.has('wave')) {
                  // Wave
                  let classification = 'Calm';
                  if (point.waveHeightM > 2) classification = 'High';
                  else if (point.waveHeightM >= 1) classification = 'Moderate';
                  
                  return (
                    <CircleMarker
                      key={`${point.id}-wave`}
                      center={[point.latitude, point.longitude]}
                      radius={6}
                      pathOptions={{ color: '#6366f1', fillColor: '#818cf8', fillOpacity: 0.8, weight: 2 }}
                      eventHandlers={{ 
                        click: () => { setSelectedFeature(point); setSelectedVessel(null); },
                        dblclick: (e) => handleDoubleClick(point, e, "Wave Observation")
                      }}
                    >
                      <Tooltip>
                        <b>WAVE OBSERVATION</b><br/>
                        Wave Height: {point.waveHeightM} m ({classification})
                      </Tooltip>
                    </CircleMarker>
                  );
                }
                return null;
              })}
            </LayerGroup>

            {/* Fishing Zones Layer */}
            {activeLayers.has('zones') && (
              <LayerGroup>
                {filteredData.filter(d => d.layer === 'fishing_zone').map(point => (
                  <CircleMarker
                    key={point.id}
                    center={[point.latitude, point.longitude]}
                    radius={10}
                    pathOptions={{ color: '#10b981', fillColor: '#34d399', fillOpacity: 0.8, weight: 2 }}
                    eventHandlers={{ 
                      click: () => { setSelectedFeature(point); setSelectedVessel(null); },
                      dblclick: (e) => handleDoubleClick(point, e, "Fishing Zone")
                    }}
                  >
                    <Tooltip>
                      <b>{point.name}</b><br/>
                      🐟 Target Species: {point.species || 'Various'}<br/>
                      🌡 Temperature: {point.temperatureC || 'N/A'}°C<br/>
                      📏 Depth: {point.depthM || 'N/A'} m<br/>
                      🌊 Wave Height: {point.waveHeightM || 'N/A'} m<br/>
                      🎣 Fishing Pressure: {point.fishingPressure || 'N/A'}<br/>
                      ⭐ Suitability: {point.suitability || 'N/A'}
                    </Tooltip>
                  </CircleMarker>
                ))}
              </LayerGroup>
            )}

            {/* Species Locations */}
            {activeLayers.has('marine_life') && (
              <LayerGroup>
                {filteredData.filter(d => d.layer === 'marine_life').map(point => (
                  <Marker 
                    key={point.id} 
                    position={[point.latitude, point.longitude]} 
                    icon={fishIcon}
                    eventHandlers={{ 
                      click: () => { setSelectedFeature(point); setSelectedVessel(null); },
                      dblclick: (e) => {
                        e.originalEvent.preventDefault();
                        navigate('/dashboard/researcher/3d-map', {
                          state: {
                            lat: point.latitude,
                            lon: point.longitude,
                            species: {
                              name: point.species || point.name || "Marine Life",
                              depth: point.depthM || point.depth || 50,
                              temp: point.temperatureC || point.temperature || 20,
                              confidence: 90
                            }
                          }
                        });
                      }
                    }}
                  >
                    <Tooltip>
                      <b>{point.species?.toUpperCase() || point.name.toUpperCase()}</b><br/>
                      Availability: {point.availabilityPercent || 'N/A'}%<br/>
                      Temperature: {point.temperatureC || 'N/A'}°C<br/>
                      Depth: {point.depthM || 'N/A'} m<br/>
                      Fishing Pressure: {point.fishingPressure || 'N/A'}<br/>
                      Suitability: {point.suitability || 'N/A'}
                    </Tooltip>
                  </Marker>
                ))}
              </LayerGroup>
            )}

            {/* Ports */}
            {activeLayers.has('ports') && (
              <LayerGroup>
                {filteredData.filter(d => d.layer === 'port').map(point => (
                  <Marker 
                    key={point.id} 
                    position={[point.latitude, point.longitude]} 
                    icon={portIcon}
                    eventHandlers={{ 
                      click: () => { setSelectedFeature(point); setSelectedVessel(null); },
                      dblclick: (e) => {
                        e.originalEvent.preventDefault();
                        navigate('/dashboard/researcher/3d-map', {
                          state: {
                            lat: point.latitude,
                            lon: point.longitude,
                            species: {
                              name: point.name || "Port",
                              depth: 0,
                              temp: 20,
                              confidence: 100
                            }
                          }
                        });
                      }
                    }}
                  >
                    <Tooltip>
                      <b>PORT</b><br/>
                      Name: {point.name}<br/>
                      Coordinates:<br/>
                      {point.latitude.toFixed(4)}° N<br/>
                      {point.longitude.toFixed(4)}° E
                    </Tooltip>
                  </Marker>
                ))}
              </LayerGroup>
            )}

            {/* Vessels Layer (Demo Data) */}
            {activeLayers.has('vessels') && (
              <LayerGroup>
                {Array.from(vessels.values())
                  .filter(vessel => vessel.latitude != null && vessel.longitude != null)
                  .map(vessel => (
                  <Marker 
                    key={vessel.id} 
                    position={[vessel.latitude!, vessel.longitude!]} 
                    icon={getRotatingVesselIcon(vessel)}
                    eventHandlers={{ 
                      click: () => { setSelectedVessel(vessel); setSelectedFeature(null); },
                      dblclick: (e) => {
                        e.originalEvent.preventDefault();
                        navigate('/dashboard/researcher/3d-map', {
                          state: {
                            lat: vessel.latitude!,
                            lon: vessel.longitude!,
                            species: {
                              name: `Vessel: ${vessel.shipType || vessel.id}`,
                              depth: 0,
                              temp: 20,
                              confidence: 100
                            }
                          }
                        });
                      }
                    }}
                  >
                    <Tooltip>
                      <b>DEMO VESSEL</b><br/>
                      ID: {vessel.id}<br/>
                      Speed: {vessel.speed?.toFixed(1) || '0'} knots<br/>
                      Heading: {vessel.heading || 'N/A'}°<br/>
                      Status: {vessel.shipType || 'Unknown'}
                    </Tooltip>
                  </Marker>
                ))}
              </LayerGroup>
            )}

          </MapContainer>

          {/* UNDERWATER 3D LAYER */}
          <div 
            className={`absolute inset-0 transition-opacity duration-[1500ms] ease-in-out ${
              oceanViewMode === 'underwater' || oceanViewMode === 'transitioning-to-globe' ? 'opacity-100 z-[2000]' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            {(oceanViewMode === 'underwater' || oceanViewMode === 'transitioning-to-globe') && selectedFeature && (
              <Ocean3DMapComponent 
                layers={{ 
                  showFish: activeLayers.has('marine_life'), 
                  showVessels: activeLayers.has('vessels'), 
                  showDepth: true 
                }}
                filters={filters}
                targetObservation={selectedFeature}
                onReturnToGlobe={() => setOceanViewMode("transitioning-to-globe")}
                onReturnComplete={() => setOceanViewMode("globe")}
                isReturning={oceanViewMode === 'transitioning-to-globe'}
              />
            )}
          </div>
        </div>

        {/* Floating Right Drawer / Panel */}
        <div className={`absolute right-4 top-4 bottom-4 w-80 transition-all duration-300 transform flex-shrink-0 z-20 shadow-xl ${selectedVessel || selectedFeature ? 'translate-x-0' : 'translate-x-full opacity-0 pointer-events-none'}`}>
          <div className="h-full bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
             {selectedVessel ? (
                <VesselDetailsPanel vessel={selectedVessel} onClose={() => setSelectedVessel(null)} />
             ) : (
                <MarineDetailsPanel 
                  feature={selectedFeature} 
                  onClose={() => setSelectedFeature(null)} 
                  onZoom={zoomToObservation}
                />
             )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default LiveMarineMap;
