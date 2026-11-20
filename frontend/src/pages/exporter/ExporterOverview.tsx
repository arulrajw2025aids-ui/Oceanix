import { 
  Box, 
  TrendingUp, 
  DollarSign, 
  Anchor, 
  ShieldCheck, 
  BrainCircuit,
  Ship,
  Users,
  Globe,
  ArrowRight,
  Activity
} from 'lucide-react';

const ExporterOverview = () => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">Exporter Dashboard</h1>
          <p className="text-muted text-sm mt-1">Global market intelligence and supply chain overview</p>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200">
          <Globe className="w-4 h-4 text-accent" />
          <span className="text-sm font-medium text-text">Target Market: European Union</span>
        </div>
      </div>

      {/* AI Profit Opportunity Banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-600 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
        <div className="flex items-start gap-4 relative z-10">
          <div className="bg-white/20 p-3 rounded-xl">
            <BrainCircuit className="w-8 h-8 text-emerald-100" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              Top AI Profit Opportunity
              <span className="bg-amber-500 text-white text-xs px-2 py-0.5 rounded-full font-medium shadow-sm">High Margin</span>
            </h3>
            <p className="text-emerald-50 mt-1">
              Exporting <strong>Premium Grade Tuna</strong> to Japan this week offers a <strong>24% profit margin</strong> due to limited local supply and favorable exchange rates. Shipping slots available at Chennai Port.
            </p>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Available Supply', value: '450 Tons', icon: <Box className="w-5 h-5 text-blue-500" />, trend: 'Surplus' },
          { label: 'Export Demand', value: 'High', icon: <Globe className="w-5 h-5 text-emerald-500" />, trend: '+12% this week' },
          { label: 'Average Price', value: '$8.50/kg', icon: <DollarSign className="w-5 h-5 text-amber-500" />, trend: 'Stable' },
          { label: 'Expected Revenue', value: '$3.8M', icon: <TrendingUp className="w-5 h-5 text-indigo-500" />, trend: 'Next 30 days' },
          { label: 'Port Status', value: 'Clear', icon: <Anchor className="w-5 h-5 text-sky-500" />, trend: 'No congestion' },
          { label: 'AI Confidence', value: '94%', icon: <BrainCircuit className="w-5 h-5 text-purple-500" />, trend: 'Data Quality: Excellent' },
        ].map((kpi, idx) => (
          <div key={idx} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <div className="bg-slate-50 p-2 rounded-lg">{kpi.icon}</div>
            </div>
            <div>
              <p className="text-2xl font-bold text-text">{kpi.value}</p>
              <h3 className="text-xs font-medium text-muted uppercase tracking-wider mt-1">{kpi.label}</h3>
              <p className="text-xs text-emerald-600 font-medium mt-2">{kpi.trend}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Supply Chain Overview */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <Activity className="w-5 h-5 text-accent" /> Network Status
            </h2>
          </div>
          <div className="p-5 space-y-6">
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-sky-50 p-3 rounded-xl"><Users className="w-6 h-6 text-sky-600"/></div>
                <div>
                  <p className="font-bold text-text">Available Suppliers</p>
                  <p className="text-sm text-muted">Verified fishing groups with surplus</p>
                </div>
              </div>
              <span className="text-2xl font-black text-primary">24</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-50 p-3 rounded-xl"><Ship className="w-6 h-6 text-emerald-600"/></div>
                <div>
                  <p className="font-bold text-text">Shipping Availability</p>
                  <p className="text-sm text-muted">Vessels ready for loading</p>
                </div>
              </div>
              <span className="text-2xl font-black text-primary">8</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-amber-50 p-3 rounded-xl"><ShieldCheck className="w-6 h-6 text-amber-600"/></div>
                <div>
                  <p className="font-bold text-text">Quality Cleared</p>
                  <p className="text-sm text-muted">Awaiting export documentation</p>
                </div>
              </div>
              <span className="text-2xl font-black text-primary">120t</span>
            </div>

          </div>
        </div>

        {/* Expected Supply Trend */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-accent" /> Expected Supply (Next 7 Days)
            </h2>
          </div>
          <div className="p-5">
            <div className="space-y-4">
              {[
                { name: 'Tuna', current: '150t', expected: '180t', trend: 'up', percentage: 80 },
                { name: 'Sardine', current: '200t', expected: '190t', trend: 'down', percentage: 85 },
                { name: 'Mackerel', current: '80t', expected: '110t', trend: 'up', percentage: 60 },
                { name: 'Seer Fish', current: '20t', expected: '25t', trend: 'up', percentage: 30 },
              ].map((item, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-bold text-slate-700">{item.name}</span>
                    <span className="font-medium text-slate-500">Exp: {item.expected}</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${item.trend === 'up' ? 'bg-sky-500' : 'bg-slate-400'}`} 
                      style={{ width: `${item.percentage}%` }}>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-6 bg-slate-50 hover:bg-slate-100 text-primary font-medium py-2 rounded-xl transition-colors text-sm border border-slate-200 flex justify-center items-center gap-2">
              View Detailed Supply Forecast <ArrowRight className="w-4 h-4"/>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};

export default ExporterOverview;
