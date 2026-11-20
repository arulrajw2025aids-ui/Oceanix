import { 
  Globe, 
  TrendingUp, 
  Map, 
  Calendar, 
  BarChart3,
  Activity
} from 'lucide-react';

const DemandAnalytics = () => {
  const topImporters = [
    { country: 'Japan', demand: 'Very High', volume: '12,500t', trend: '+8%' },
    { country: 'European Union', demand: 'High', volume: '9,800t', trend: '+5%' },
    { country: 'United States', demand: 'Medium', volume: '5,200t', trend: '-2%' },
    { country: 'Middle East', demand: 'High', volume: '4,100t', trend: '+12%' },
  ];

  const seasonalPeaks = [
    { event: 'Lunar New Year', date: 'Jan 29', impact: 'Extreme', species: 'Premium Seer Fish, Tuna' },
    { event: 'Golden Week (Japan)', date: 'Apr 29', impact: 'High', species: 'Tuna' },
    { event: 'Summer Festivals (EU)', date: 'July', impact: 'Medium', species: 'Sardine, Mackerel' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-primary">Global Demand Analytics</h1>
        <p className="text-muted text-sm mt-1">Real-time tracking of international market demand and consumption trends</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Demand Hotspots Map */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <Map className="w-5 h-5 text-accent" /> Demand Hotspots
            </h2>
            <div className="flex gap-2">
              <span className="flex items-center gap-1 text-xs text-slate-500"><div className="w-2 h-2 rounded-full bg-red-500"></div> Very High</span>
              <span className="flex items-center gap-1 text-xs text-slate-500"><div className="w-2 h-2 rounded-full bg-amber-500"></div> Medium</span>
            </div>
          </div>
          
          <div className="flex-1 bg-slate-50 relative flex items-center justify-center min-h-[350px]">
            {/* Simple World Map Mock SVG */}
            <svg viewBox="0 0 1000 500" className="w-full h-full opacity-20 pointer-events-none absolute inset-0">
              <path d="M 200,100 Q 300,50 400,100 T 600,150 T 800,100 L 800,400 L 200,400 Z" fill="#94a3b8" />
              <path d="M 100,200 Q 150,180 200,250 T 300,350 T 150,450 Z" fill="#94a3b8" />
              <path d="M 700,200 Q 750,150 850,200 T 950,300 L 700,300 Z" fill="#94a3b8" />
            </svg>

            {/* Hotspots */}
            <div className="absolute top-[30%] right-[20%] group">
              <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center animate-pulse">
                <div className="w-4 h-4 bg-red-500 rounded-full border-2 border-white shadow-lg"></div>
              </div>
              <div className="absolute top-12 left-1/2 -translate-x-1/2 bg-white px-2 py-1 rounded shadow-md text-xs font-bold whitespace-nowrap z-10">
                Japan (High)
              </div>
            </div>

            <div className="absolute top-[25%] left-[55%] group">
              <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center animate-pulse delay-75">
                <div className="w-5 h-5 bg-red-500 rounded-full border-2 border-white shadow-lg"></div>
              </div>
              <div className="absolute top-14 left-1/2 -translate-x-1/2 bg-white px-2 py-1 rounded shadow-md text-xs font-bold whitespace-nowrap z-10">
                European Union
              </div>
            </div>

            <div className="absolute top-[35%] left-[25%] group">
              <div className="w-8 h-8 bg-amber-500/20 rounded-full flex items-center justify-center">
                <div className="w-3 h-3 bg-amber-500 rounded-full border-2 border-white shadow-lg"></div>
              </div>
              <div className="absolute top-8 left-1/2 -translate-x-1/2 bg-white px-2 py-1 rounded shadow-md text-xs font-bold whitespace-nowrap z-10 text-slate-600">
                USA
              </div>
            </div>

            <div className="absolute top-[45%] left-[65%] group">
              <div className="w-10 h-10 bg-red-500/20 rounded-full flex items-center justify-center animate-pulse delay-150">
                <div className="w-3 h-3 bg-red-500 rounded-full border-2 border-white shadow-lg"></div>
              </div>
              <div className="absolute top-10 left-1/2 -translate-x-1/2 bg-white px-2 py-1 rounded shadow-md text-xs font-bold whitespace-nowrap z-10">
                Middle East
              </div>
            </div>

          </div>
        </div>

        {/* Species Demand Breakdown */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-accent" /> Demand by Species
            </h2>
          </div>
          <div className="p-6 space-y-6">
            {[
              { name: 'Tuna', share: 45, color: 'bg-indigo-500' },
              { name: 'Mackerel', share: 25, color: 'bg-emerald-500' },
              { name: 'Sardine', share: 20, color: 'bg-amber-500' },
              { name: 'Seer Fish', share: 10, color: 'bg-rose-500' },
            ].map((item, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-slate-700">{item.name}</span>
                  <span className="font-medium text-slate-500">{item.share}% Market Share</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full ${item.color}`} style={{ width: `${item.share}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Importing Countries Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <Globe className="w-5 h-5 text-accent" /> Top Importing Regions
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-sm border-b border-slate-200">
                  <th className="p-4 font-medium">Region</th>
                  <th className="p-4 font-medium">Current Demand</th>
                  <th className="p-4 font-medium">Monthly Volume</th>
                  <th className="p-4 font-medium">Trend (MoM)</th>
                </tr>
              </thead>
              <tbody>
                {topImporters.map((item, i) => (
                  <tr key={i} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="p-4 font-bold text-text">{item.country}</td>
                    <td className="p-4">
                      <span className={`text-xs font-bold px-2 py-1 rounded-md ${
                        item.demand === 'Very High' ? 'bg-red-100 text-red-700' :
                        item.demand === 'High' ? 'bg-orange-100 text-orange-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {item.demand}
                      </span>
                    </td>
                    <td className="p-4 font-medium text-slate-600">{item.volume}</td>
                    <td className="p-4">
                      <span className={`flex items-center gap-1 text-sm font-bold ${
                        item.trend.startsWith('+') ? 'text-emerald-500' : 'text-red-500'
                      }`}>
                        {item.trend.startsWith('+') ? <TrendingUp className="w-4 h-4"/> : <Activity className="w-4 h-4"/>}
                        {item.trend}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Seasonal Peaks */}
        <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-2xl shadow-sm border border-indigo-800 overflow-hidden text-white relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl"></div>
          <div className="p-5 border-b border-indigo-800/50">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-400" /> Upcoming Demand Peaks
            </h2>
          </div>
          <div className="p-5 space-y-4">
            {seasonalPeaks.map((peak, i) => (
              <div key={i} className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/10 relative overflow-hidden">
                {peak.impact === 'Extreme' && <div className="absolute top-0 right-0 w-2 h-full bg-red-500"></div>}
                <p className="text-indigo-200 text-xs font-bold uppercase tracking-wider">{peak.date}</p>
                <p className="font-bold text-white text-lg mt-1">{peak.event}</p>
                <p className="text-indigo-100 text-sm mt-2 flex items-center gap-1">
                  Target: <span className="font-medium text-white">{peak.species}</span>
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                    peak.impact === 'Extreme' ? 'bg-red-500/20 text-red-300 border border-red-500/30' :
                    peak.impact === 'High' ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30' :
                    'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  }`}>
                    {peak.impact} Impact
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};

export default DemandAnalytics;
