import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Fish, Thermometer, Tag, Ship, AlertTriangle, BrainCircuit, Activity, Globe, Info, 
  Database, Map as MapIcon, Layers, Settings, ChevronRight, BarChart2, Wind, Droplets,
  Search, ZoomIn, ZoomOut, CheckCircle2, Clock, GitCommit, ArrowUpRight, ArrowDownRight, Compass,
  MapPin, Radar, Network, DownloadCloud, ChevronDown
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, Legend, AreaChart, Area
} from 'recharts';

// --- MOCK DATA ---

const trendData = [
  { name: 'Mon', temp: 27.2, wave: 1.2, wind: 15, fish: 80, vessel: 12 },
  { name: 'Tue', temp: 27.5, wave: 1.4, wind: 18, fish: 85, vessel: 14 },
  { name: 'Wed', temp: 28.1, wave: 1.8, wind: 22, fish: 70, vessel: 8 },
  { name: 'Thu', temp: 28.5, wave: 2.1, wind: 25, fish: 60, vessel: 5 },
  { name: 'Fri', temp: 29.0, wave: 2.0, wind: 20, fish: 55, vessel: 6 },
  { name: 'Sat', temp: 29.4, wave: 1.5, wind: 16, fish: 75, vessel: 10 },
  { name: 'Sun', temp: 29.2, wave: 1.3, wind: 14, fish: 82, vessel: 15 },
];

const historicalComparisonData = [
  { name: 'SST (°C)', current: 29.4, historical: 27.6 },
  { name: 'Wave (m)', current: 1.5, historical: 1.2 },
  { name: 'Wind (kts)', current: 16, historical: 14 },
  { name: 'Fish Index', current: 75, historical: 88 },
  { name: 'Vessels', current: 10, historical: 12 },
];

const speciesData = [
  { name: 'Tuna', availability: 'High', trend: 'down', distribution: 'Pelagic Zone A', popIndicator: 82, confidence: 91 },
  { name: 'Sardine', availability: 'Very High', trend: 'up', distribution: 'Coastal Sector 7G', popIndicator: 95, confidence: 88 },
  { name: 'Mackerel', availability: 'Moderate', trend: 'flat', distribution: 'Mid-water B', popIndicator: 60, confidence: 85 },
  { name: 'Shrimp', availability: 'Low', trend: 'down', distribution: 'Benthic Shelf', popIndicator: 30, confidence: 94 },
  { name: 'Anchovy', availability: 'High', trend: 'up', distribution: 'Coastal Sector 7G', popIndicator: 85, confidence: 89 },
];

const kpis = [
  { label: 'Dataset Records', value: '2.4M+', icon: <Database className="w-5 h-5 text-blue-500" /> },
  { label: 'Marine Observations', value: '845K', icon: <Droplets className="w-5 h-5 text-cyan-500" /> },
  { label: 'Active Research Areas', value: '18 Regions', icon: <MapIcon className="w-5 h-5 text-emerald-500" /> },
  { label: 'AI Models', value: '12 Models', icon: <BrainCircuit className="w-5 h-5 text-purple-500" /> },
  { label: 'Environmental Indicators', value: '24', icon: <Activity className="w-5 h-5 text-amber-500" /> },
  { label: 'Data Sources', value: '8', icon: <Network className="w-5 h-5 text-indigo-500" /> },
];

const workflowSteps = [
  "Login to Oceanix",
  "Select Research Region",
  "Select Dataset",
  "Explore Marine Data",
  "Analyze Historical Trends",
  "Run AI/ML Analysis",
  "Perform Geospatial Analysis",
  "Identify Patterns & Anomalies",
  "Generate Research Insights",
  "Export Results / Research Report"
];

