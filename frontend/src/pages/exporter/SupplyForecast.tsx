import { 
  CloudLightning, 
  TrendingDown, 
  TrendingUp, 
  Calendar, 
  Ship, 
  BarChart2,
  AlertTriangle
} from 'lucide-react';

const SupplyForecast = () => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-primary">AI Supply Forecast</h1>
        <p className="text-muted text-sm mt-1">Predictive supply chain modeling based on multi-parameter data</p>
      </div>

      {/* Risk Warning Banner */}
      <div className="bg-gradient-to-r from-red-600 to-rose-500 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
        <div className="flex items-start gap-4 relative z-10">
          <div className="bg-white/20 p-3 rounded-xl">
            <AlertTriangle className="w-8 h-8 text-red-100" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              High Supply Risk Alert
              <span className="bg-red-800 text-white text-xs px-2 py-0.5 rounded-full font-medium">Critical</span>
            </h3>
            <p className="text-red-50 mt-1">
              <strong>Cyclone Warning in Bay of Bengal:</strong> Severe weather patterns will ground 70% of the active fleet. Expect a <strong>40% reduction in Tuna and Mackerel catch</strong> over the next 7 days.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Forecast Drivers */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-accent" /> Forecast Drivers
            </h2>
          </div>
          <div className="p-5 space-y-6 flex-1">
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CloudLightning className="w-4 h-4 text-slate-500" />
                  <span className="font-bold text-slate-700 text-sm">Weather Impact</span>
                </div>
                <span className="text-red-500 font-bold text-sm">-40%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden flex">
                <div className="h-full bg-red-500 w-[40%]"></div>
              </div>
              <p className="text-xs text-muted">Severe storms grounding fleets</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-500" />
                  <span className="font-bold text-slate-700 text-sm">Seasonality (Monsoon)</span>
                </div>
                <span className="text-red-500 font-bold text-sm">-15%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden flex">
                <div className="h-full bg-red-500 w-[15%]"></div>
              </div>
              <p className="text-xs text-muted">Annual seasonal dip</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-slate-500" />
                  <span className="font-bold text-slate-700 text-sm">Migration Patterns</span>
                </div>
                <span className="text-emerald-500 font-bold text-sm">+5%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden flex justify-end">
                <div className="h-full bg-emerald-500 w-[5%]"></div>
              </div>
              <p className="text-xs text-muted">Tuna migrating closer to shore</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Ship className="w-4 h-4 text-slate-500" />
                  <span className="font-bold text-slate-700 text-sm">Active Vessels</span>
                </div>
                <span className="text-red-500 font-bold text-sm">-25%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden flex">
                <div className="h-full bg-red-500 w-[25%]"></div>
              </div>
              <p className="text-xs text-muted">Reduced due to weather warnings</p>
            </div>

          </div>
        </div>

        {/* 14-Day Supply Prediction Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-accent" /> 14-Day Supply Prediction (Volume in Tons)
            </h2>
            <div className="flex gap-4 items-center">
              <div className="flex items-center gap-1"><div className="w-3 h-3 bg-slate-200 rounded-full"></div><span className="text-xs text-muted">Historical Avg</span></div>
              <div className="flex items-center gap-1"><div className="w-3 h-3 bg-sky-500 rounded-full"></div><span className="text-xs text-muted">AI Predicted</span></div>
            </div>
          </div>
          
          <div className="p-6 flex-1 flex items-end gap-2 min-h-[300px]">
            {/* CSS Bar Chart Mock */}
            {[
              { day: 'Day 1', hist: 80, pred: 85 },
              { day: 'Day 2', hist: 82, pred: 80 },
              { day: 'Day 3', hist: 85, pred: 45, alert: true }, // Storm hits
              { day: 'Day 4', hist: 81, pred: 30, alert: true },
              { day: 'Day 5', hist: 84, pred: 35, alert: true },
              { day: 'Day 6', hist: 80, pred: 50 },
              { day: 'Day 7', hist: 78, pred: 65 },
              { day: 'Day 8', hist: 82, pred: 80 },
              { day: 'Day 9', hist: 85, pred: 90 },
              { day: 'Day 10', hist: 84, pred: 95 },
            ].map((data, i) => (
              <div key={i} className="flex-1 flex flex-col justify-end items-center group relative h-full">
                {/* Tooltip */}
                <div className="opacity-0 group-hover:opacity-100 absolute -top-10 bg-slate-800 text-white text-xs p-2 rounded shadow-lg whitespace-nowrap transition-opacity z-10 pointer-events-none">
                  {data.day}: Pred {data.pred}t / Hist {data.hist}t
                </div>
                
                {data.alert && <AlertTriangle className="w-4 h-4 text-red-500 absolute top-0 animate-bounce" />}
                
                <div className="w-full flex items-end gap-1 px-1 h-[80%]">
                  <div className="w-1/2 bg-slate-200 rounded-t-sm transition-all" style={{ height: `${data.hist}%` }}></div>
                  <div className={`w-1/2 rounded-t-sm transition-all ${data.alert ? 'bg-red-500' : 'bg-sky-500'}`} style={{ height: `${data.pred}%` }}></div>
                </div>
                <span className="text-[10px] text-slate-400 mt-2 font-medium truncate w-full text-center">{data.day}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};

export default SupplyForecast;
