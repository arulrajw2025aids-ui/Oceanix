import { 
  Trees, 
  Activity, 
  ShieldCheck, 
  AlertOctagon,
  BarChart3,
  MapPin,
  TrendingDown,
  Fish
} from 'lucide-react';

const BiodiversityAnalytics = () => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-primary">Biodiversity & Ecosystem Health</h1>
        <p className="text-muted text-sm mt-1">Species richness, extinction risks, and Marine Protected Area (MPA) efficacy</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI Cards */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-emerald-50 p-2 rounded-lg"><Trees className="w-5 h-5 text-emerald-600" /></div>
            <div>
              <h3 className="text-sm font-bold text-muted uppercase">Global Bio-Index</h3>
            </div>
          </div>
          <div>
            <p className="text-3xl font-bold text-text">68.4 <span className="text-sm font-normal text-slate-500">/ 100</span></p>
            <p className="text-sm text-red-500 font-medium flex items-center gap-1 mt-1"><TrendingDown className="w-3 h-3"/> -1.2 YoY</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-amber-50 p-2 rounded-lg"><Fish className="w-5 h-5 text-amber-600" /></div>
            <div>
              <h3 className="text-sm font-bold text-muted uppercase">Species Tracked</h3>
            </div>
          </div>
          <div>
            <p className="text-3xl font-bold text-text">14,285</p>
            <p className="text-sm text-slate-500 font-medium mt-1">Across 42 regions</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-red-50 p-2 rounded-lg"><AlertOctagon className="w-5 h-5 text-red-600" /></div>
            <div>
              <h3 className="text-sm font-bold text-muted uppercase">Extinction Risk</h3>
            </div>
          </div>
          <div>
            <p className="text-3xl font-bold text-text">412</p>
            <p className="text-sm text-red-500 font-medium mt-1">Species critically endangered</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-indigo-50 p-2 rounded-lg"><ShieldCheck className="w-5 h-5 text-indigo-600" /></div>
            <div>
              <h3 className="text-sm font-bold text-muted uppercase">MPA Coverage</h3>
            </div>
          </div>
          <div>
            <p className="text-3xl font-bold text-text">8.2% <span className="text-sm font-normal text-slate-500">of Oceans</span></p>
            <p className="text-sm text-emerald-600 font-medium mt-1">Target: 30% by 2030</p>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Species Richness Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-accent" /> Regional Species Richness
            </h2>
          </div>
          
          <div className="p-5 flex-1 relative min-h-[350px] flex items-end">
             {/* Grid */}
             <div className="absolute inset-0 p-5 pointer-events-none border-b border-l border-slate-200 ml-10 mb-8">
              <div className="w-full h-full flex flex-col justify-between">
                {[5000, 4000, 3000, 2000, 1000].map((val, i) => (
                  <div key={i} className="w-full border-t border-slate-100 relative">
                    <span className="absolute -left-10 -top-2 text-xs text-slate-400">{val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bar Chart Mock */}
            <div className="absolute inset-0 pt-5 pr-5 pb-8 pl-10 flex items-end justify-around">
              {[
                { region: 'Indo-Pacific', val: 95, color: 'bg-emerald-500' },
                { region: 'Caribbean', val: 65, color: 'bg-sky-500' },
                { region: 'Mediterranean', val: 45, color: 'bg-amber-500' },
                { region: 'North Atlantic', val: 30, color: 'bg-slate-400' },
                { region: 'Arctic', val: 15, color: 'bg-blue-300' },
              ].map((bar, i) => (
                <div key={i} className="w-16 flex flex-col items-center group">
                  <div 
                    className={`w-full ${bar.color} rounded-t-md transition-all duration-500 group-hover:opacity-80`}
                    style={{ height: `${bar.val}%` }}
                  ></div>
                  <span className="text-[10px] text-slate-500 font-medium mt-2 text-center -mb-6">{bar.region}</span>
                </div>
              ))}
            </div>

          </div>
        </div>

        {/* Extinction Alerts & MPA */}
        <div className="space-y-6">
          
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-100 bg-red-50/50">
              <h2 className="text-lg font-bold text-red-700 flex items-center gap-2">
                <AlertOctagon className="w-5 h-5" /> Critical Risk Watchlist
              </h2>
            </div>
            <div className="p-0">
              {[
                { species: 'Vaquita', pop: '~10 individuals', threat: 'Bycatch' },
                { species: 'North Atlantic Right Whale', pop: '~350 individuals', threat: 'Vessel Strikes' },
                { species: 'Hawksbill Turtle', pop: 'Declining rapidly', threat: 'Habitat Loss' },
              ].map((item, i) => (
                <div key={i} className="p-4 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                  <h4 className="font-bold text-sm text-slate-800">{item.species}</h4>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-xs font-bold text-red-600">{item.pop}</span>
                    <span className="text-[10px] text-slate-500 uppercase">Threat: {item.threat}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-100 bg-indigo-50/50">
              <h2 className="text-lg font-bold text-indigo-700 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5" /> MPA Effectiveness
              </h2>
            </div>
            <div className="p-5 space-y-4">
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-slate-700">Chagos Marine Reserve</span>
                  <span className="font-bold text-emerald-600">High (+14% Bio)</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 w-[85%]"></div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-slate-700">Galapagos Marine Reserve</span>
                  <span className="font-bold text-emerald-600">High (+8% Bio)</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 w-[75%]"></div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-slate-700">Pelagos Sanctuary</span>
                  <span className="font-bold text-amber-500">Moderate (Stable)</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 w-[45%]"></div>
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default BiodiversityAnalytics;