const ResearcherOverview = () => {
  const navigate = useNavigate();
  const [timeFilter, setTimeFilter] = useState('7 Days');
  const [activeMapLayer, setActiveMapLayer] = useState('Temperature');
  const [trendMetric, setTrendMetric] = useState('temp');

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-10">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <BrainCircuit className="w-6 h-6 text-blue-600" />
            Researcher Dashboard
          </h1>
          <p className="text-slate-500 text-sm mt-1">Smart Marine Research & Intelligence Workspace</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200">
            <Activity className="w-4 h-4 text-emerald-500 animate-pulse" />
            <span className="text-sm font-bold text-slate-700">Real-time Analysis Active</span>
          </div>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors shadow-sm flex items-center gap-2">
            <DownloadCloud className="w-4 h-4" /> Export Report
          </button>
        </div>
      </div>

      {/* Information Key Banner */}
      <div className="bg-slate-800 rounded-xl p-3 flex flex-wrap gap-4 items-center justify-center shadow-lg border border-slate-700">
        <span className="text-xs font-bold text-slate-300 tracking-wider flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div> LIVE DATA
        </span>
        <span className="text-slate-600">|</span>
        <span className="text-xs font-bold text-slate-300 tracking-wider flex items-center gap-2">
          <BrainCircuit className="w-3.5 h-3.5 text-purple-400" /> AI ANALYSIS
        </span>
        <span className="text-slate-600">|</span>
        <span className="text-xs font-bold text-slate-300 tracking-wider flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 text-blue-400" /> HISTORICAL DATA
        </span>
        <span className="text-slate-600">|</span>
        <span className="text-xs font-bold text-slate-300 tracking-wider flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-amber-400" /> RESEARCH INSIGHTS
        </span>
        <span className="text-slate-600">|</span>
        <span className="text-xs font-bold text-slate-300 tracking-wider flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-red-400" /> ENVIRONMENTAL ALERT
        </span>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {kpis.map((kpi, idx) => (
          <div key={idx} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">{kpi.icon}</div>
            </div>
            <div>
              <p className="text-2xl font-black text-slate-800">{kpi.value}</p>
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">{kpi.label}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Map Area (Col Span 2) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Map Component Mock */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col relative h-[500px]">
            <div className="absolute top-4 left-4 right-4 z-10 flex justify-between items-start pointer-events-none">
              <div className="bg-white/95 backdrop-blur-sm p-3 rounded-xl shadow-lg border border-slate-200 pointer-events-auto flex flex-col gap-2">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <MapIcon className="w-4 h-4 text-blue-600" /> Map Layers
                </h3>
                <div className="flex flex-col gap-1">
                  {['Temperature', 'Wave Height', 'Wind', 'Fish Availability', 'Vessel Density', 'Pollution'].map(layer => (
                    <button 
                      key={layer}
                      onClick={() => setActiveMapLayer(layer)}
                      className={`text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${activeMapLayer === layer ? 'bg-blue-100 text-blue-700' : 'hover:bg-slate-50 text-slate-600'}`}
                    >
                      {layer}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="flex flex-col gap-2 pointer-events-auto">
                <div className="bg-white/95 backdrop-blur-sm px-4 py-2 rounded-xl shadow-lg border border-slate-200 flex items-center gap-2">
                  <Search className="w-4 h-4 text-slate-400" />
                  <input type="text" placeholder="Search Location..." className="bg-transparent border-none text-sm outline-none w-32" />
                </div>
                <div className="bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-slate-200 flex flex-col overflow-hidden">
                  <button className="p-2 hover:bg-slate-50 border-b border-slate-100"><ZoomIn className="w-4 h-4 text-slate-600" /></button>
                  <button className="p-2 hover:bg-slate-50"><ZoomOut className="w-4 h-4 text-slate-600" /></button>
                </div>
              </div>
            </div>

            {/* Map Visuals Mock */}
            <div className="flex-1 bg-sky-100/50 relative flex items-center justify-center overflow-hidden">
              <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm px-3 py-2 rounded-lg shadow-lg border border-slate-200 z-10">
                <p className="text-[10px] font-mono text-slate-500">LAT: 11.9416° N, LON: 79.8083° E</p>
              </div>
              
              <svg viewBox="0 0 1000 500" className="w-full h-full opacity-40 absolute inset-0 object-cover scale-150 transform translate-y-10">
                <path d="M 200,100 Q 300,50 400,100 T 600,150 T 800,100 L 800,400 L 200,400 Z" fill="#64748b" />
                <path d="M 100,200 Q 150,180 200,250 T 300,350 T 150,450 Z" fill="#64748b" />
                <path d="M 700,200 Q 750,150 850,200 T 950,300 L 700,300 Z" fill="#64748b" />
              </svg>

              {/* Heatmap overlay based on active layer */}
              <div className={`absolute inset-0 opacity-30 ${activeMapLayer === 'Temperature' ? 'bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-red-500 via-transparent to-transparent' : activeMapLayer === 'Fish Availability' ? 'bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-emerald-500 via-transparent to-transparent' : 'bg-transparent'}`}></div>

              {/* Mock Nodes */}
              <div className="absolute top-[40%] left-[60%] group cursor-pointer z-10">
                <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center animate-pulse">
                  <div className="w-3 h-3 bg-blue-600 rounded-full border-2 border-white shadow-lg"></div>
                </div>
              </div>
              <div className="absolute top-[30%] left-[40%] group cursor-pointer z-10">
                <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center animate-pulse delay-75">
                  <div className="w-3 h-3 bg-red-600 rounded-full border-2 border-white shadow-lg"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Environmental Trends */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <BarChart2 className="w-5 h-5 text-blue-500" /> Environmental Trends
              </h2>
              <div className="flex gap-2">
                {['24 Hours', '7 Days', '30 Days', '6 Months', '1 Year'].map(tf => (
                  <button 
                    key={tf}
                    onClick={() => setTimeFilter(tf)}
                    className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${timeFilter === tf ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
               {[
                 { id: 'temp', label: 'SST (°C)', color: 'text-red-500' },
                 { id: 'wave', label: 'Wave (m)', color: 'text-blue-500' },
                 { id: 'wind', label: 'Wind (kts)', color: 'text-slate-500' },
                 { id: 'fish', label: 'Fish Index', color: 'text-emerald-500' },
                 { id: 'vessel', label: 'Vessels', color: 'text-purple-500' }
               ].map(metric => (
                 <button 
                  key={metric.id}
                  onClick={() => setTrendMetric(metric.id)}
                  className={`whitespace-nowrap px-4 py-2 text-sm font-medium rounded-xl border ${trendMetric === metric.id ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                 >
                   {metric.label}
                 </button>
               ))}
            </div>

            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Area type="monotone" dataKey={trendMetric} stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorMetric)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Species Analysis */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
              <Fish className="w-5 h-5 text-emerald-500" /> Species Analysis
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {speciesData.map((species, idx) => (
                <div 
                  key={idx} 
                  className="border border-slate-200 rounded-xl p-4 flex flex-col bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer"
                  onDoubleClick={(e) => {
                    e.preventDefault();
                    navigate('/dashboard/researcher/3d-map', {
                      state: {
                        lat: 34.0, lon: -118.0, // Default coordinates
                        species: {
                          name: species.name,
                          depth: 50,
                          temp: 20,
                          confidence: species.confidence
                        }
                      }
                    });
                  }}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-slate-800">{species.name}</h4>
                    {species.trend === 'up' ? <ArrowUpRight className="w-4 h-4 text-emerald-500" /> : 
                     species.trend === 'down' ? <ArrowDownRight className="w-4 h-4 text-red-500" /> : 
                     <Activity className="w-4 h-4 text-slate-400" />}
                  </div>
                  <div className="space-y-2 mt-auto pt-4">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Availability</span>
                      <span className="font-semibold text-slate-700">{species.availability}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Pop. Index</span>
                      <span className="font-semibold text-slate-700">{species.popIndicator}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">AI Confidence</span>
                      <span className="font-semibold text-blue-600">{species.confidence}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Sidebar (Col Span 1) */}
        <div className="space-y-6">
          
          {/* AI Research Insight */}
          <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-2xl p-6 shadow-lg border border-indigo-800 relative overflow-hidden text-white">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <BrainCircuit className="w-24 h-24" />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4">
                <BrainCircuit className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-indigo-100 uppercase tracking-wider text-xs">AI Research Insight</h3>
              </div>
              <p className="text-lg font-medium leading-snug mb-6">
                "Analysis of historical sea surface temperature and fish availability indicates a strong relationship between temperature variation and tuna availability in the selected marine region."
              </p>
              
              <div className="space-y-3 mb-6 bg-white/5 rounded-xl p-4 border border-white/10">
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <span className="text-sm text-indigo-200">Indicator</span>
                  <span className="text-sm font-semibold">Sea Surface Temp</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <span className="text-sm text-indigo-200">Current Value</span>
                  <span className="text-sm font-semibold text-red-400">29.4°C</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <span className="text-sm text-indigo-200">Historical Avg</span>
                  <span className="text-sm font-semibold">27.6°C</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <span className="text-sm text-indigo-200">Variation</span>
                  <span className="text-sm font-bold text-red-400">+1.8°C</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <span className="text-sm text-indigo-200">Confidence</span>
                  <span className="text-sm font-semibold text-emerald-400">89%</span>
                </div>
                <div className="flex justify-between items-center pt-1">
                  <span className="text-sm text-indigo-200">Status</span>
                  <span className="text-xs font-bold bg-red-500/20 text-red-300 px-2 py-1 rounded-lg">Significant Variation</span>
                </div>
              </div>
              
              <button className="w-full bg-indigo-500 hover:bg-indigo-400 text-white font-semibold py-3 rounded-xl transition-colors shadow-lg">
                View Detailed Analysis
              </button>
            </div>
          </div>

          {/* AI Recommendation */}
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
              <Compass className="w-5 h-5 text-blue-600" /> Recommended Research Area
            </h3>
            <p className="text-sm text-blue-800 mb-4 font-medium leading-relaxed">
              "Analyze the relationship between increasing sea surface temperature and tuna availability along the Tamil Nadu Coast."
            </p>
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="bg-white p-2 rounded-lg border border-blue-100">
                <span className="block text-[10px] text-slate-500 uppercase font-bold">Priority</span>
                <span className="text-sm font-bold text-red-600">High</span>
              </div>
              <div className="bg-white p-2 rounded-lg border border-blue-100">
                <span className="block text-[10px] text-slate-500 uppercase font-bold">Confidence</span>
                <span className="text-sm font-bold text-emerald-600">87%</span>
              </div>
            </div>
            <button className="w-full bg-white border border-blue-300 hover:bg-blue-100 text-blue-700 font-semibold py-2 rounded-xl transition-colors text-sm">
              Start Analysis
            </button>
          </div>

          {/* Recent Anomalies */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-amber-500" /> Recent Marine Anomalies
            </h2>
            <div className="space-y-4">
              <div className="bg-red-50 border border-red-100 p-4 rounded-xl">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-bold text-red-900 text-sm">Temperature Anomaly</h4>
                  <span className="text-[10px] font-bold bg-red-200 text-red-800 px-2 py-0.5 rounded-full uppercase">Moderate</span>
                </div>
                <p className="text-xs text-red-700 mb-2">Sea surface temperature is significantly above the historical average in the selected region.</p>
                <div className="flex items-center gap-3 text-[10px] font-medium text-red-500 uppercase">
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> Tamil Nadu Coast</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> 2 hours ago</span>
                </div>
              </div>
              
              <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-bold text-amber-900 text-sm">Fish Availability Drop</h4>
                  <span className="text-[10px] font-bold bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full uppercase">Warning</span>
                </div>
                <p className="text-xs text-amber-700 mb-2">Sudden 30% decrease in Sardine bio-acoustic signatures detected.</p>
                <div className="flex items-center gap-3 text-[10px] font-medium text-amber-500 uppercase">
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> Sector 7G</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> 5 hours ago</span>
                </div>
              </div>
            </div>
          </div>

          {/* Historical Data Comparison */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-slate-500" /> Historical Comparison
            </h2>
            <div className="flex items-center justify-center gap-4 mb-6 text-sm font-medium">
              <div className="flex items-center gap-2"><div className="w-3 h-3 bg-blue-500 rounded"></div> Current Period</div>
              <span className="text-slate-400 text-xs">vs</span>
              <div className="flex items-center gap-2"><div className="w-3 h-3 bg-slate-300 rounded"></div> Historical Avg</div>
            </div>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={historicalComparisonData} layout="vertical" margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} width={80} />
                  <RechartsTooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="current" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={12} />
                  <Bar dataKey="historical" fill="#cbd5e1" radius={[0, 4, 4, 0]} barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      </div>
      
      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Research Workflow */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 overflow-hidden">
           <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-6">
              <Network className="w-5 h-5 text-indigo-500" /> Research Workflow
            </h2>
            <div className="relative">
              {/* Connection Line */}
              <div className="absolute left-[15px] top-4 bottom-4 w-0.5 bg-slate-100"></div>
              
              <div className="space-y-4">
                {workflowSteps.map((step, idx) => (
                  <div key={idx} className="relative flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-white border-2 border-slate-200 flex items-center justify-center text-xs font-bold text-slate-500 z-10 shadow-sm shrink-0">
                      {idx + 1}
                    </div>
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex-1">
                      <span className="text-sm font-medium text-slate-700">{step}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
        </div>

        {/* Recent Research Activity */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
           <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-6">
              <Activity className="w-5 h-5 text-emerald-500" /> Recent Research Activity
            </h2>
            <div className="space-y-6 pl-2">
              
              <div className="relative pl-6 border-l-2 border-emerald-200">
                <div className="absolute -left-[9px] top-0 bg-emerald-100 w-4 h-4 rounded-full border-2 border-emerald-500"></div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">10 minutes ago</p>
                <h4 className="text-sm font-bold text-slate-800 mt-1">Temperature Analysis Completed</h4>
                <p className="text-xs text-slate-600 mt-1 flex items-center gap-1"><MapPin className="w-3 h-3 text-slate-400"/> Tamil Nadu Coast</p>
              </div>

              <div className="relative pl-6 border-l-2 border-purple-200">
                <div className="absolute -left-[9px] top-0 bg-purple-100 w-4 h-4 rounded-full border-2 border-purple-500"></div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">1 hour ago</p>
                <h4 className="text-sm font-bold text-slate-800 mt-1">AI Model Executed</h4>
                <p className="text-xs text-slate-600 mt-1">Fish Population Prediction Model v2.4 completed run for Sector 7G.</p>
              </div>

              <div className="relative pl-6 border-l-2 border-blue-200">
                <div className="absolute -left-[9px] top-0 bg-blue-100 w-4 h-4 rounded-full border-2 border-blue-500"></div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">3 hours ago</p>
                <h4 className="text-sm font-bold text-slate-800 mt-1">Dataset Analyzed</h4>
                <p className="text-xs text-slate-600 mt-1">Historical catch records (2010-2025) successfully parsed and normalized.</p>
              </div>

              <div className="relative pl-6 border-l-2 border-amber-200">
                <div className="absolute -left-[9px] top-0 bg-amber-100 w-4 h-4 rounded-full border-2 border-amber-500"></div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">5 hours ago</p>
                <h4 className="text-sm font-bold text-slate-800 mt-1">Anomaly Detected</h4>
                <p className="text-xs text-slate-600 mt-1">Unusual vessel density observed in Marine Protected Area Alpha.</p>
              </div>

               <div className="relative pl-6 border-l-2 border-transparent">
                <div className="absolute -left-[9px] top-0 bg-slate-100 w-4 h-4 rounded-full border-2 border-slate-300"></div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">1 Day ago</p>
                <h4 className="text-sm font-bold text-slate-800 mt-1">Research Report Generated</h4>
                <p className="text-xs text-slate-600 mt-1 text-blue-600 cursor-pointer hover:underline flex items-center gap-1">
                  View Report: Impact of SST on Pelagic Species <ArrowUpRight className="w-3 h-3" />
                </p>
              </div>

            </div>
        </div>

      </div>

    </div>
  );
};

export default ResearcherOverview;
