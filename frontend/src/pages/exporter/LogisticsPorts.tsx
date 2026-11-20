import { 
  Anchor, 
  ThermometerSnowflake, 
  Clock, 
  ShieldCheck, 
  Box, 
  Truck,
  Activity
} from 'lucide-react';

const LogisticsPorts = () => {
  const containers = [
    { id: 'CONT-8429', destination: 'Tokyo, Japan', temp: '-18.2°C', status: 'Stable', eta: '6 Days', quality: 'Passed' },
    { id: 'CONT-9102', destination: 'Rotterdam, EU', temp: '-18.0°C', status: 'Stable', eta: '14 Days', quality: 'Passed' },
    { id: 'CONT-3341', destination: 'Dubai, UAE', temp: '-17.5°C', status: 'Warning', eta: '4 Days', quality: 'Pending' },
    { id: 'CONT-5520', destination: 'New York, USA', temp: '-18.5°C', status: 'Stable', eta: '21 Days', quality: 'Passed' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-primary">Logistics & Cold Chain</h1>
        <p className="text-muted text-sm mt-1">Real-time tracking of export shipments and temperature stability</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Port KPI Cards */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-sky-50 p-2 rounded-lg"><Anchor className="w-5 h-5 text-sky-600" /></div>
            <h3 className="text-sm font-bold text-muted uppercase">Port Congestion</h3>
          </div>
          <p className="text-3xl font-bold text-text">Low</p>
          <p className="text-sm text-emerald-600 font-medium mt-1">Operations normal</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-emerald-50 p-2 rounded-lg"><Box className="w-5 h-5 text-emerald-600" /></div>
            <h3 className="text-sm font-bold text-muted uppercase">Reefer Containers</h3>
          </div>
          <p className="text-3xl font-bold text-text">14 <span className="text-lg font-normal text-slate-500">Avail</span></p>
          <p className="text-sm text-slate-500 mt-1">At Chennai Port</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-amber-50 p-2 rounded-lg"><Clock className="w-5 h-5 text-amber-600" /></div>
            <h3 className="text-sm font-bold text-muted uppercase">Avg Transit Time</h3>
          </div>
          <p className="text-3xl font-bold text-text">12.5 <span className="text-lg font-normal text-slate-500">Days</span></p>
          <p className="text-sm text-amber-600 font-medium mt-1">+1.2 days vs avg</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-indigo-50 p-2 rounded-lg"><ShieldCheck className="w-5 h-5 text-indigo-600" /></div>
            <h3 className="text-sm font-bold text-muted uppercase">Quality Checks</h3>
          </div>
          <p className="text-3xl font-bold text-text">98%</p>
          <p className="text-sm text-emerald-600 font-medium mt-1">Pass rate this week</p>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Cold Chain Tracker */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-blue-50/50">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <ThermometerSnowflake className="w-5 h-5 text-sky-500" /> Cold Chain Tracker
            </h2>
            <span className="bg-emerald-100 text-emerald-700 text-xs px-2 py-1 rounded-md font-bold flex items-center gap-1">
              <Activity className="w-3 h-3"/> Active Monitoring
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-sm border-b border-slate-200">
                  <th className="p-4 font-medium">Container ID</th>
                  <th className="p-4 font-medium">Destination</th>
                  <th className="p-4 font-medium">Current Temp</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">QC Status</th>
                  <th className="p-4 font-medium">ETA</th>
                </tr>
              </thead>
              <tbody>
                {containers.map((c, i) => (
                  <tr key={i} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="p-4 font-bold text-text">{c.id}</td>
                    <td className="p-4 text-slate-600">{c.destination}</td>
                    <td className="p-4">
                      <span className={`font-bold ${c.status === 'Warning' ? 'text-amber-500' : 'text-sky-500'}`}>
                        {c.temp}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`text-xs font-bold px-2 py-1 rounded-md ${
                        c.status === 'Stable' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700 animate-pulse'
                      }`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`flex items-center gap-1 text-sm font-medium ${
                        c.quality === 'Passed' ? 'text-emerald-600' : 'text-amber-600'
                      }`}>
                        {c.quality === 'Passed' && <ShieldCheck className="w-4 h-4"/>}
                        {c.quality}
                      </span>
                    </td>
                    <td className="p-4 text-slate-500">{c.eta}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Temperature Stability Chart Mock */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <ThermometerSnowflake className="w-5 h-5 text-accent" /> Temperature Stability
            </h2>
            <p className="text-xs text-muted mt-1">Fleet average past 48 hours</p>
          </div>
          <div className="p-5 flex-1 relative min-h-[300px] flex items-end">
            {/* Grid */}
            <div className="absolute inset-0 p-5 pointer-events-none border-b border-l border-slate-200 ml-8 mb-8">
              <div className="w-full h-full flex flex-col justify-between">
                <div className="w-full border-t border-slate-100 relative"><span className="absolute -left-10 -top-2 text-xs text-slate-400">-17°C</span></div>
                <div className="w-full border-t border-red-200 relative"><span className="absolute -left-10 -top-2 text-xs text-red-400">-18°C</span></div>
                <div className="w-full border-t border-slate-100 relative"><span className="absolute -left-10 -top-2 text-xs text-slate-400">-19°C</span></div>
              </div>
            </div>
            {/* Safe Zone */}
            <div className="absolute left-8 right-5 top-[33%] h-[33%] bg-emerald-50 opacity-50 pointer-events-none"></div>
            
            {/* SVG Line */}
            <svg className="absolute inset-0 w-full h-full pt-5 pr-5 pb-8 pl-8" preserveAspectRatio="none">
              <path d="M 0,150 Q 50,140 100,160 T 200,150 T 300,170 T 400,150 T 500,140 T 600,150 T 700,180" fill="none" stroke="#0ea5e9" strokeWidth="3" />
            </svg>

            {/* X Axis */}
            <div className="absolute bottom-2 left-8 right-5 flex justify-between text-xs text-slate-400">
              <span>-48h</span>
              <span>-24h</span>
              <span>Now</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

export default LogisticsPorts;
