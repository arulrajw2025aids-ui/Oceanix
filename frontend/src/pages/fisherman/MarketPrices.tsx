import { useState } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  MapPin, 
  BrainCircuit,
  ShoppingBag,
  BarChart
} from 'lucide-react';

const MarketPrices = () => {
  const [activeSpecies, setActiveSpecies] = useState('Tuna');
  const speciesList = ['Tuna', 'Sardine', 'Mackerel', 'Anchovy', 'Seer Fish'];

  const prices = [
    { species: 'Tuna', current: 420, yesterday: 410, avg: 405, predicted: 435, change: '+2.4%', trend: 'up' },
    { species: 'Sardine', current: 120, yesterday: 125, avg: 130, predicted: 115, change: '-4.0%', trend: 'down' },
    { species: 'Mackerel', current: 250, yesterday: 245, avg: 240, predicted: 260, change: '+2.0%', trend: 'up' },
    { species: 'Anchovy', current: 180, yesterday: 180, avg: 175, predicted: 185, change: '0.0%', trend: 'stable' },
    { species: 'Seer Fish', current: 850, yesterday: 820, avg: 800, predicted: 880, change: '+3.6%', trend: 'up' },
  ];

  const markets = [
    { name: 'Chennai Market', price: 420, best: true },
    { name: 'Kochi Market', price: 395, best: false },
    { name: 'Tuticorin Market', price: 410, best: false },
    { name: 'Kanyakumari', price: 380, best: false },
    { name: 'Nagapattinam', price: 405, best: false },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-primary">Fish Market Intelligence</h1>
        <p className="text-muted text-sm mt-1">Real-time prices and predictive market analysis</p>
      </div>

      {/* AI Recommendation Banner */}
      <div className="bg-gradient-to-r from-amber-600 to-orange-500 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
        <div className="flex items-start gap-4 relative z-10">
          <div className="bg-white/20 p-3 rounded-xl">
            <ShoppingBag className="w-8 h-8 text-amber-100" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              AI Recommended Market: Chennai
              <span className="bg-green-500 text-white text-xs px-2 py-0.5 rounded-full font-medium">Best Profit</span>
            </h3>
            <p className="text-amber-50 mt-1">
              Selling your Tuna catch at <strong>Chennai Market</strong> will yield approximately 6% higher revenue compared to your local port. Demand is currently surging.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Current Prices Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-accent" /> Live Market Prices
            </h2>
            <span className="text-xs text-muted">Per kg (₹)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-sm border-b border-slate-200">
                  <th className="p-4 font-medium">Species</th>
                  <th className="p-4 font-medium">Current Price</th>
                  <th className="p-4 font-medium">Yesterday</th>
                  <th className="p-4 font-medium">Weekly Avg</th>
                  <th className="p-4 font-medium">Change</th>
                  <th className="p-4 font-medium">AI Predicted</th>
                </tr>
              </thead>
              <tbody>
                {prices.map((item, i) => (
                  <tr key={i} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-bold text-text">{item.species}</td>
                    <td className="p-4">
                      <span className="text-lg font-bold text-primary">₹{item.current}</span>
                    </td>
                    <td className="p-4 text-slate-500">₹{item.yesterday}</td>
                    <td className="p-4 text-slate-500">₹{item.avg}</td>
                    <td className="p-4">
                      <span className={`flex items-center gap-1 text-sm font-bold ${
                        item.trend === 'up' ? 'text-emerald-500' : item.trend === 'down' ? 'text-red-500' : 'text-slate-500'
                      }`}>
                        {item.trend === 'up' && <TrendingUp className="w-4 h-4" />}
                        {item.trend === 'down' && <TrendingDown className="w-4 h-4" />}
                        {item.change}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1">
                        <BrainCircuit className="w-4 h-4 text-purple-500" />
                        <span className="font-bold text-purple-700">₹{item.predicted}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Market Comparison Chart */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-primary flex items-center gap-2">
                <BarChart className="w-5 h-5 text-accent" /> Compare Markets
              </h2>
            </div>
            <select 
              value={activeSpecies} 
              onChange={(e) => setActiveSpecies(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-accent"
            >
              {speciesList.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          
          <div className="p-6 flex-1 flex flex-col justify-end space-y-4">
            {markets.map((market, i) => (
              <div key={i} className="space-y-1 relative">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-slate-700 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400"/> {market.name}
                  </span>
                  <span className="font-bold text-primary">₹{market.price}</span>
                </div>
                <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden relative">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ${market.best ? 'bg-amber-500' : 'bg-sky-400'}`}
                    style={{ width: `${(market.price / 450) * 100}%` }}
                  ></div>
                </div>
                {market.best && (
                  <span className="absolute right-0 -top-1 translate-x-full ml-2 text-[10px] font-bold bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded whitespace-nowrap">
                    Best Price
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};

export default MarketPrices;
