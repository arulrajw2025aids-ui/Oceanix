import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  LineChart, Line, ScatterChart, Scatter, ZAxis, Cell
} from 'recharts';
import { 
  Activity, AlertTriangle, BrainCircuit, RefreshCw, DownloadCloud,
  Search, Filter, Map as MapIcon, Clock, ArrowRight, Fish, Thermometer, Droplet, 
  Navigation, Crosshair, MapPin, Zap
} from 'lucide-react';
import axios from 'axios';
import { migrationData as migrationDataRaw } from '../../data/migrationData';

// Fix leaflet icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Create custom markers
const createMarkerIcon = (color: string) => {
  return new L.DivIcon({
    className: 'custom-marker',
    html: `<div style="background-color: ${color}; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 4px rgba(0,0,0,0.4);"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8]
  });
};

const iconNormal = createMarkerIcon('#10b981'); // Emerald
const iconActivity = createMarkerIcon('#f59e0b'); // Amber
const iconAnomaly = createMarkerIcon('#ef4444'); // Red
const iconDestination = createMarkerIcon('#3b82f6'); // Blue

// Helper for map bounds
function MapUpdater({ start, end }: { start: [number, number], end: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    if (start && end) {
      const bounds = L.latLngBounds([start, end]);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 8 });
    }
  }, [start, end, map]);
  
  useEffect(() => {
    const handleResize = () => map.invalidateSize();
    window.addEventListener('resize', handleResize);
    // Also trigger on mount just in case container changed size during render
    setTimeout(handleResize, 100);
    return () => window.removeEventListener('resize', handleResize);
  }, [map]);
  return null;
}

export interface MigrationRecord {
  id: string;
  commonName: string;
  scientificName: string;
  family: string;
  habitat: string;
  region: string;
  migrationType: string;
  migrationDistanceKm: number;
  currentLatitude: number;
  currentLongitude: number;
  destinationLatitude: number;
  destinationLongitude: number;
  averageSpeedKmPerDay: number;
  peakMigrationMonth: number;
  season: string;
  populationTrend: string;
  confidence: number;
  waterTemperature: number;
  depth: number;
  salinity: number;
  currentDirection: string;
  status: string;
}

export default function MigrationAnalytics() {
  const navigate = useNavigate();

  const handleDoubleClick = (lat: number, lon: number, name: string) => {
    navigate('/dashboard/researcher/3d-map', {
      state: {
        lat, lon,
        species: {
          name, depth: 50, temp: 20, confidence: 95
        }
      }
    });
  };
  const [data, setData] = useState<MigrationRecord[]>(migrationDataRaw);
  const [filteredData, setFilteredData] = useState<MigrationRecord[]>(migrationDataRaw);
  
  // Selections
  const [selectedSpeciesId, setSelectedSpeciesId] = useState<string>(data[0].id);
  const selectedSpecies = useMemo(() => data.find(s => s.id === selectedSpeciesId) || data[0], [data, selectedSpeciesId]);
  
  // AI State
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRegion, setFilterRegion] = useState('All');
  const [filterFamily, setFilterFamily] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleTimeString());
  const [tablePage, setTablePage] = useState(1);

  // Apply Filters
  useEffect(() => {
    let result = data;
    if (searchTerm) {
      result = result.filter(s => 
        s.commonName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        s.scientificName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (filterRegion !== 'All') result = result.filter(s => s.region === filterRegion);
    if (filterFamily !== 'All') result = result.filter(s => s.family === filterFamily);
    if (filterStatus !== 'All') result = result.filter(s => s.status === filterStatus);
    
    setFilteredData(result);
    setTablePage(1); // reset pagination
  }, [data, searchTerm, filterRegion, filterFamily, filterStatus]);

  // Derived Options
  const regions = ['All', ...Array.from(new Set(data.map(d => d.region)))];
  const families = ['All', ...Array.from(new Set(data.map(d => d.family)))];
  const statuses = ['All', ...Array.from(new Set(data.map(d => d.status)))];

  // Derived KPIs
  const totalSpecies = data.length;
  const migratingCount = filteredData.length;
  const avgDistance = useMemo(() => filteredData.reduce((acc, d) => acc + d.migrationDistanceKm, 0) / (filteredData.length || 1), [filteredData]);
  const avgConfidence = useMemo(() => filteredData.reduce((acc, d) => acc + d.confidence, 0) / (filteredData.length || 1), [filteredData]);

  // Heatmap Data Generation
  const heatmapData = useMemo(() => {
    return filteredData.slice(0, 50).map(s => {
      const row: any = { name: s.commonName };
      for (let m = 1; m <= 12; m++) {
        // Mock a normal distribution around peak month
        let dist = Math.abs(m - s.peakMigrationMonth);
        if (dist > 6) dist = 12 - dist;
        let activity = 100 - (dist * 20) + (Math.random() * 10 - 5);
        row[`month_${m}`] = Math.max(0, Math.min(100, activity));
      }
      return row;
    });
  }, [filteredData]);

  // Chart Data
  const distanceChartData = useMemo(() => filteredData.slice(0, 20).map(d => ({ name: d.commonName, distance: d.migrationDistanceKm })), [filteredData]);
  const envChartData = useMemo(() => filteredData.slice(0, 20).map(d => ({ name: d.commonName, temp: d.waterTemperature, salinity: d.salinity, depth: d.depth })), [filteredData]);

  // Handlers
  const handleRefresh = () => {
    // In a real app, re-fetch data. Here we just update timestamp and maybe slightly perturb data
    setLastUpdated(new Date().toLocaleTimeString());
    setAiAnalysis(null);
    setAiError(null);
  };

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + Object.keys(filteredData[0]).join(",") + "\n"
      + filteredData.map(e => Object.values(e).join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "migration_analytics.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const runAiAnalysis = async () => {
    if (!selectedSpecies) return;
    setIsAiLoading(true);
    setAiError(null);
    try {
      const payload = {
        species: selectedSpecies.commonName,
        currentLocation: `${selectedSpecies.currentLatitude}, ${selectedSpecies.currentLongitude}`,
        destination: `${selectedSpecies.destinationLatitude}, ${selectedSpecies.destinationLongitude}`,
        distance: selectedSpecies.migrationDistanceKm,
        speed: selectedSpecies.averageSpeedKmPerDay,
        temperature: selectedSpecies.waterTemperature,
        depth: selectedSpecies.depth,
        salinity: selectedSpecies.salinity,
        currentDirection: selectedSpecies.currentDirection,
        peakMonth: selectedSpecies.peakMigrationMonth,
        populationTrend: selectedSpecies.populationTrend
      };
      
      const response = await axios.post('/api/v1/migration/analyze', payload);
      setAiAnalysis(response.data);
    } catch (err: any) {
      console.error(err);
      setAiError("AI analysis temporarily unavailable. Showing statistical migration analysis.");
    } finally {
      setIsAiLoading(false);
    }
  };

  // If selected species changes, reset AI
  useEffect(() => {
    setAiAnalysis(null);
    setAiError(null);
  }, [selectedSpeciesId]);

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-10">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Navigation className="w-6 h-6 text-blue-600" />
            Fish Migration Analytics
          </h1>
          <p className="text-slate-500 text-sm mt-1">AI-powered analysis of fish migration patterns, routes, seasonal movement, and environmental factors.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="text-xs text-slate-400 font-medium bg-white px-3 py-2 rounded-xl shadow-sm border border-slate-200">
            Last Updated: {lastUpdated}
          </div>
          <button onClick={handleRefresh} className="bg-white hover:bg-slate-50 text-slate-700 px-3 py-2 rounded-xl text-sm font-medium transition-colors shadow-sm border border-slate-200 flex items-center gap-2">
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
          <button onClick={runAiAnalysis} disabled={isAiLoading} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors shadow-sm flex items-center gap-2">
            <BrainCircuit className="w-4 h-4" /> AI Analysis
          </button>
          <button onClick={handleExport} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors shadow-sm flex items-center gap-2">
            <DownloadCloud className="w-4 h-4" /> Export Report
          </button>
        </div>
      </div>

      {/* Data Source Label */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex gap-3 items-center">
        <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
        <p className="text-xs text-amber-800 font-medium">
          Migration analytics shown using Oceanix research/demo dataset. AI-generated interpretations are analytical assistance and should not be treated as verified scientific observations.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="bg-blue-50 p-2 rounded-lg"><Fish className="w-5 h-5 text-blue-500" /></div>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-800">{totalSpecies}</p>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">Total Species</h3>
          </div>
        </div>
        
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="bg-emerald-50 p-2 rounded-lg"><Activity className="w-5 h-5 text-emerald-500" /></div>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-800">{migratingCount}</p>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">Filtered / Active Routes</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="bg-purple-50 p-2 rounded-lg"><MapIcon className="w-5 h-5 text-purple-500" /></div>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-800">{avgDistance.toFixed(0)} km</p>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">Avg Migration Distance</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="bg-indigo-50 p-2 rounded-lg"><BrainCircuit className="w-5 h-5 text-indigo-500" /></div>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-800">{avgConfidence.toFixed(1)}%</p>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">Avg AI Confidence</h3>
          </div>
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Map & Analysis */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Filters & Selector */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4">
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 mb-1">Select Species</label>
                  <select 
                    value={selectedSpeciesId}
                    onChange={(e) => setSelectedSpeciesId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium"
                  >
                    {filteredData.map(s => <option key={s.id} value={s.id}>{s.commonName} ({s.scientificName})</option>)}
                  </select>
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Filter Region</label>
                  <select value={filterRegion} onChange={(e) => setFilterRegion(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none">
                    {regions.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Status</label>
                  <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none">
                    {statuses.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
             </div>
          </div>

          {/* Map */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[500px] relative">
            <div className="absolute top-4 left-4 z-[400] bg-white/95 backdrop-blur-sm p-3 rounded-xl shadow-lg border border-slate-200">
              <h3 className="text-xs font-bold text-slate-800 mb-2">Map Legend</h3>
              <div className="space-y-1 text-[10px] font-medium text-slate-600">
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-emerald-500"></div> Normal Activity</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-amber-500"></div> Watch</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-red-500"></div> Anomaly</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-500"></div> Destination</div>
              </div>
            </div>

            <MapContainer 
              center={[selectedSpecies.currentLatitude, selectedSpecies.currentLongitude]} 
              zoom={4} 
              scrollWheelZoom={true}
              className="w-full h-full flex-1 z-0"
              style={{ height: '100%', minHeight: '500px', width: '100%' }}
            >
              <MapUpdater 
                start={[selectedSpecies.currentLatitude, selectedSpecies.currentLongitude]} 
                end={[selectedSpecies.destinationLatitude, selectedSpecies.destinationLongitude]} 
              />
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              
              {/* Show selected species explicitly */}
              <Marker 
                position={[selectedSpecies.currentLatitude, selectedSpecies.currentLongitude]}
                icon={selectedSpecies.status === 'Anomaly' ? iconAnomaly : selectedSpecies.status === 'Watch' ? iconActivity : iconNormal}
                eventHandlers={{
                  dblclick: (e) => {
                    e.originalEvent.preventDefault();
                    handleDoubleClick(selectedSpecies.currentLatitude, selectedSpecies.currentLongitude, selectedSpecies.commonName);
                  }
                }}
              >
                <Popup>
                  <div className="font-sans">
                    <h4 className="font-bold text-slate-800">{selectedSpecies.commonName}</h4>
                    <p className="text-xs text-slate-600 mb-2">Current Location</p>
                    <div className="text-[10px] space-y-1">
                      <p>Distance: {selectedSpecies.migrationDistanceKm} km</p>
                      <p>Speed: {selectedSpecies.averageSpeedKmPerDay} km/day</p>
                      <p>Temp: {selectedSpecies.waterTemperature}°C</p>
                    </div>
                  </div>
                </Popup>
              </Marker>
              
              <Marker 
                position={[selectedSpecies.destinationLatitude, selectedSpecies.destinationLongitude]}
                icon={iconDestination}
                eventHandlers={{
                  dblclick: (e) => {
                    e.originalEvent.preventDefault();
                    handleDoubleClick(selectedSpecies.destinationLatitude, selectedSpecies.destinationLongitude, selectedSpecies.commonName + ' Destination');
                  }
                }}
              >
                <Popup>
                  <div className="font-sans">
                    <h4 className="font-bold text-slate-800">{selectedSpecies.commonName} Destination</h4>
                    <p className="text-[10px]">Peak Month: {selectedSpecies.peakMigrationMonth}</p>
                  </div>
                </Popup>
              </Marker>

              <Polyline 
                positions={[
                  [selectedSpecies.currentLatitude, selectedSpecies.currentLongitude],
                  [selectedSpecies.destinationLatitude, selectedSpecies.destinationLongitude]
                ]} 
                color={selectedSpecies.status === 'Anomaly' ? '#ef4444' : '#3b82f6'} 
                weight={3} 
                dashArray="10, 10" 
                opacity={0.8}
              />
            </MapContainer>
          </div>

          {/* Migration Analytics Charts */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <BarChart2Icon className="w-5 h-5 text-blue-500" /> Migration Distance Analysis
            </h2>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distanceChartData} margin={{ top: 10, right: 10, left: -20, bottom: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px' }} />
                  <Bar dataKey="distance" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Environmental Correlation Chart */}
           <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Thermometer className="w-5 h-5 text-amber-500" /> Environmental Correlation
            </h2>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={envChartData} margin={{ top: 10, right: 10, left: -20, bottom: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="left" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px' }} />
                  <Line yAxisId="left" type="monotone" dataKey="temp" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} name="Temp (°C)" />
                  <Line yAxisId="right" type="monotone" dataKey="salinity" stroke="#0ea5e9" strokeWidth={2} dot={{ r: 3 }} name="Salinity (PSU)" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

        {/* Right Column: AI Analysis & Details */}
        <div className="space-y-6">
          
          {/* AI Intelligence Card */}
          <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 rounded-2xl p-6 shadow-lg border border-indigo-800 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <BrainCircuit className="w-32 h-32" />
            </div>
            
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4 border-b border-indigo-500/30 pb-3">
                <BrainCircuit className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-indigo-100 uppercase tracking-wider text-xs">AI Migration Intelligence</h3>
              </div>
              
              <h2 className="text-xl font-bold text-white mb-2">{selectedSpecies.commonName}</h2>
              <div className="inline-flex items-center gap-2 bg-indigo-500/20 text-indigo-200 px-3 py-1 rounded-full text-xs font-medium mb-5 border border-indigo-500/30">
                Confidence Level: {selectedSpecies.confidence}%
              </div>

              {isAiLoading ? (
                <div className="py-10 flex flex-col items-center justify-center space-y-4">
                   <div className="w-8 h-8 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
                   <p className="text-indigo-200 text-sm font-medium animate-pulse">Analyzing migration patterns...</p>
                </div>
              ) : aiError ? (
                <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-xl mb-4">
                  <p className="text-sm text-red-300 font-medium">{aiError}</p>
                </div>
              ) : aiAnalysis ? (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-indigo-300 uppercase mb-1">Migration Pattern</h4>
                    <p className="text-sm text-slate-200 leading-relaxed">{aiAnalysis.migrationPattern}</p>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-indigo-300 uppercase mb-1">Environmental Factors</h4>
                    <ul className="list-disc list-inside text-sm text-slate-200">
                      {aiAnalysis.environmentalFactors?.map((f: string, i: number) => <li key={i}>{f}</li>)}
                    </ul>
                  </div>
                  <div className="bg-white/5 p-3 rounded-lg border border-white/10">
                    <h4 className="text-xs font-bold text-amber-300 uppercase mb-1">Research Recommendation</h4>
                    <p className="text-sm text-slate-200 leading-relaxed italic">{aiAnalysis.researchRecommendation}</p>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-xs text-slate-400">AI Confidence</span>
                    <span className="text-sm font-bold text-emerald-400">{aiAnalysis.confidence * 100}%</span>
                  </div>
                </div>
              ) : (
                <div className="py-6 flex flex-col items-center justify-center text-center opacity-70">
                   <BrainCircuit className="w-10 h-10 text-indigo-400 mb-3" />
                   <p className="text-sm text-indigo-200">Click Analyze to generate Groq AI insights for {selectedSpecies.commonName}.</p>
                </div>
              )}
            </div>
          </div>

          {/* Species Details Panel */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Fish className="w-5 h-5 text-blue-500" /> Species Details
            </h3>
            
            <div className="space-y-4">
              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-400">Scientific Name</span>
                <span className="text-sm font-medium text-slate-800 italic">{selectedSpecies.scientificName}</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="block text-[10px] uppercase font-bold text-slate-400">Family</span>
                  <span className="text-sm font-medium text-slate-800">{selectedSpecies.family}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase font-bold text-slate-400">Habitat</span>
                  <span className="text-sm font-medium text-slate-800">{selectedSpecies.habitat}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase font-bold text-slate-400">Season</span>
                  <span className="text-sm font-medium text-slate-800">{selectedSpecies.season}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase font-bold text-slate-400">Status</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${selectedSpecies.status === 'Anomaly' ? 'bg-red-100 text-red-700' : selectedSpecies.status === 'Watch' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                    {selectedSpecies.status}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100">
                <span className="block text-[10px] uppercase font-bold text-slate-400 mb-2">Environment</span>
                <div className="flex gap-4">
                  <div className="flex items-center gap-1.5 text-sm font-medium text-slate-700"><Thermometer className="w-4 h-4 text-amber-500"/> {selectedSpecies.waterTemperature}°C</div>
                  <div className="flex items-center gap-1.5 text-sm font-medium text-slate-700"><Droplet className="w-4 h-4 text-blue-500"/> {selectedSpecies.salinity} PSU</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Heatmap Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 overflow-hidden">
        <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-indigo-500" /> Seasonal Migration Heatmap
        </h2>
        <div className="overflow-x-auto pb-4">
          <div className="min-w-[800px]">
             {/* Heatmap Header */}
             <div className="flex text-[10px] font-bold text-slate-500 uppercase mb-2">
               <div className="w-40 shrink-0">Species</div>
               {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map(m => (
                 <div key={m} className="flex-1 text-center">{m}</div>
               ))}
             </div>
             
             {/* Heatmap Body */}
             <div className="space-y-1 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
               {heatmapData.map((row: any, i: number) => (
                 <div key={i} className="flex items-center text-xs group">
                   <div className="w-40 shrink-0 font-medium text-slate-700 truncate pr-2" title={row.name}>{row.name}</div>
                   {[1,2,3,4,5,6,7,8,9,10,11,12].map(m => {
                     const val = row[`month_${m}`];
                     let bg = 'bg-slate-50';
                     if (val > 80) bg = 'bg-red-500';
                     else if (val > 60) bg = 'bg-orange-500';
                     else if (val > 40) bg = 'bg-amber-400';
                     else if (val > 20) bg = 'bg-emerald-400';
                     else if (val > 0) bg = 'bg-emerald-200';

                     return (
                       <div key={m} className="flex-1 px-0.5">
                         <div 
                          className={`h-6 rounded-sm w-full ${bg} opacity-80 group-hover:opacity-100 transition-opacity cursor-pointer`}
                          title={`${row.name} - Month ${m}: Activity ${val.toFixed(0)}`}
                         ></div>
                       </div>
                     )
                   })}
                 </div>
               ))}
             </div>
          </div>
        </div>
      </div>

      {/* Top Migration Routes Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-4">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-emerald-500" /> Top Migration Routes
          </h2>
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 w-full md:w-64">
            <Search className="w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search in table..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent border-none outline-none text-sm w-full" 
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="text-[10px] uppercase font-bold text-slate-500 bg-slate-50">
              <tr>
                <th className="p-3 rounded-l-lg">Species</th>
                <th className="p-3">Distance</th>
                <th className="p-3">Speed (km/d)</th>
                <th className="p-3">Peak Season</th>
                <th className="p-3">Status</th>
                <th className="p-3 rounded-r-lg text-right">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredData.slice((tablePage - 1) * 10, tablePage * 10).map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => setSelectedSpeciesId(row.id)}>
                  <td className="p-3 font-medium text-slate-800">{row.commonName}</td>
                  <td className="p-3 text-slate-600">{row.migrationDistanceKm.toFixed(0)} km</td>
                  <td className="p-3 text-slate-600">{row.averageSpeedKmPerDay.toFixed(1)}</td>
                  <td className="p-3 text-slate-600">{row.season}</td>
                  <td className="p-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${row.status === 'Anomaly' ? 'bg-red-100 text-red-700' : row.status === 'Watch' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                      {row.status}
                    </span>
                  </td>
                  <td className="p-3 text-right font-semibold text-blue-600">{row.confidence}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="flex items-center justify-between mt-4 border-t border-slate-100 pt-4">
          <span className="text-xs text-slate-500">Showing {(tablePage - 1) * 10 + 1} to {Math.min(tablePage * 10, filteredData.length)} of {filteredData.length} entries</span>
          <div className="flex gap-1">
            <button 
              disabled={tablePage === 1} 
              onClick={() => setTablePage(p => p - 1)}
              className="px-3 py-1 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-100 disabled:opacity-50"
            >
              Prev
            </button>
            <button 
              disabled={tablePage * 10 >= filteredData.length} 
              onClick={() => setTablePage(p => p + 1)}
              className="px-3 py-1 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-100 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}

function BarChart2Icon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="18" x2="18" y1="20" y2="10" />
      <line x1="12" x2="12" y1="20" y2="4" />
      <line x1="6" x2="6" y1="20" y2="14" />
    </svg>
  )
}
