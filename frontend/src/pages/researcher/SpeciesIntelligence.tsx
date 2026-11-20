import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { 
  Activity, 
  Scale, 
  Ruler, 
  Tag, 
  TrendingDown, 
  TrendingUp,
  MapPin,
  Clock
} from 'lucide-react';
import { speciesData } from '../../data/speciesData';

const SpeciesIntelligence = () => {
  const [activeSpeciesName, setActiveSpeciesName] = useState(speciesData[0].commonName);
  const activeSpecies = speciesData.find(s => s.commonName === activeSpeciesName) || speciesData[0];
  const navigate = useNavigate();

  const handleOpen3DExplorer = () => {
    navigate('/dashboard/researcher/3d-map', { 
      state: { 
        species: {
          name: activeSpecies.commonName,
          scientific_name: activeSpecies.scientificName,
          family: activeSpecies.family,
          typical_habitat: activeSpecies.habitat,
          temperature_range: activeSpecies.temperatureRange,
          depth: activeSpecies.depthRange,
          conservation_status: activeSpecies.conservationStatus,
          latitude: activeSpecies.latitude,
          longitude: activeSpecies.longitude,
          confidence_score: 95
        }, 
        triggerExplorer: true 
      } 
    });
  };

  const sizeTrendData = useMemo(() => {
    const baseWeightStr = activeSpecies.averageWeight.replace(/[^0-9]/g, '');
    const baseWeight = parseInt(baseWeightStr) || 50;
    
    let trendData = [];
    let currentW = baseWeight * (activeSpecies.populationTrend === 'Decreasing' ? 1.4 : 1.1); 
    
    for (const year of [1990, 2000, 2010, 2024]) {
      trendData.push({
        year: year.toString(),
        weight: Math.round(currentW)
      });
      currentW = currentW * (activeSpecies.populationTrend === 'Decreasing' ? 0.88 : 0.96);
    }
    return trendData;
  }, [activeSpecies]);

  const telemetryPings = useMemo(() => {
    const initials = activeSpecies.commonName.split(' ').map(n => n[0]).join('').substring(0, 3).toUpperCase();
    const depthMatch = activeSpecies.depthRange.match(/(\d+)-(\d+)/);
    const tempMatch = activeSpecies.temperatureRange.match(/(\d+)-(\d+)/);
    
    const minD = depthMatch ? parseInt(depthMatch[1]) : 0;
    const maxD = depthMatch ? parseInt(depthMatch[2]) : 500;
    const minT = tempMatch ? parseInt(tempMatch[1]) : 5;
    const maxT = tempMatch ? parseInt(tempMatch[2]) : 25;
    
    const pings = [];
    const times = ['2 mins ago', '14 mins ago', '42 mins ago', '1 hr ago', '2 hrs ago'];
    
    for (let i = 0; i < 5; i++) {
      const depth = Math.floor(minD + Math.random() * (maxD - minD + 1));
      const temp = (minT + Math.random() * (maxT - minT)).toFixed(1);
      const latNum = activeSpecies.latitude + (Math.random() - 0.5);
      const lonNum = activeSpecies.longitude + (Math.random() - 0.5);
      
      let status = 'normal';
      if (depth < minD + (maxD - minD) * 0.15) status = 'surface';
      if (depth > maxD - (maxD - minD) * 0.15) status = 'deep';
      
      pings.push({
        id: `TAG-${initials}-${Math.floor(Math.random() * 900) + 100}`,
        depth: `${depth}m`,
        temp: `${temp}°C`,
        loc: `${latNum >= 0 ? latNum.toFixed(1) + '°N' : (-latNum).toFixed(1) + '°S'}, ${lonNum >= 0 ? lonNum.toFixed(1) + '°E' : (-lonNum).toFixed(1) + '°W'}`,
        time: times[i],
        status
      });
    }
    return pings;
  }, [activeSpecies]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header & Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">Species Biometrics & Tracking</h1>
          <p className="text-muted text-sm mt-1">Population health, size trends, and telemetry data</p>
        </div>
        <div className="flex gap-2 max-w-sm w-full">
          <select 
            value={activeSpeciesName}
            onChange={(e) => setActiveSpeciesName(e.target.value)}
            className="w-full bg-white border border-slate-200 text-slate-800 rounded-xl px-4 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium shadow-sm"
          >
            {speciesData.map(species => (
              <option key={species.id} value={species.commonName}>
                {species.commonName}
              </option>
            ))}
          </select>
          <button 
            onClick={handleOpen3DExplorer}
            className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-4 rounded-xl transition-colors shadow-sm whitespace-nowrap text-sm"
          >
            View 3D Model
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Core Biometrics */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-50 p-2 rounded-lg"><Activity className="w-5 h-5 text-blue-600" /></div>
            <span className={`text-xs font-bold px-2 py-1 rounded-md ${
              activeSpecies.conservationStatus === 'Least Concern' ? 'bg-emerald-100 text-emerald-700' :
              activeSpecies.conservationStatus === 'Near Threatened' ? 'bg-yellow-100 text-yellow-700' :
              activeSpecies.conservationStatus === 'Vulnerable' ? 'bg-amber-100 text-amber-700' :
              'bg-red-100 text-red-700'
            }`}>
              {activeSpecies.conservationStatus}
            </span>
          </div>
          <div>
            <h3 className="text-sm font-bold text-muted uppercase">Abundance</h3>
            <p className="text-2xl font-bold text-text mt-1">{activeSpecies.abundance.toLocaleString()}</p>
            <p className={`text-sm font-medium flex items-center gap-1 mt-1 ${
              activeSpecies.populationTrend === 'Increasing' ? 'text-emerald-500' :
              activeSpecies.populationTrend === 'Decreasing' ? 'text-red-500' : 'text-slate-500'
            }`}>
              {activeSpecies.populationTrend === 'Increasing' ? <TrendingUp className="w-3 h-3"/> :
               activeSpecies.populationTrend === 'Decreasing' ? <TrendingDown className="w-3 h-3"/> : null}
              {activeSpecies.populationTrend} Trend
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-emerald-50 p-2 rounded-lg"><Scale className="w-5 h-5 text-emerald-600" /></div>
          </div>
          <div>
            <h3 className="text-sm font-bold text-muted uppercase">Avg Adult Weight</h3>
            <p className="text-2xl font-bold text-text mt-1">{activeSpecies.averageWeight}</p>
            <p className="text-sm text-slate-500 font-medium mt-1">Based on global samples</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-indigo-50 p-2 rounded-lg"><Ruler className="w-5 h-5 text-indigo-600" /></div>
          </div>
          <div>
            <h3 className="text-sm font-bold text-muted uppercase">Avg Adult Length</h3>
            <p className="text-2xl font-bold text-text mt-1">{activeSpecies.averageSize}</p>
            <p className="text-sm text-slate-500 font-medium mt-1">Typical mature size</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-purple-50 p-2 rounded-lg"><Tag className="w-5 h-5 text-purple-600" /></div>
          </div>
          <div>
            <h3 className="text-sm font-bold text-muted uppercase">Depth & Temp Range</h3>
            <p className="text-xl font-bold text-text mt-1">{activeSpecies.depthRange}</p>
            <p className="text-sm text-indigo-600 font-medium mt-1">Optimal: {activeSpecies.temperatureRange}</p>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Size Trend Chart Mock */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-blue-500" /> Historical Size & Weight Decline (1990-2024)
            </h2>
          </div>
          <div className="p-5 flex-1 relative min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sizeTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="year" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                  formatter={(value) => [`${value} kg`, 'Avg Weight']}
                />
                <Line 
                  type="monotone" 
                  dataKey="weight" 
                  stroke="#ef4444" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#ef4444', strokeWidth: 2, stroke: '#fff' }} 
                  activeDot={{ r: 6 }} 
                  animationDuration={1000}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Telemetry Ping Feed */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <Activity className="w-5 h-5 text-purple-500" /> Live Telemetry Feed
            </h2>
            <p className="text-xs text-muted mt-1">Recent tag pings for {activeSpecies.commonName}</p>
          </div>
          <div className="p-0 flex-1 overflow-y-auto">
            {telemetryPings.map((ping, i) => (
              <div key={i} className="p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-sm text-indigo-900">{ping.id}</span>
                  <span className="text-xs text-slate-400 flex items-center gap-1"><Clock className="w-3 h-3"/> {ping.time}</span>
                </div>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 uppercase">Depth</span>
                    <span className={`text-sm font-bold ${
                      ping.status === 'deep' ? 'text-blue-600' : ping.status === 'surface' ? 'text-sky-400' : 'text-slate-700'
                    }`}>{ping.depth}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 uppercase">Temp</span>
                    <span className="text-sm font-bold text-slate-700">{ping.temp}</span>
                  </div>
                  <div className="flex flex-col flex-1 text-right">
                    <span className="text-[10px] text-slate-400 uppercase">Coordinates</span>
                    <span className="text-xs font-medium text-slate-600 flex items-center justify-end gap-1">
                      <MapPin className="w-3 h-3"/> {ping.loc}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};

export default SpeciesIntelligence;
