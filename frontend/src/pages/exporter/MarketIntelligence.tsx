import { useState, useMemo } from 'react';
import { 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  MapPin, 
  DollarSign, 
  BarChart, 
  LineChart,
  AlertCircle
} from 'lucide-react';
import { speciesData } from '../../data/speciesData';

const hashString = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return hash;
};

const MarketIntelligence = () => {
  const speciesList = speciesData.map(s => s.commonName);
  const [activeSpecies, setActiveSpecies] = useState(speciesList[0]);
  const [timeframe, setTimeframe] = useState('3M');

  const speciesDataInfo = useMemo(() => {
    const hash = Math.abs(hashString(activeSpecies + timeframe));
    
    // Market Volatility
    const markets = ['Chennai', 'Kochi', 'Tuticorin', 'Mumbai'];
    const volatilities = ['High', 'Medium', 'Low'];
    const trends = ['up', 'down', 'stable'];
    
    const marketVolatility = markets.map((market, i) => {
      const idx = (hash + i * 3) % 3;
      return {
        market,
        volatility: volatilities[idx],
        index: ((hash % (i + 5)) + 1.1 + (i * 1.5)).toFixed(1),
        trend: trends[(hash + i * 2) % 3],
      };
    });

    // Port Price
    const basePrice = 200 + (hash % 1000); // ₹200 to ₹1199
    const chennaiPrice = basePrice + 50 + (hash % 150) + (hash % 10);
    const kochiPrice = chennaiPrice + 20 + (hash % 100) + (hash % 8);
    const tuticorinPrice = basePrice + 30 + (hash % 120) + (hash % 6);
    const mumbaiPrice = Math.max(100, basePrice - 100 - (hash % 80)) + (hash % 9);
    
    const maxPrice = Math.max(chennaiPrice, kochiPrice, tuticorinPrice, mumbaiPrice);
    
    // Historical Price Path generator
    const p1y = 150 + ((hash % 11) - 5) * 10;
    const p2y = 100 + ((hash % 13) - 6) * 10;
    const p3y = 50 + ((hash % 17) - 8) * 10;
    const p4y = 100 + ((hash % 19) - 9) * 10;
    
    const pathD = `M 0,250 Q 100,${p1y} 200,${(250+p1y)/2} T 400,${p2y} T 600,${p3y} T 800,${p4y}`;
    const fillPathD = `${pathD} L 800,300 L 0,300 Z`;

    const xAxisLabels = timeframe === '1M' 
      ? ['1st', '7th', '14th', '21st', '28th']
      : timeframe === '3M'
      ? ['Week 1', 'Week 4', 'Week 8', 'Week 12']
      : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    return {
      marketVolatility,
      prices: {
        chennai: { price: chennaiPrice.toFixed(2), pct: (chennaiPrice/maxPrice)*100 },
        kochi: { price: kochiPrice.toFixed(2), pct: (kochiPrice/maxPrice)*100 },
        tuticorin: { price: tuticorinPrice.toFixed(2), pct: (tuticorinPrice/maxPrice)*100 },
        mumbai: { price: mumbaiPrice.toFixed(2), pct: (mumbaiPrice/maxPrice)*100 }
      },
      pathD,
      fillPathD,
      xAxisLabels
    };
  }, [activeSpecies, timeframe]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">Fish Market Intelligence</h1>
          <p className="text-muted text-sm mt-1">Global and domestic price analysis & trends</p>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Historical Trend Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <LineChart className="w-5 h-5 text-accent" /> Historical Price Trend ({activeSpecies})
            </h2>
            <div className="flex gap-2">
              {['1M', '3M', '1Y'].map(tf => (
                <span 
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`text-xs font-medium px-2 py-1 rounded-md cursor-pointer transition-colors ${timeframe === tf ? 'bg-accent text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  {tf}
                </span>
              ))}
            </div>
          </div>
          <div className="p-5 flex-1 relative min-h-[300px] flex items-end">
            {/* CSS Line Chart Mock */}
            <svg className="absolute inset-0 w-full h-full pl-12 pr-4 pt-4 pb-8" preserveAspectRatio="none">
              <path d={speciesDataInfo.pathD} fill="none" stroke="#0ea5e9" strokeWidth="4" className="transition-all duration-700 ease-in-out" />
              <path d={speciesDataInfo.fillPathD} fill="url(#grad)" opacity="0.2" className="transition-all duration-700 ease-in-out" />
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0ea5e9" />
                  <stop offset="100%" stopColor="transparent" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 pl-12 pr-4 pt-4 pb-8 pointer-events-none">
              <div className="w-full h-full border-b border-l border-slate-200 relative">
                <span className="absolute -left-8 bottom-0 text-[10px] text-slate-400 transform translate-y-1/2">₹0</span>
                <span className="absolute -left-10 top-1/2 text-[10px] text-slate-400 transform -translate-y-1/2">₹1000</span>
                <span className="absolute -left-10 top-0 text-[10px] text-slate-400 transform -translate-y-1/2">₹2000</span>
                {speciesDataInfo.xAxisLabels.map((lbl, i) => (
                  <span key={lbl} className="absolute -bottom-6 text-[10px] text-slate-400 transform -translate-x-1/2 whitespace-nowrap" style={{ left: `${(i / (speciesDataInfo.xAxisLabels.length - 1)) * 100}%` }}>
                    {lbl}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Volatility Index */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <Activity className="w-5 h-5 text-accent" /> Market Volatility
            </h2>
          </div>
          <div className="p-5 space-y-4">
            {speciesDataInfo.marketVolatility.map((market, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 transition-all">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg transition-colors ${market.volatility === 'High' ? 'bg-red-100' : market.volatility === 'Medium' ? 'bg-amber-100' : 'bg-emerald-100'}`}>
                    <AlertCircle className={`w-4 h-4 ${market.volatility === 'High' ? 'text-red-600' : market.volatility === 'Medium' ? 'text-amber-600' : 'text-emerald-600'}`} />
                  </div>
                  <div>
                    <p className="font-bold text-text text-sm">{market.market}</p>
                    <p className="text-xs text-muted">Index: {market.index}</p>
                  </div>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded transition-colors ${
                  market.trend === 'up' ? 'bg-red-100 text-red-700' : market.trend === 'down' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-700'
                }`}>
                  {market.volatility} Risk
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Port Price Differences */}
        <div className="lg:col-span-3 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <BarChart className="w-5 h-5 text-accent" /> Coastal Port Price Differences
            </h2>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-6">
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-bold text-slate-700 flex items-center gap-1"><MapPin className="w-4 h-4 text-slate-400"/> Chennai</span>
                <span className="font-medium text-emerald-600">₹{speciesDataInfo.prices.chennai.price}/kg</span>
              </div>
              <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 transition-all duration-700 ease-in-out" style={{ width: `${speciesDataInfo.prices.chennai.pct}%` }}></div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-bold text-slate-700 flex items-center gap-1"><MapPin className="w-4 h-4 text-slate-400"/> Kochi</span>
                <span className="font-medium text-emerald-600">₹{speciesDataInfo.prices.kochi.price}/kg</span>
              </div>
              <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 transition-all duration-700 ease-in-out" style={{ width: `${speciesDataInfo.prices.kochi.pct}%` }}></div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-bold text-slate-700 flex items-center gap-1"><MapPin className="w-4 h-4 text-slate-400"/> Tuticorin</span>
                <span className="font-medium text-amber-600">₹{speciesDataInfo.prices.tuticorin.price}/kg</span>
              </div>
              <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 transition-all duration-700 ease-in-out" style={{ width: `${speciesDataInfo.prices.tuticorin.pct}%` }}></div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-bold text-slate-700 flex items-center gap-1"><MapPin className="w-4 h-4 text-slate-400"/> Mumbai</span>
                <span className="font-medium text-red-600">₹{speciesDataInfo.prices.mumbai.price}/kg</span>
              </div>
              <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-red-500 transition-all duration-700 ease-in-out" style={{ width: `${speciesDataInfo.prices.mumbai.pct}%` }}></div>
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};

export default MarketIntelligence;
