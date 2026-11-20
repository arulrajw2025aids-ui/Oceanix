import React, { useState, useEffect } from 'react';
import { 
  Globe, TrendingUp, Ship, Navigation, Search, Filter, 
  MapPin, BrainCircuit, CheckCircle2, 
  Activity, DollarSign, Package, ShieldCheck, 
  Award, Clock, LineChart, RefreshCw
} from 'lucide-react';

const ForeignExporterDashboard = () => {
  const [activeTimeRange, setActiveTimeRange] = useState('30 Days');
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // LIVE STATE DATA
  const [kpis, setKpis] = useState([
    { title: 'Active Export Orders', val: 24, suffix: '', prefix: '', trendStr: '+12.5% this month', icon: Package, color: 'sky' },
    { title: 'Seafood In Transit', val: 86.4, suffix: ' t', prefix: '', trendStr: '18 active shipments', icon: Ship, color: 'blue' },
    { title: 'Export Value', val: 2.84, suffix: ' Cr', prefix: '₹', trendStr: '+8.7% this month', icon: DollarSign, color: 'emerald' },
    { title: 'International Demand', val: 92, suffix: '% High', prefix: '', trendStr: 'AI demand index', icon: Activity, color: 'indigo' },
  ]);

  const [markets, setMarkets] = useState([
    { market: '🇯🇵 Japan', species: 'Bluefin Tuna', curr: 1420, forecast: 1510, demand: 'Very High', trend: 6.3 },
    { market: '🇺🇸 USA', species: 'Yellowfin Tuna', curr: 980, forecast: 1045, demand: 'High', trend: 4.8 },
    { market: '🇪🇺 EU', species: 'Mackerel', curr: 620, forecast: 650, demand: 'High', trend: 3.9 },
    { market: '🇦🇪 UAE', species: 'Skipjack Tuna', curr: 540, forecast: 575, demand: 'Medium', trend: 2.7 },
    { market: '🇸🇬 Singapore', species: 'Bigeye Tuna', curr: 1180, forecast: 1240, demand: 'Very High', trend: 5.1 },
  ]);

  const [aiRecs, setAiRecs] = useState({
    japanDemand: 14.0,
    japanQtyMin: 18,
    japanQtyMax: 25,
    uaeIncrease: 6.2
  });

  // AI SIMULATION - Updates every 60 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setKpis(prev => prev.map(k => {
        if (k.title === 'Active Export Orders') return { ...k, val: Math.max(10, k.val + Math.floor(Math.random() * 3) - 1) };
        if (k.title === 'Seafood In Transit') return { ...k, val: parseFloat((k.val + (Math.random() * 2 - 1)).toFixed(1)) };
        if (k.title === 'Export Value') return { ...k, val: parseFloat((k.val + (Math.random() * 0.1 - 0.05)).toFixed(2)) };
        if (k.title === 'International Demand') return { ...k, val: Math.min(100, Math.max(80, k.val + Math.floor(Math.random() * 5) - 2)) };
        return k;
      }));

      setMarkets(prev => prev.map(m => {
        const change = Math.floor(Math.random() * 30) - 15;
        const trendChange = (Math.random() * 0.6 - 0.3);
        return {
          ...m,
          curr: Math.max(200, m.curr + change),
          forecast: Math.max(200, m.forecast + change + (Math.floor(Math.random() * 10) - 5)),
          trend: parseFloat(Math.max(0.1, m.trend + trendChange).toFixed(1))
        };
      }));

      setAiRecs(prev => ({
        japanDemand: parseFloat((prev.japanDemand + (Math.random() * 2 - 1)).toFixed(1)),
        japanQtyMin: Math.max(10, prev.japanQtyMin + Math.floor(Math.random() * 3) - 1),
        japanQtyMax: Math.max(20, prev.japanQtyMax + Math.floor(Math.random() * 3) - 1),
        uaeIncrease: parseFloat(Math.max(1, prev.uaeIncrease + (Math.random() * 0.6 - 0.3)).toFixed(1))
      }));
      
      setLastUpdated(new Date());
    }, 60000); // 1 minute

    return () => clearInterval(interval);
  }, []);

  // STATIC MOCK DATA
  const suppliers = [
    { id: 'SUP-001', name: 'Oceanic Fleet A1', port: 'Chennai Port', species: 'Atlantic Bluefin Tuna', qty: '2.0t', grade: 'Grade A+', reliability: 98, certified: true, status: 'At Sea', eta: '1 hr' },
    { id: 'SUP-002', name: 'Oceanic Fleet B2', port: 'Kochi Port', species: 'Yellowfin Tuna', qty: '3.3t', grade: 'Grade A', reliability: 96, certified: true, status: 'Docked', eta: '-' },
    { id: 'SUP-003', name: 'Oceanic Fleet C3', port: 'Tuticorin Port', species: 'Skipjack Tuna', qty: '4.6t', grade: 'Grade A+', reliability: 94, certified: true, status: 'Loading', eta: '-' },
    { id: 'SUP-004', name: 'Oceanic Fleet D4', port: 'Kanyakumari', species: 'Bigeye Tuna', qty: '5.9t', grade: 'Grade A', reliability: 91, certified: true, status: 'At Sea', eta: '4 hrs' },
  ];

  const shipments = [
    { id: 'EXP-2026-041', route: 'Chennai → Tokyo 🇯🇵', species: 'Bluefin Tuna', qty: '12.5t', val: '₹42.8L', status: 'In Transit', eta: '18 hrs', progress: 4 },
    { id: 'EXP-2026-042', route: 'Kochi → Dubai 🇦🇪', species: 'Yellowfin Tuna', qty: '8.2t', val: '₹18.6L', status: 'Customs Clearance', eta: '-', progress: 3 },
    { id: 'EXP-2026-043', route: 'Tuticorin → Singapore 🇸🇬', species: 'Skipjack Tuna', qty: '15.4t', val: '₹27.2L', status: 'Loading', eta: '-', progress: 2 },
  ];

  const orders = [
    { id: 'EXP-PO-001', country: '🇯🇵 Japan', species: 'Bluefin Tuna', qty: '12t', val: '₹42L', status: 'Confirmed' },
    { id: 'EXP-PO-002', country: '🇦🇪 UAE', species: 'Yellowfin Tuna', qty: '8t', val: '₹18L', status: 'Processing' },
    { id: 'EXP-PO-003', country: '🇸🇬 Singapore', species: 'Skipjack Tuna', qty: '15t', val: '₹27L', status: 'Shipped' },
  ];

  return (
    <div className="bg-transparent text-slate-800 font-sans space-y-6 max-w-7xl mx-auto">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Global Export Intelligence</h1>
            <span className="bg-emerald-100 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Foreign Exporter
            </span>
          </div>
          <p className="text-slate-500 text-sm">AI-powered seafood sourcing, international market intelligence, export tracking, and supplier management</p>
        </div>
        
        <div className="flex w-full md:w-auto items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mr-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm">
            <RefreshCw className="w-3 h-3 text-sky-500 animate-spin-slow" style={{ animationDuration: '3s' }} />
            AI Sync: {lastUpdated.toLocaleTimeString()}
          </div>
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search suppliers, species..." 
              className="w-full bg-white border border-slate-200 text-slate-700 text-sm rounded-xl pl-9 pr-4 py-2 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all placeholder:text-slate-400 shadow-sm"
            />
          </div>
          <button className="bg-white border border-slate-200 p-2 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors shadow-sm">
            <Filter className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 1. GLOBAL EXPORT OVERVIEW */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k, i) => (
          <div key={i} className="bg-white border border-slate-200 rounded-2xl p-5 relative overflow-hidden group hover:border-slate-300 transition-colors shadow-sm">
            <div className={`absolute -right-6 -top-6 w-24 h-24 bg-${k.color}-50 rounded-full blur-2xl group-hover:bg-${k.color}-100 transition-colors`}></div>
            <div className="flex justify-between items-start mb-4 relative z-10">
              <h3 className="text-slate-500 text-sm font-bold uppercase">{k.title}</h3>
              <div className={`bg-${k.color}-50 p-2 rounded-lg`}>
                <k.icon className={`w-5 h-5 text-${k.color}-600`} />
              </div>
            </div>
            <div className="relative z-10">
              <p className="text-3xl font-black text-slate-900 mb-1 transition-all duration-500">{k.prefix}{k.val}{k.suffix}</p>
              <p className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> {k.trendStr}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* 2. INTERNATIONAL MARKET INTELLIGENCE */}
        <div className="xl:col-span-2 bg-white border border-slate-200 rounded-2xl flex flex-col overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Globe className="w-5 h-5 text-sky-600" /> Global Market Intelligence
            </h2>
            <div className="flex bg-slate-100 rounded-lg p-1 border border-slate-200">
              {['7 Days', '30 Days', '3 Months', '1 Year'].map(t => (
                <button 
                  key={t}
                  onClick={() => setActiveTimeRange(t)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${activeTimeRange === t ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          
          <div className="p-5 flex flex-col lg:flex-row gap-6">
            <div className="flex-1">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-slate-500 border-b border-slate-200">
                      <th className="pb-3 font-medium">Market</th>
                      <th className="pb-3 font-medium">Species</th>
                      <th className="pb-3 font-medium text-right">Current Price</th>
                      <th className="pb-3 font-medium text-right">Forecast</th>
                      <th className="pb-3 font-medium text-center">Demand</th>
                      <th className="pb-3 font-medium text-right">Trend</th>
                    </tr>
                  </thead>
                  <tbody>
                    {markets.map((d, i) => (
                      <tr key={i} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="py-3 font-medium text-slate-900">{d.market}</td>
                        <td className="py-3 text-slate-600">{d.species}</td>
                        <td className="py-3 text-right font-medium text-slate-800 transition-all duration-500">₹{d.curr.toLocaleString()}/kg</td>
                        <td className="py-3 text-right text-emerald-600 font-bold transition-all duration-500">₹{d.forecast.toLocaleString()}/kg</td>
                        <td className="py-3 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${d.demand.includes('Very') ? 'bg-emerald-100 text-emerald-700' : d.demand === 'High' ? 'bg-sky-100 text-sky-700' : 'bg-amber-100 text-amber-700'}`}>
                            {d.demand}
                          </span>
                        </td>
                        <td className="py-3 text-right text-emerald-600 font-medium transition-all duration-500">↑ {d.trend}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            
            <div className="w-full lg:w-1/3 bg-slate-50 rounded-xl border border-slate-200 p-4 flex flex-col justify-between relative overflow-hidden">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                <LineChart className="w-4 h-4 text-sky-600" /> Price Forecast Chart
              </h3>
              <div className="flex-1 relative mt-2 min-h-[150px]">
                {/* Mock Chart */}
                <div className="absolute inset-0 flex flex-col justify-between">
                  {[3, 2, 1, 0].map(i => <div key={i} className="w-full border-t border-slate-200 h-0"></div>)}
                </div>
                <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                  <path d="M 0,80 Q 25,75 50,40 T 100,10" fill="none" stroke="#0284c7" strokeWidth="3" />
                  <path d="M 0,90 Q 25,85 50,60 T 100,40" fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4" />
                </svg>
              </div>
              <div className="flex justify-between text-[10px] text-slate-500 mt-2 font-medium">
                <span>Today</span>
                <span>+{activeTimeRange}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 6. AI EXPORT RECOMMENDATIONS */}
        <div className="bg-gradient-to-br from-sky-50 to-white border border-sky-200 rounded-2xl flex flex-col overflow-hidden relative shadow-sm">
          <div className="absolute top-0 right-0 w-32 h-32 bg-sky-100 rounded-full blur-3xl"></div>
          <div className="p-5 border-b border-sky-100 flex justify-between items-center relative z-10">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-sky-600" /> OCEANIX AI Advisor
            </h2>
          </div>
          <div className="p-5 flex-1 flex flex-col gap-3 relative z-10">
            
            <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <h4 className="font-bold text-emerald-800 text-sm">High Opportunity</h4>
              </div>
              <p className="text-xs text-emerald-900/80 transition-all duration-500">Japan's Bluefin Tuna demand increased {aiRecs.japanDemand}%. Recommended export quantity: <strong className="text-emerald-900">{aiRecs.japanQtyMin}–{aiRecs.japanQtyMax} tons</strong></p>
            </div>

            <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></div>
                <h4 className="font-bold text-amber-800 text-sm">Price Opportunity</h4>
              </div>
              <p className="text-xs text-amber-900/80 transition-all duration-500">Yellowfin Tuna prices in UAE are predicted to increase by <strong className="text-amber-900">{aiRecs.uaeIncrease}%</strong> over the next 14 days.</p>
            </div>

            <div className="bg-sky-50 border border-sky-100 p-4 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-sky-500 animate-pulse"></div>
                <h4 className="font-bold text-sky-800 text-sm">Supplier Recommendation</h4>
              </div>
              <p className="text-xs text-sky-900/80">Oceanic Fleet A1 has the highest reliability score for Bluefin Tuna shipments currently.</p>
            </div>

            <button className="mt-auto w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-xl transition-colors shadow-md flex items-center justify-center gap-2">
              <BrainCircuit className="w-4 h-4" /> Ask Oceanix AI
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        
        {/* 3. GLOBAL SUPPLIER NETWORK */}
        <div className="bg-white border border-slate-200 rounded-2xl flex flex-col overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-sky-600" /> Verified Indian Seafood Suppliers
              </h2>
              <p className="text-xs text-slate-500 mt-1">Reliable suppliers available for international sourcing</p>
            </div>
          </div>
          <div className="p-5 overflow-x-auto">
            <div className="flex flex-col gap-3 min-w-[700px]">
              {suppliers.map(s => (
                <div key={s.id} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between hover:border-sky-300 hover:shadow-sm transition-all">
                  <div className="flex flex-col gap-1 w-1/4">
                    <span className="font-bold text-slate-900">{s.name}</span>
                    <span className="text-[10px] text-sky-600 font-mono bg-sky-50 w-max px-1.5 rounded">{s.id}</span>
                  </div>
                  <div className="flex flex-col gap-1 w-1/4">
                    <span className="text-sm text-slate-600 flex items-center gap-1"><MapPin className="w-3 h-3 text-slate-400" /> {s.port}</span>
                    <span className="text-xs font-bold text-emerald-600">{s.qty} {s.species}</span>
                  </div>
                  <div className="flex flex-col gap-1 w-1/6">
                    <span className="text-xs text-slate-700 bg-slate-100 px-2 py-0.5 rounded w-max font-medium">{s.grade}</span>
                    <span className="text-[10px] text-emerald-600 flex items-center gap-1 font-medium"><CheckCircle2 className="w-3 h-3" /> Certified</span>
                  </div>
                  <div className="flex flex-col gap-1 w-1/6">
                    <span className="text-xs text-slate-600 font-medium">Rel: {s.reliability}%</span>
                    <span className="text-[10px] text-slate-400">{s.status} {s.eta !== '-' ? `(ETA: ${s.eta})` : ''}</span>
                  </div>
                  <div className="flex gap-2">
                    <button className="bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs px-3 py-1.5 rounded-lg transition-colors border border-slate-200 font-medium">Quote</button>
                    <button className="bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg transition-colors">Order</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 4. ACTIVE INTERNATIONAL SHIPMENTS */}
        <div className="bg-white border border-slate-200 rounded-2xl flex flex-col overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Ship className="w-5 h-5 text-sky-600" /> International Shipment Tracker
            </h2>
          </div>
          <div className="p-5 flex flex-col gap-4">
            {shipments.map(s => (
              <div key={s.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-4 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 bg-sky-100 rounded-bl-full"></div>
                
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      {s.route} <span className="font-mono text-sky-700 text-[10px] bg-sky-100 px-2 py-0.5 rounded">{s.id}</span>
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 font-medium">{s.qty} {s.species} | Value: <span className="text-emerald-600 font-bold">{s.val}</span></p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-sky-700 bg-sky-100 px-2 py-1 rounded border border-sky-200">{s.status}</span>
                    {s.eta !== '-' && <p className="text-[10px] text-slate-500 mt-1 flex items-center justify-end gap-1 font-medium"><Clock className="w-3 h-3" /> ETA: {s.eta}</p>}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="relative mt-2">
                  <div className="flex justify-between mb-1 relative z-10">
                    {['Supplier', 'Port', 'Customs', 'In Transit', 'Destination'].map((step, idx) => (
                      <span key={idx} className={`text-[9px] font-bold uppercase tracking-wider ${idx < s.progress ? 'text-sky-600' : idx === s.progress ? 'text-slate-800' : 'text-slate-400'}`}>
                        {step}
                      </span>
                    ))}
                  </div>
                  <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden flex relative">
                    <div className="absolute inset-0 flex justify-between px-4 items-center">
                       {[0,1,2,3,4].map(idx => <div key={idx} className={`w-1.5 h-1.5 rounded-full ${idx <= s.progress ? 'bg-white' : 'bg-slate-300'}`}></div>)}
                    </div>
                    <div className="h-full bg-gradient-to-r from-sky-400 to-sky-600 rounded-full transition-all duration-1000 relative z-0" style={{ width: `${(s.progress / 4) * 100}%` }}></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 5. GLOBAL PORT MONITOR (MAP) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl flex flex-col overflow-hidden min-h-[400px] relative shadow-sm">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-white absolute top-0 left-0 right-0 z-10">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Navigation className="w-5 h-5 text-sky-600" /> International Export Route Monitor
            </h2>
          </div>
          
          {/* FAKE MAP UI - Light Theme */}
          <div className="absolute inset-0 bg-slate-50 overflow-hidden flex items-center justify-center pt-16">
            {/* Map lines background */}
            <svg className="w-full h-full opacity-60 absolute" style={{ backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
              <path d="M 300,200 Q 500,100 700,150" fill="none" stroke="#0ea5e9" strokeWidth="2" strokeDasharray="5,5" className="animate-pulse" />
              <path d="M 280,220 Q 400,300 650,280" fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3,3" />
            </svg>
            <div className="text-slate-200 font-black text-6xl select-none absolute z-0">GLOBAL MAP</div>
            
            {/* Map Markers */}
            <div className="absolute top-1/3 left-1/3 flex flex-col items-center group cursor-pointer z-10">
              <div className="w-4 h-4 bg-sky-500 rounded-full shadow-[0_0_10px_#0ea5e9] z-10 group-hover:scale-125 transition-transform"></div>
              <div className="absolute top-0 w-8 h-8 bg-sky-400/30 rounded-full animate-ping"></div>
              <span className="mt-2 text-xs font-bold text-slate-700 bg-white/90 border border-slate-200 px-2 py-0.5 rounded shadow-sm">Chennai Port</span>
            </div>

            <div className="absolute top-1/4 right-1/4 flex flex-col items-center group cursor-pointer z-10">
              <div className="w-4 h-4 bg-emerald-500 rounded-full shadow-[0_0_10px_#10b981] z-10"></div>
              <span className="mt-2 text-xs font-bold text-slate-700 bg-white/90 border border-slate-200 px-2 py-0.5 rounded shadow-sm">Tokyo 🇯🇵</span>
            </div>

            {/* Ship in transit */}
            <div className="absolute top-[28%] left-[45%] flex flex-col items-center z-10">
              <div className="bg-sky-600 rounded-full p-1 shadow-md">
                <Ship className="w-4 h-4 text-white" />
              </div>
              <span className="text-[9px] bg-white text-sky-700 border border-sky-200 px-1 py-0.5 mt-1 rounded font-bold shadow-sm">EXP-2026-041</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          
          {/* 7. QUALITY & COMPLIANCE */}
          <div className="bg-white border border-slate-200 rounded-2xl flex flex-col overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Award className="w-4 h-4 text-sky-600" /> Export Compliance & Quality
              </h2>
            </div>
            <div className="p-4 grid grid-cols-2 gap-3">
              <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-xl flex flex-col items-center text-center">
                <span className="text-2xl font-black text-emerald-600">42</span>
                <span className="text-[10px] text-emerald-800 uppercase font-bold mt-1">Export Certified Suppliers</span>
              </div>
              <div className="bg-sky-50 border border-sky-100 p-3 rounded-xl flex flex-col items-center text-center">
                <span className="text-2xl font-black text-sky-600">78%</span>
                <span className="text-[10px] text-sky-800 uppercase font-bold mt-1">Grade A+ Catch</span>
              </div>
              <div className="bg-sky-50 border border-sky-100 p-3 rounded-xl flex flex-col items-center text-center">
                <span className="text-2xl font-black text-sky-600">96.4%</span>
                <span className="text-[10px] text-sky-800 uppercase font-bold mt-1">Quality Compliance</span>
              </div>
              <div className="bg-amber-50 border border-amber-100 p-3 rounded-xl flex flex-col items-center text-center">
                <span className="text-2xl font-black text-amber-600">3</span>
                <span className="text-[10px] text-amber-800 uppercase font-bold mt-1">Pending Inspections</span>
              </div>
            </div>
            <div className="px-4 pb-4 flex flex-wrap gap-2">
              {['HACCP', 'ISO 22000', 'MSC', 'Export License', 'Cold Chain Verified'].map(c => (
                <span key={c} className="text-[9px] font-bold text-emerald-700 bg-emerald-100 border border-emerald-200 px-2 py-1 rounded flex items-center gap-1">
                  <CheckCircle2 className="w-2.5 h-2.5" /> {c}
                </span>
              ))}
            </div>
          </div>

          {/* 8. FOREIGN BUYER ORDERS */}
          <div className="bg-white border border-slate-200 rounded-2xl flex flex-col overflow-hidden flex-1 shadow-sm">
            <div className="p-4 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Package className="w-4 h-4 text-sky-600" /> International Purchase Orders
              </h2>
            </div>
            <div className="p-0 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 border-b border-slate-200">
                    <th className="p-3 font-medium">Order ID</th>
                    <th className="p-3 font-medium">Buyer / Species</th>
                    <th className="p-3 font-medium text-right">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(o => (
                    <tr key={o.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="p-3 font-mono text-sky-600">{o.id}</td>
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{o.country}</div>
                        <div className="text-slate-500 font-medium">{o.qty} {o.species}</div>
                      </td>
                      <td className="p-3 text-right">
                        <div className="font-black text-emerald-600">{o.val}</div>
                        <div className={`text-[9px] mt-0.5 inline-block px-1.5 py-0.5 rounded font-bold ${o.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-700' : 'bg-sky-100 text-sky-700'}`}>{o.status}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>
      
    </div>
  );
};

export default ForeignExporterDashboard;
