import { 
  Droplets, 
  Wind, 
  ThermometerSun, 
  Waves, 
  AlertTriangle,
  Activity,
  Trees
} from 'lucide-react';

const MarineEnvironment = () => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">Marine Environmental Health</h1>
          <p className="text-muted text-sm mt-1">Monitoring critical ecosystem parameters and climate impact</p>
        </div>
        <div className="flex items-center gap-2 bg-amber-50 px-4 py-2 rounded-xl shadow-sm border border-amber-200 text-amber-700">
          <AlertTriangle className="w-4 h-4" />
          <span className="text-sm font-bold">Alert: El Niño conditions strengthening</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI Cards */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-sky-50 p-2 rounded-lg"><Droplets className="w-5 h-5 text-sky-600" /></div>
            <div>
              <h3 className="text-sm font-bold text-muted uppercase">Global Salinity</h3>
            </div>
          </div>
          <div>
            <p className="text-3xl font-bold text-text">35.2 <span className="text-sm font-normal text-slate-500">PSU</span></p>
            <p className="text-sm text-slate-500 font-medium flex items-center gap-1 mt-1">Stable</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-red-50 p-2 rounded-lg"><Activity className="w-5 h-5 text-red-600" /></div>
            <div>
              <h3 className="text-sm font-bold text-muted uppercase">Ocean Acidification</h3>
            </div>
          </div>
          <div>
            <p className="text-3xl font-bold text-text">8.05 <span className="text-sm font-normal text-slate-500">pH</span></p>
            <p className="text-sm text-red-500 font-medium flex items-center gap-1 mt-1">-0.02 pH this decade</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-amber-50 p-2 rounded-lg"><ThermometerSun className="w-5 h-5 text-amber-600" /></div>
            <div>
              <h3 className="text-sm font-bold text-muted uppercase">Surface Temp</h3>
            </div>
          </div>
          <div>
            <p className="text-3xl font-bold text-text">16.4 <span className="text-sm font-normal text-slate-500">°C</span></p>
            <p className="text-sm text-red-500 font-medium flex items-center gap-1 mt-1">+0.15°C anomaly</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-indigo-50 p-2 rounded-lg"><Wind className="w-5 h-5 text-indigo-600" /></div>
            <div>
              <h3 className="text-sm font-bold text-muted uppercase">Sea Level Rise</h3>
            </div>
          </div>
          <div>
            <p className="text-3xl font-bold text-text">3.4 <span className="text-sm font-normal text-slate-500">mm/yr</span></p>
            <p className="text-sm text-amber-500 font-medium flex items-center gap-1 mt-1">Accelerating trend</p>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Coral Reef Health */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <Trees className="w-5 h-5 text-emerald-500" /> Coral Reef Health Index
            </h2>
          </div>
          <div className="p-5 flex-1 space-y-5">
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-bold text-slate-700">Great Barrier Reef</span>
                <span className="font-bold text-amber-500">Bleaching Warning (62%)</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 w-[62%]"></div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-bold text-slate-700">Mesoamerican Reef</span>
                <span className="font-bold text-red-500">Critical (35%)</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-red-500 w-[35%]"></div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-bold text-slate-700">Red Sea Coral Reef</span>
                <span className="font-bold text-emerald-500">Healthy (88%)</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 w-[88%]"></div>
              </div>
            </div>

            <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong>AI Assessment:</strong> Rising SST combined with localized pollution is causing accelerated bleaching in the Mesoamerican sector. Red Sea reefs continue to show remarkable thermal tolerance.
              </p>
            </div>

          </div>
        </div>

        {/* Ocean Acidification Trend */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <Activity className="w-5 h-5 text-red-500" /> pH Level Decline (1950 - 2024)
            </h2>
          </div>
          <div className="p-5 flex-1 relative min-h-[250px] flex items-end">
            {/* Grid */}
            <div className="absolute inset-0 p-5 pointer-events-none border-b border-l border-slate-200 ml-8 mb-8">
              <div className="w-full h-full flex flex-col justify-between">
                {[8.15, 8.10, 8.05, 8.00].map((val, i) => (
                  <div key={i} className="w-full border-t border-slate-100 relative">
                    <span className="absolute -left-8 -top-2 text-xs text-slate-400">{val}</span>
                  </div>
                ))}
              </div>
            </div>
            
            {/* SVG Line */}
            <svg className="absolute inset-0 w-full h-full pt-5 pr-5 pb-8 pl-8" preserveAspectRatio="none">
              <path d="M 0,20 Q 200,30 400,60 T 800,150 T 1000,220" fill="none" stroke="#ef4444" strokeWidth="3" />
            </svg>

            {/* X Axis */}
            <div className="absolute bottom-2 left-8 right-5 flex justify-between text-xs text-slate-400">
              <span>1950</span>
              <span>1980</span>
              <span>2000</span>
              <span>2024</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

export default MarineEnvironment;
