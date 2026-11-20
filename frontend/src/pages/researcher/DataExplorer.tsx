import { useState } from 'react';
import { 
  Database, 
  Search, 
  Download, 
  Filter, 
  ChevronDown,
  FileCode,
  FileSpreadsheet
} from 'lucide-react';

const DataExplorer = () => {
  const [activeTab, setActiveTab] = useState('telemetry');

  return (
    <div className="space-y-6 max-w-7xl mx-auto flex flex-col h-[calc(100vh-120px)]">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-primary">Raw Data Explorer</h1>
          <p className="text-muted text-sm mt-1">Query, filter, and export raw marine telemetry and environmental datasets</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow-sm hover:bg-slate-50 transition-colors">
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Export CSV
          </button>
          <button className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow-sm hover:bg-slate-50 transition-colors">
            <FileCode className="w-4 h-4 text-amber-600" /> Export JSON
          </button>
        </div>
      </div>

      {/* Query Builder */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 shrink-0">
        <div className="flex flex-wrap gap-4 items-end">
          
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Dataset</label>
            <div className="relative">
              <select 
                className="w-48 appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-2 pl-3 pr-8 rounded-xl text-sm font-medium focus:outline-none focus:border-accent"
                value={activeTab}
                onChange={(e) => setActiveTab(e.target.value)}
              >
                <option value="telemetry">Species Telemetry</option>
                <option value="environment">Environmental Sensors</option>
                <option value="pollution">Pollution Samples</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Date Range</label>
            <input type="date" className="bg-slate-50 border border-slate-200 text-slate-700 py-1.5 px-3 rounded-xl text-sm font-medium focus:outline-none focus:border-accent" defaultValue="2024-01-01" />
            <span className="text-slate-400 mx-2">-</span>
            <input type="date" className="bg-slate-50 border border-slate-200 text-slate-700 py-1.5 px-3 rounded-xl text-sm font-medium focus:outline-none focus:border-accent" defaultValue="2024-12-31" />
          </div>

          <div className="space-y-1 flex-1 min-w-[200px]">
            <label className="text-xs font-bold text-slate-500 uppercase">Filter by Tag ID / Region</label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="text" placeholder="e.g. TAG-BFT-902 or 'Pacific'" className="w-full bg-slate-50 border border-slate-200 text-slate-700 py-2 pl-9 pr-3 rounded-xl text-sm focus:outline-none focus:border-accent" />
            </div>
          </div>

          <button className="bg-primary text-white px-6 py-2 rounded-xl text-sm font-bold shadow-sm hover:bg-primary/90 transition-colors flex items-center gap-2 h-[38px]">
            <Database className="w-4 h-4" /> Run Query
          </button>

        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col flex-1 min-h-0">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
          <span className="text-sm font-medium text-slate-600">Showing 100 of 1.4M records (0.42s)</span>
          <button className="text-slate-500 hover:text-primary flex items-center gap-1 text-sm font-medium">
            <Filter className="w-4 h-4" /> Add Columns
          </button>
        </div>
        
        <div className="flex-1 overflow-auto">
          {activeTab === 'telemetry' ? (
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead className="sticky top-0 bg-white shadow-sm z-10">
                <tr className="text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                  <th className="p-4 font-bold">Timestamp (UTC)</th>
                  <th className="p-4 font-bold">Tag ID</th>
                  <th className="p-4 font-bold">Species</th>
                  <th className="p-4 font-bold">Latitude</th>
                  <th className="p-4 font-bold">Longitude</th>
                  <th className="p-4 font-bold">Depth (m)</th>
                  <th className="p-4 font-bold">Water Temp (°C)</th>
                </tr>
              </thead>
              <tbody className="text-sm text-slate-700 font-mono">
                {[...Array(20)].map((_, i) => (
                  <tr key={i} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="p-4">2024-10-24 14:{Math.floor(Math.random() * 60).toString().padStart(2, '0')}:00</td>
                    <td className="p-4 text-indigo-600 font-bold">TAG-BFT-{Math.floor(Math.random() * 900) + 100}</td>
                    <td className="p-4 font-sans font-medium text-slate-600">Bluefin Tuna</td>
                    <td className="p-4">34.{Math.floor(Math.random() * 9999)} N</td>
                    <td className="p-4">138.{Math.floor(Math.random() * 9999)} E</td>
                    <td className="p-4 text-right">{(Math.random() * 200).toFixed(1)}</td>
                    <td className="p-4 text-right text-emerald-600">{(12 + Math.random() * 10).toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400">
              Select Dataset...
            </div>
          )}
        </div>
        
        {/* Pagination mock */}
        <div className="p-4 border-t border-slate-100 flex justify-between items-center bg-white shrink-0">
          <button className="text-sm font-medium text-slate-500 hover:text-primary" disabled>Previous</button>
          <div className="flex gap-1">
            <span className="w-8 h-8 flex items-center justify-center bg-accent text-white rounded-lg text-sm font-bold shadow-sm">1</span>
            <span className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium cursor-pointer">2</span>
            <span className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium cursor-pointer">3</span>
            <span className="w-8 h-8 flex items-center justify-center text-slate-400 text-sm">...</span>
            <span className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium cursor-pointer">14k</span>
          </div>
          <button className="text-sm font-medium text-primary hover:text-primary/80">Next</button>
        </div>

      </div>

    </div>
  );
};

export default DataExplorer;
