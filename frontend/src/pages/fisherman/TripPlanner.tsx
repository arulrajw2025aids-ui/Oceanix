import { useState } from 'react';
import { 
  Calculator, 
  MapPin, 
  Fish, 
  Fuel, 
  Clock, 
  DollarSign, 
  TrendingUp,
  Ship,
  BrainCircuit,
  ArrowRight
} from 'lucide-react';

const TripPlanner = () => {
  const [isCalculated, setIsCalculated] = useState(false);

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    setIsCalculated(true);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-primary">Catch & Trip Planner</h1>
        <p className="text-muted text-sm mt-1">Estimate costs and potential revenue for your next trip</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Planner Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <Calculator className="w-5 h-5 text-accent" /> Trip Parameters
            </h2>
          </div>
          <div className="p-6">
            <form onSubmit={handleCalculate} className="space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Target Species</label>
                  <select className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-accent">
                    <option>Tuna</option>
                    <option>Sardine</option>
                    <option>Mackerel</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Fishing Zone</label>
                  <select className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-accent">
                    <option>Zone A (18km)</option>
                    <option>Zone B (25km)</option>
                    <option>Zone C (31km)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Starting Port</label>
                  <select className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-accent">
                    <option>Chennai Port</option>
                    <option>Kochi Port</option>
                    <option>Tuticorin Port</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Trip Duration (Hours)</label>
                  <input type="number" defaultValue={8} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-accent" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Boat Fuel Capacity (L)</label>
                  <input type="number" defaultValue={200} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-accent" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Est. Consumption (L/hr)</label>
                  <input type="number" defaultValue={15} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-accent" />
                </div>
              </div>

              <button type="submit" className="w-full mt-4 bg-accent hover:bg-sky-600 text-white font-bold py-3 rounded-xl transition-colors shadow-sm flex items-center justify-center gap-2">
                <Calculator className="w-5 h-5" /> Calculate Trip Estimates
              </button>
            </form>
          </div>
        </div>

        {/* Results View */}
        <div className={`bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-500 ${isCalculated ? 'opacity-100 translate-y-0' : 'opacity-50 blur-[2px] pointer-events-none'}`}>
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-500" /> Trip Estimates
            </h2>
          </div>
          
          <div className="p-6 space-y-6">
            
            {/* AI Recommendation */}
            <div className="bg-purple-50 border border-purple-100 rounded-xl p-4 flex items-start gap-3">
              <div className="bg-purple-100 p-2 rounded-lg">
                <BrainCircuit className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h3 className="font-bold text-purple-900 text-sm">AI Recommendation: Best Time to Leave</h3>
                <p className="text-purple-800 text-sm mt-1">Depart between <strong>04:30 AM</strong> and <strong>05:15 AM</strong> to catch the tide, minimizing fuel consumption by ~8% and arriving at peak tuna activity time.</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-xs text-muted flex items-center gap-1 mb-1"><MapPin className="w-3 h-3"/> Distance</p>
                <p className="text-xl font-bold text-text">18 km <span className="text-sm font-normal text-slate-500">one way</span></p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-xs text-muted flex items-center gap-1 mb-1"><Clock className="w-3 h-3"/> Travel Time</p>
                <p className="text-xl font-bold text-text">1h 15m <span className="text-sm font-normal text-slate-500">one way</span></p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-xs text-muted flex items-center gap-1 mb-1"><Fuel className="w-3 h-3"/> Total Fuel Req.</p>
                <p className="text-xl font-bold text-text">45 Liters</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-xs text-muted flex items-center gap-1 mb-1"><DollarSign className="w-3 h-3"/> Est. Fuel Cost</p>
                <p className="text-xl font-bold text-amber-600">₹4,275</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-xs text-muted flex items-center gap-1 mb-1"><Fish className="w-3 h-3"/> Expected Catch</p>
                <p className="text-xl font-bold text-text">85 kg <span className="text-sm font-normal text-slate-500">Tuna</span></p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-xs text-muted flex items-center gap-1 mb-1"><TrendingUp className="w-3 h-3"/> Est. Revenue</p>
                <p className="text-xl font-bold text-text">₹35,700</p>
              </div>

            </div>

            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 flex justify-between items-center">
              <div>
                <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider mb-1">Estimated Profit</p>
                <p className="text-3xl font-black text-emerald-600">₹31,425</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-emerald-700 font-medium">+12% vs avg trip</p>
                <button className="mt-2 text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg font-medium transition-colors shadow-sm">
                  Save Trip Plan
                </button>
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};

export default TripPlanner;
