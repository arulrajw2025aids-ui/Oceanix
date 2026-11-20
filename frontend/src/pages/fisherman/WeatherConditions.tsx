import { useState, useEffect, useMemo, useRef } from 'react';
import { 
  CloudLightning, 
  Wind, 
  Activity, 
  CloudRain, 
  Thermometer, 
  Navigation,
  Droplets,
  BrainCircuit,
  Sun,
  Compass,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Info,
  MapPin,
  Clock
} from 'lucide-react';
import { marineDataService } from '../../services/marineDataService';
import type { MarineDataPoint } from '../../types/marine';

const WeatherConditions = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  
  const [ports, setPorts] = useState<MarineDataPoint[]>([]);
  const [selectedPortId, setSelectedPortId] = useState<string>('');

  // Initial Data Load (Ports)
  useEffect(() => {
    const loadPorts = async () => {
      try {
        await marineDataService.loadMarineData();
        const p = marineDataService.getPorts();
        setPorts(p);
        if (p.length > 0) {
          const defaultPort = p.find(port => port.name.toLowerCase().includes('chennai')) || p[0];
          setSelectedPortId(defaultPort.id);
        }
      } catch (err) {
        console.error("Failed to load marine ports", err);
      }
    };
    loadPorts();
  }, []);

  const selectedPort = useMemo(() => {
    return ports.find(p => p.id === selectedPortId) || null;
  }, [ports, selectedPortId]);

  // Fetch Weather Forecast
  const fetchWeather = async () => {
    if (!selectedPort) return;
    
    try {
      setLoading(true);
      
      // Calculate contextual metrics for Groq AI
      const allZones = marineDataService.getFishingZones();
      const nearbyZones = allZones.filter(z => {
        // Rough bounding box for "nearby" zones
        return Math.abs(z.latitude - selectedPort.latitude) < 2 && Math.abs(z.longitude - selectedPort.longitude) < 2;
      });
      
      const avgAvailability = nearbyZones.length ? 
        Math.round(nearbyZones.reduce((acc, z) => acc + (z.availabilityPercent || 0), 0) / nearbyZones.length) : 50;
      
      // Active boats are mocked based on availability for context
      const activeBoats = Math.round(avgAvailability / 2);
      
      const params = new URLSearchParams({
        lat: selectedPort.latitude.toString(),
        lon: selectedPort.longitude.toString(),
        locationName: selectedPort.name,
        fishAvailability: avgAvailability.toString(),
        fishingPressure: avgAvailability > 70 ? 'HIGH' : 'MEDIUM',
        activeBoats: activeBoats.toString()
      });

      const res = await fetch(`http://localhost:8000/api/environment/weather-forecast?${params}`);
      
      if (res.ok) {
        const json = await res.json();
        setData(json);
        setLastUpdated(new Date());
        setError(null);
      } else {
        setError("Failed to fetch weather data from server.");
      }
    } catch (err) {
      console.error("Failed to fetch weather", err);
      setError("Network error fetching weather data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather();
    
    // Auto-refresh every 5 minutes
    const interval = setInterval(() => {
      fetchWeather();
    }, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [selectedPort]);

  if (!selectedPort) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <RefreshCw className="w-8 h-8 text-primary animate-spin mb-4" />
        <p className="text-muted font-medium">Initializing location data...</p>
      </div>
    );
  }

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <RefreshCw className="w-8 h-8 text-primary animate-spin mb-4" />
        <p className="text-muted font-medium">Fetching real-time marine data & running Groq AI models...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <AlertTriangle className="w-8 h-8 text-rose-500 mb-4" />
        <p className="text-rose-600 font-bold">{error || "Failed to load data"}</p>
      </div>
    );
  }

  // Fallback structure in case it's completely missing
  const aiSafety = data.ai_safety || {
    status: 'UNKNOWN',
    confidence: 0,
    riskLevel: 'UNKNOWN',
    summary: 'AI Data Unavailable',
    reasons: [],
    recommendations: []
  };
  
  const currentMarine = data.marine?.current || {};
  const currentWeather = data.weather?.current || {};
  const dailyWeather = data.weather?.daily || {};

  // Formatter for days
  const getDayName = (dateStr: string, index: number) => {
    if (index === 0) return 'TODAY';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  };

  // Weather code to icon
  const getWeatherIcon = (code: number) => {
    if (code <= 3) return <Sun className="w-5 h-5 text-amber-500" />;
    if (code >= 51 && code <= 67) return <CloudRain className="w-5 h-5 text-sky-500" />;
    return <CloudLightning className="w-5 h-5 text-slate-500" />;
  };

  // Determine Daily Safety (Deterministic)
  const getDailySafety = (code: number, maxT: number) => {
    if (code >= 95 || maxT > 40) return { label: 'UNSAFE', color: 'text-rose-500' };
    if (code >= 51) return { label: 'CAUTION', color: 'text-amber-500' };
    return { label: 'SAFE', color: 'text-emerald-500' };
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-8">
      
      {/* Header & Location Selector */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-primary">Marine Weather & Ocean Intelligence</h1>
          <p className="text-muted text-sm mt-1">Real-time environmental data + AI fishing safety analysis</p>
        </div>
        
        <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-xl border border-slate-100">
          <MapPin className="w-5 h-5 text-accent ml-2" />
          <select 
            className="bg-transparent font-bold text-slate-700 outline-none pr-4 cursor-pointer"
            value={selectedPortId}
            onChange={(e) => setSelectedPortId(e.target.value)}
          >
            {ports.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Real-time Metrics Grid */}
        <div className="col-span-1 lg:col-span-3 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
            <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-accent" /> Live Conditions
            </h2>
            {loading && <RefreshCw className="w-4 h-4 text-accent animate-spin" />}
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 p-6 gap-y-8 gap-x-4">
            <div className="space-y-1">
              <p className="text-sm text-slate-500 flex items-center gap-1"><Thermometer className="w-4 h-4"/> Temperature</p>
              <p className="text-2xl font-black text-slate-800">{currentWeather.temperature_2m ?? '--'}°C</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm text-slate-500 flex items-center gap-1"><Droplets className="w-4 h-4"/> Rain</p>
              <p className="text-2xl font-black text-slate-800">{currentWeather.precipitation ?? '0'} mm</p>
            </div>

            <div className="space-y-1">
              <p className="text-sm text-slate-500 flex items-center gap-1"><Wind className="w-4 h-4"/> Wind</p>
              <p className="text-2xl font-black text-slate-800">{currentWeather.wind_speed_10m ?? '--'} km/h</p>
            </div>

            <div className="space-y-1">
              <p className="text-sm text-slate-500 flex items-center gap-1"><Activity className="w-4 h-4"/> Wave</p>
              <p className="text-2xl font-black text-slate-800">{currentMarine.wave_height ?? '--'} m</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm text-slate-500 flex items-center gap-1"><Navigation className="w-4 h-4"/> Current</p>
              <p className="text-2xl font-black text-slate-800">{currentMarine.ocean_current_velocity ?? '--'} km/h</p>
            </div>
          </div>
        </div>

        {/* Safety Card (Powered by Groq AI) */}
        <div className={`col-span-1 lg:col-span-2 rounded-2xl text-white shadow-md flex flex-col overflow-hidden relative ${
          aiSafety.status === 'SAFE' ? 'bg-gradient-to-br from-emerald-600 to-emerald-800' : 
          aiSafety.status === 'CAUTION' ? 'bg-gradient-to-br from-amber-500 to-amber-700' : 
          'bg-gradient-to-br from-rose-600 to-rose-800'
        }`}>
          
          <div className="p-6 pb-4 border-b border-white/10 flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3">
                <BrainCircuit className="w-6 h-6 text-white/80" />
                <h3 className="text-sm font-bold tracking-widest text-white/80 uppercase">AI FISHING SAFETY</h3>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <span className="text-3xl font-black tracking-tight">{aiSafety.status || 'UNKNOWN'}</span>
                {aiSafety.summary?.includes('Fallback') && (
                  <span className="bg-white/20 px-2 py-1 rounded text-xs font-bold flex items-center gap-1">
                    <Info className="w-3 h-3"/> FALLBACK MODE
                  </span>
                )}
              </div>
            </div>
            
            <div className="flex gap-4 text-right">
              <div>
                <p className="text-xs text-white/70 font-bold uppercase">Confidence</p>
                <p className="text-xl font-bold">{aiSafety.confidence}%</p>
              </div>
              <div>
                <p className="text-xs text-white/70 font-bold uppercase">Risk Level</p>
                <p className="text-xl font-bold">{aiSafety.riskLevel}</p>
              </div>
            </div>
          </div>
          
          <div className="p-6 flex flex-col gap-6">
            <p className="text-lg text-white/90 font-medium leading-relaxed">
              "{aiSafety.summary}"
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-white/70 uppercase tracking-wider">Why?</h4>
                <ul className="space-y-2">
                  {aiSafety.reasons?.map((reason: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-white/90">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-white/70" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-white/70 uppercase tracking-wider">Recommendations</h4>
                <ul className="space-y-2">
                  {aiSafety.recommendations?.map((rec: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-white/90">
                      <div className="w-1.5 h-1.5 rounded-full bg-white/70 shrink-0 mt-1.5" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          
          <div className="bg-black/20 p-3 px-6 flex justify-between items-center mt-auto">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-bold text-white/80">LIVE</span>
            </div>
            {lastUpdated && (
              <span className="text-xs text-white/60 flex items-center gap-1">
                <Clock className="w-3 h-3"/> Last AI Analysis: {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>

        {/* 7-Day Forecast */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
            <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">7-Day Fishing Outlook</h2>
          </div>
          <div className="p-1 flex flex-col flex-1">
            {dailyWeather.time?.map((dateStr: string, i: number) => {
              const maxT = dailyWeather.temperature_2m_max[i];
              const minT = dailyWeather.temperature_2m_min[i];
              const code = dailyWeather.weather_code[i];
              const safety = getDailySafety(code, maxT);
              
              return (
                <div key={i} className="flex items-center justify-between p-4 hover:bg-slate-50 border-b border-slate-50 last:border-0">
                  <div className="flex flex-col w-16">
                    <span className="font-bold text-slate-700 text-sm">{getDayName(dateStr, i)}</span>
                    <span className="text-xs text-slate-500">{Math.round(maxT)}° / {Math.round(minT)}°</span>
                  </div>
                  
                  <div className="flex items-center justify-center p-2 rounded-full bg-slate-100">
                    {getWeatherIcon(code)}
                  </div>
                  
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Fishing</span>
                    <span className={`text-sm font-black ${safety.color}`}>{safety.label}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};

export default WeatherConditions;
