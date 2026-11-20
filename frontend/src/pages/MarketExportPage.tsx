import React, { useState } from 'react';
import { ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart } from 'recharts';
import { IndianRupee, TrendingUp, Globe, ShoppingCart, DollarSign, Activity, AlertCircle } from 'lucide-react';

const priceForecastData = [
  { month: 'Jan', historical: 380, predicted: 390 },
  { month: 'Feb', historical: 400, predicted: 410 },
  { month: 'Mar', historical: 410, predicted: 425 },
  { month: 'Apr', historical: 405, predicted: 430 },
  { month: 'May', historical: null, predicted: 445 },
  { month: 'Jun', historical: null, predicted: 468 },
];

const exportData = [
  { dest: 'Japan', volume: 1200, value: 4.2 },
  { dest: 'S. Korea', volume: 950, value: 3.1 },
  { dest: 'EU', volume: 800, value: 2.8 },
  { dest: 'USA', volume: 600, value: 2.1 },
];

const marketTableData = [
  { species: 'Yellowfin Tuna', price: '₹420', predPrice: '₹468', sdRatio: '0.8 (High Demand)', expValue: '$4.2M', action: 'EXPORT', actionColor: 'bg-indigo-100 text-indigo-700' },
  { species: 'Indian Mackerel', price: '₹180', predPrice: '₹175', sdRatio: '1.2 (Surplus)', expValue: '$0.8M', action: 'SELL NOW', actionColor: 'bg-rose-100 text-rose-700' },
  { species: 'Sardines', price: '₹120', predPrice: '₹140', sdRatio: '0.9 (Stable)', expValue: '$1.1M', action: 'HOLD', actionColor: 'bg-amber-100 text-amber-700' },
  { species: 'Seer Fish', price: '₹750', predPrice: '₹820', sdRatio: '0.7 (High Demand)', expValue: '$2.5M', action: 'EXPORT', actionColor: 'bg-indigo-100 text-indigo-700' },
];

const StatCard = ({ title, value, sub, icon: Icon, colorClass }: any) => (
  <div className="bg-surface p-5 rounded-xl border border-slate-100 shadow-sm flex items-start justify-between">
    <div>
      <h3 className="text-sm font-medium text-muted mb-1">{title}</h3>
      <div className="text-2xl font-bold text-primary">{value}</div>
      {sub && <div className="text-xs font-medium mt-1">{sub}</div>}
    </div>
    <div className={`p-3 rounded-lg ${colorClass}`}>
      <Icon className="w-5 h-5" />
    </div>
  </div>
);

const MarketExportPage = () => {
  const [activeSpecies, setActiveSpecies] = useState('Yellowfin Tuna');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">Market Intelligence & Export Forecast</h1>
        <p className="text-sm text-muted mt-1">AI-driven price predictions and global trade optimization</p>
      </div>

      {/* 1. Market Summary Header Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Average Local Price" 
          value="₹420 / kg" 
          sub={<span className="text-slate-500">Yellowfin Tuna</span>}
          icon={IndianRupee} 
          colorClass="bg-sky-50 text-accent" 
        />
        <StatCard 
          title="30-Day Predicted Price" 
          value="₹468 / kg" 
          sub={<span className="text-success font-bold">+11.4% Increase</span>}
          icon={TrendingUp} 
          colorClass="bg-emerald-50 text-success" 
        />
        <StatCard 
          title="Export Demand Index" 
          value="HIGH / 87" 
          sub={<span className="text-indigo-500 font-bold">Favorable</span>}
          icon={Activity} 
          colorClass="bg-indigo-50 text-indigo-500" 
        />
        <StatCard 
          title="Top Export Destination" 
          value="Japan" 
          sub={<span className="text-slate-500">followed by S. Korea</span>}
          icon={Globe} 
          colorClass="bg-amber-50 text-warning" 
        />
      </div>

      {/* 2. Analytics Body Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Column: Fish Price Forecast */}
        <div className="bg-surface rounded-xl shadow-sm border border-slate-100 flex flex-col">
          <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-success" />
              Fish Price Forecast (XGBoost)
            </h2>
            <select className="text-sm border-slate-200 rounded-lg bg-white text-muted px-2 py-1 outline-none">
              <option>Yellowfin Tuna</option>
              <option>Sardines</option>
            </select>
          </div>
          <div className="p-6 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={priceForecastData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} tickFormatter={(val) => `₹${val}`} />
                <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Legend iconType="circle" />
                <Bar yAxisId="left" dataKey="historical" fill="#bae6fd" name="Historical Price" radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Line yAxisId="left" type="monotone" dataKey="predicted" stroke="#06b6d4" strokeWidth={3} strokeDasharray="5 5" name="Predicted Trend" dot={{r: 4}} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Column: Export Value & Volume Predictor */}
        <div className="bg-surface rounded-xl shadow-sm border border-slate-100 flex flex-col">
          <div className="p-4 border-b border-slate-100 bg-slate-50">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <Globe className="w-5 h-5 text-indigo-500" />
              Export Value & Volume Predictor
            </h2>
          </div>
          <div className="p-6 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={exportData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="dest" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <YAxis yAxisId="left" orientation="left" stroke="#10b981" axisLine={false} tickLine={false} tickFormatter={(val) => `${val}T`} />
                <YAxis yAxisId="right" orientation="right" stroke="#6366f1" axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}M`} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Legend iconType="circle" />
                <Bar yAxisId="left" dataKey="volume" fill="#10b981" name="Volume (Tons)" radius={[4, 4, 0, 0]} maxBarSize={30} />
                <Bar yAxisId="right" dataKey="value" fill="#6366f1" name="Value ($ USD)" radius={[4, 4, 0, 0]} maxBarSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* 3. Local & Global Market Table */}
      <div className="bg-surface rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50">
          <h2 className="text-lg font-bold text-primary flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-warning" />
            Local & Global Market Intel
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-xs uppercase tracking-wider text-muted border-b border-slate-100">
                <th className="p-4 font-semibold">Species Name</th>
                <th className="p-4 font-semibold">Current Local Price</th>
                <th className="p-4 font-semibold">Predicted (30D)</th>
                <th className="p-4 font-semibold">Supply/Demand</th>
                <th className="p-4 font-semibold">Pred. Export Value</th>
                <th className="p-4 font-semibold text-center">Optimal Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {marketTableData.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-medium text-slate-800">{row.species}</td>
                  <td className="p-4 font-semibold">{row.price}</td>
                  <td className="p-4 font-bold text-accent">{row.predPrice}</td>
                  <td className="p-4 text-muted">{row.sdRatio}</td>
                  <td className="p-4 text-success font-medium">{row.expValue}</td>
                  <td className="p-4 text-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide ${row.actionColor}`}>
                      {row.action}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default MarketExportPage;
