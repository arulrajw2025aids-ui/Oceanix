import { 
  Lightbulb, 
  TrendingUp, 
  Map, 
  ShieldCheck, 
  Globe,
  FileText,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';

const ExportInsights = () => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-primary">AI Export Insights & Strategy</h1>
        <p className="text-muted text-sm mt-1">Strategic recommendations, emerging markets, and global compliance</p>
      </div>

      {/* AI Strategic Recommendation */}
      <div className="bg-gradient-to-r from-purple-800 to-indigo-700 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
        <div className="flex items-start gap-4 relative z-10">
          <div className="bg-white/20 p-3 rounded-xl">
            <Lightbulb className="w-8 h-8 text-purple-100" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              Strategic Pivot Recommended
              <span className="bg-purple-500/50 text-white text-xs px-2 py-0.5 rounded-full font-medium border border-purple-400">High Impact</span>
            </h3>
            <p className="text-purple-50 mt-1 max-w-4xl leading-relaxed">
              Based on recent tariff changes in the EU and emerging dietary trends in Southeast Asia, AI recommends shifting 15% of your Sardine export volume from Rotterdam to Vietnam. Expected margin increase: <strong>+8.5%</strong>.
            </p>
            <button className="mt-4 bg-white text-purple-900 px-4 py-2 rounded-lg text-sm font-bold shadow-sm hover:bg-slate-50 transition-colors flex items-center gap-2">
              View Detailed Strategy <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Profitable Routes */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-500" /> Most Profitable Routes (Current)
            </h2>
          </div>
          <div className="p-5 space-y-4">
            {[
              { route: 'Chennai → Tokyo', species: 'Premium Tuna', margin: '24%', trend: 'up' },
              { route: 'Kochi → Dubai', species: 'Seer Fish', margin: '18%', trend: 'up' },
              { route: 'Mumbai → New York', species: 'Mixed Catch', margin: '14%', trend: 'stable' },
              { route: 'Tuticorin → Rotterdam', species: 'Mackerel', margin: '12%', trend: 'down' },
            ].map((route, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-3">
                  <Map className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="font-bold text-text text-sm">{route.route}</p>
                    <p className="text-xs text-muted">{route.species}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-emerald-600">{route.margin} Margin</p>
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${
                    route.trend === 'up' ? 'text-emerald-500' : route.trend === 'down' ? 'text-red-500' : 'text-slate-500'
                  }`}>
                    {route.trend === 'up' ? 'Growing' : route.trend === 'down' ? 'Declining' : 'Stable'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Emerging Markets */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <Globe className="w-5 h-5 text-sky-500" /> Emerging Markets Watchlist
            </h2>
          </div>
          <div className="p-5 space-y-4">
            {[
              { market: 'Vietnam', growth: '+45%', driver: 'Rising middle class & dietary shifts', risk: 'Low' },
              { market: 'South Korea', growth: '+22%', driver: 'Demand for sustainably sourced Tuna', risk: 'Low' },
              { market: 'Brazil', growth: '+18%', driver: 'New trade agreements signed', risk: 'Medium' },
            ].map((market, i) => (
              <div key={i} className="p-4 bg-sky-50 rounded-xl border border-sky-100">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-sky-900 text-sm flex items-center gap-1">
                    {market.market}
                  </h4>
                  <span className="bg-sky-200 text-sky-800 text-xs px-2 py-0.5 rounded font-bold">{market.growth} YoY</span>
                </div>
                <p className="text-xs text-sky-700"><strong>Driver:</strong> {market.driver}</p>
                <p className="text-xs text-sky-600 mt-1"><strong>Entry Risk:</strong> {market.risk}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Compliance & Tariffs */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-500" /> Trade Compliance & Tariff Updates
            </h2>
          </div>
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <div className="p-4 bg-red-50 border border-red-100 rounded-xl flex gap-3">
              <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" />
              <div>
                <h4 className="font-bold text-red-900 text-sm">EU Import Regulations Changing</h4>
                <p className="text-xs text-red-700 mt-1">Starting next month, all seafood imports to the EU require the new Sustainability Certification (V2.1). Update your documentation to avoid port delays.</p>
                <button className="mt-2 text-xs font-bold text-red-700 hover:text-red-800 underline">View Requirements</button>
              </div>
            </div>

            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex gap-3">
              <FileText className="w-5 h-5 text-emerald-500 shrink-0" />
              <div>
                <h4 className="font-bold text-emerald-900 text-sm">Tariff Reduction: Japan</h4>
                <p className="text-xs text-emerald-700 mt-1">Under the new bilateral agreement, import tariffs on processed Tuna to Japan have been reduced from 8% to 3.5%. Effective immediately.</p>
                <button className="mt-2 text-xs font-bold text-emerald-700 hover:text-emerald-800 underline">Update Pricing Models</button>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex gap-3 md:col-span-2">
              <ShieldCheck className="w-5 h-5 text-slate-500 shrink-0" />
              <div className="w-full flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Your Company Compliance Status</h4>
                  <p className="text-xs text-slate-500 mt-1">All standard export licenses are valid. ISO 9001 renewal due in 45 days.</p>
                </div>
                <span className="bg-emerald-100 text-emerald-700 text-sm px-3 py-1 rounded-lg font-bold">100% Compliant</span>
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};

export default ExportInsights;
