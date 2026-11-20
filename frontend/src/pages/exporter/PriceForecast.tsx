import { useState } from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  Globe, 
  MapPin, 
  BrainCircuit,
  ArrowRight,
  LineChart
} from 'lucide-react';
import { speciesData } from '../../data/speciesData';

const PriceForecast = () => {
  const speciesList = speciesData.map(s => s.commonName);
  const [activeSpecies, setActiveSpecies] = useState(speciesList[0] || 'Salmon');

  // Helper to generate deterministic data from species name
  const generateData = (seed: string) => {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = seed.charCodeAt(i) + ((hash << 5) - hash);
    }
    const r1 = Math.abs(Math.sin(hash++));
    const r2 = Math.abs(Math.sin(hash++));
    const r3 = Math.abs(Math.sin(hash++));
    
    const domesticPrice = Math.floor(200 + r1 * 800);
    const exportPrice = Math.floor(domesticPrice * (1.3 + r2 * 1.5));
    const domTrend = ((r1 > 0.5 ? 1 : -1) * (0.5 + r2 * 3)).toFixed(1);
    const expTrend = ((r2 > 0.2 ? 1 : -1) * (1.0 + r3 * 5)).toFixed(1);
    const exchange = (1.2 + r1 * 1.5).toFixed(1);
    const margin = Math.floor(((exportPrice - domesticPrice) / domesticPrice) * 100);
    
    const expPlus15 = Math.floor(exportPrice * (1 + Number(expTrend)/100 * 0.5));
    const domPlus15 = Math.floor(domesticPrice * (1 + Number(domTrend)/100 * 0.5));
    const gap = expPlus15 - domPlus15;

    // SVG path helpers
    const dPath = `M 0,200 Q 200,${200 - Number(domTrend)*10} 400,190 T 800,${190 - Number(domTrend)*15}`;
    const ePath = `M 0,100 Q 200,${100 - Number(expTrend)*5} 400,60 T 800,${60 - Number(expTrend)*10}`;

    return { domesticPrice, exportPrice, domTrend, expTrend, exchange, margin, expPlus15, domPlus15, gap, dPath, ePath };
  };

  const data = generateData(activeSpecies);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">AI Price Forecasting & Margins</h1>
          <p className="text-muted text-sm mt-1">Export vs Domestic profitability analysis (30-Day Outlook)</p>
        </div>
        <div className="flex gap-2 bg-white p-1 rounded-xl shadow-sm border border-slate-200">
          <select 
            value={activeSpecies}
            onChange={(e) => setActiveSpecies(e.target.value)}
            className="px-4 py-1.5 rounded-lg text-sm font-medium bg-transparent border-none focus:outline-none focus:ring-0 text-slate-700 cursor-pointer min-w-[200px]"
          >
            {speciesList.map(species => (
              <option key={species} value={species}>{species}</option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-sky-50 p-2 rounded-lg"><MapPin className="w-5 h-5 text-sky-600" /></div>
            <div>
              <h3 className="text-sm font-bold text-muted uppercase">Domestic Price</h3>
              <p className="text-xs text-slate-400">Current Avg (India)</p>
            </div>
          </div>
          <div>
            <p className="text-3xl font-bold text-text">₹{data.domesticPrice}<span className="text-sm text-slate-500 font-normal">/kg</span></p>
            <p className={`text-sm font-medium flex items-center gap-1 mt-1 ${Number(data.domTrend) > 0 ? 'text-emerald-500' : 'text-red-500'}`}>
              <TrendingUp className={`w-3 h-3 ${Number(data.domTrend) < 0 ? 'rotate-180' : ''}`}/> 
              {Number(data.domTrend) > 0 ? '+' : ''}{data.domTrend}% next 30 days
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-emerald-50 p-2 rounded-lg"><Globe className="w-5 h-5 text-emerald-600" /></div>
            <div>
              <h3 className="text-sm font-bold text-muted uppercase">Export Price</h3>
              <p className="text-xs text-slate-400">Current Avg (EU/Japan)</p>
            </div>
          </div>
          <div>
            <p className="text-3xl font-bold text-text">₹{data.exportPrice}<span className="text-sm text-slate-500 font-normal">/kg</span></p>
            <p className={`text-sm font-medium flex items-center gap-1 mt-1 ${Number(data.expTrend) > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              <TrendingUp className={`w-3 h-3 ${Number(data.expTrend) < 0 ? 'rotate-180' : ''}`}/> 
              {Number(data.expTrend) > 0 ? '+' : ''}{data.expTrend}% next 30 days
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-amber-50 p-2 rounded-lg"><DollarSign className="w-5 h-5 text-amber-600" /></div>
            <div>
              <h3 className="text-sm font-bold text-muted uppercase">Exchange Impact</h3>
              <p className="text-xs text-slate-400">INR vs USD/EUR</p>
            </div>
          </div>
          <div>
            <p className="text-3xl font-bold text-text">+{data.exchange}%</p>
            <p className="text-sm text-amber-600 font-medium flex items-center gap-1 mt-1">Favorable conversion rate</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 p-5 rounded-2xl shadow-sm border border-emerald-800 flex flex-col justify-between text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
          <div className="flex items-center gap-3 mb-4 relative z-10">
            <div className="bg-white/20 p-2 rounded-lg"><BrainCircuit className="w-5 h-5 text-emerald-100" /></div>
            <div>
              <h3 className="text-sm font-bold text-emerald-100 uppercase">AI Profit Margin</h3>
              <p className="text-xs text-emerald-200">Export vs Domestic Gap</p>
            </div>
          </div>
          <div className="relative z-10">
            <p className="text-3xl font-black text-white">{data.margin}%</p>
            <p className="text-sm text-emerald-100 font-medium flex items-center gap-1 mt-1">Extremely profitable to export</p>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Export vs Domestic Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <LineChart className="w-5 h-5 text-accent" /> 30-Day Price Forecast
            </h2>
            <div className="flex gap-4">
              <div className="flex items-center gap-2"><div className="w-3 h-0.5 bg-emerald-500"></div><span className="text-xs font-medium">Export</span></div>
              <div className="flex items-center gap-2"><div className="w-3 h-0.5 bg-slate-400"></div><span className="text-xs font-medium">Domestic</span></div>
            </div>
          </div>
          
          <div className="p-5 flex-1 relative min-h-[350px] flex items-end ml-6 mb-4">
            {/* Background Grid */}
            <div className="absolute inset-0 p-5 pl-10 pb-8 pointer-events-none">
              <div className="w-full h-full border-b border-l border-slate-200 relative flex flex-col justify-between">
                {[2000, 1600, 1200, 800, 400, 0].map((val, i) => (
                  <div key={i} className="w-full border-t border-slate-100 relative">
                    <span className="absolute -left-12 -top-2 text-xs text-slate-400 font-medium w-10 text-right pr-2">₹{val}</span>
                  </div>
                ))}
                <div className="flex justify-between w-full absolute -bottom-6 px-2">
                  <span className="text-xs text-slate-400 font-medium">Today</span>
                  <span className="text-xs text-slate-400 font-medium">+10 Days</span>
                  <span className="text-xs text-slate-400 font-medium">+20 Days</span>
                  <span className="text-xs text-slate-400 font-medium">+30 Days</span>
                </div>
              </div>
            </div>

            {/* SVG Chart Mock */}
            <svg className="absolute inset-0 w-full h-full p-5 pl-10 pb-8" preserveAspectRatio="none">
              <path d={data.dPath} fill="none" stroke="#94a3b8" strokeWidth="3" />
              <path d={data.ePath} fill="none" stroke="#10b981" strokeWidth="3" />
              <path d={`${data.ePath} L 800,250 L 0,250 Z`} fill="#10b981" opacity="0.1" />
            </svg>

            {/* Tooltip Mock */}
            <div className="absolute top-1/4 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-slate-800 text-white text-xs p-2 rounded shadow-lg pointer-events-none z-10 flex flex-col gap-1">
              <span className="font-bold border-b border-slate-600 pb-1 mb-1">+15 Days ({activeSpecies})</span>
              <span className="text-emerald-400">Export: ₹{data.expPlus15}</span>
              <span className="text-slate-300">Domestic: ₹{data.domPlus15}</span>
              <span className="text-amber-400 font-bold mt-1">Gap: ₹{data.gap} (Margin Peak)</span>
            </div>
            
            {/* Vertical Marker */}
            <div className="absolute left-1/2 top-5 bottom-8 w-[1px] bg-slate-400 border-dashed border-l border-slate-400 pointer-events-none"></div>

          </div>
        </div>

        {/* Factors driving the forecast */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-accent" /> Forecast Drivers
            </h2>
          </div>
          <div className="p-5 flex-1 space-y-4">
            
            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
              <div className="flex items-start gap-3">
                <Globe className="w-5 h-5 text-emerald-600 mt-0.5" />
                <div>
                  <h4 className="font-bold text-emerald-900 text-sm">EU Holiday Season Demand</h4>
                  <p className="text-xs text-emerald-700 mt-1">Upcoming holiday season in target markets is driving pre-orders of {activeSpecies} up by 15%, pushing export prices higher.</p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
              <div className="flex items-start gap-3">
                <DollarSign className="w-5 h-5 text-amber-600 mt-0.5" />
                <div>
                  <h4 className="font-bold text-amber-900 text-sm">Currency Depreciation</h4>
                  <p className="text-xs text-amber-700 mt-1">INR depreciation against EUR adds a {data.exchange}% invisible margin to all current export contracts.</p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <div className="flex items-start gap-3">
                <TrendingUp className="w-5 h-5 text-slate-600 mt-0.5" />
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Domestic Oversupply</h4>
                  <p className="text-xs text-slate-700 mt-1">Local markets are saturated due to recent high yields of {activeSpecies}, depressing domestic prices slightly over the next month.</p>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};

export default PriceForecast;
