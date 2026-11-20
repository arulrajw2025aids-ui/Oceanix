import React from 'react';
import { 
  BrainCircuit, 
  Map as MapIcon, 
  CloudLightning, 
  Navigation, 
  Fish, 
  Anchor, 
  TrendingUp, 
  DollarSign, 
  AlertTriangle,
  ArrowDown,
  Database,
  Activity,
  CheckCircle,
  Ship,
  Info,
  Clock,
  MapPin,
  ShieldAlert,
  Droplet,
  ArrowRight,
  Wind
} from 'lucide-react';

const FishermanAbout = () => {
  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in pb-12">
      {/* HEADER SECTION */}
      <div className="bg-gradient-to-r from-sky-900 to-blue-800 rounded-3xl p-8 md:p-12 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-1/4 w-48 h-48 bg-cyan-400/20 rounded-full blur-2xl"></div>
        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
              <Info className="w-6 h-6 text-sky-100" />
            </div>
            <span className="text-sky-200 font-semibold tracking-wider text-sm uppercase">About Dashboard</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">Fisherman Dashboard <br/><span className="text-cyan-300">Smart Fishing Assistant</span></h1>
          <p className="text-sky-100 text-lg leading-relaxed">
            The Oceanix Fisherman Dashboard is an AI-powered marine intelligence system designed to help fishermen identify better fishing opportunities, understand fish movement, monitor sea conditions, plan fishing trips, and receive safety alerts.
          </p>
        </div>
      </div>

      {/* 9. IMPORTANT INFORMATION LABELS */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-wrap gap-4 items-center justify-center">
        <span className="text-sm font-medium text-slate-500 mr-2">Information Key:</span>
        <span className="px-3 py-1 bg-sky-50 text-sky-600 rounded-full text-xs font-bold border border-sky-100 flex items-center gap-1">
          <Activity className="w-3 h-3"/> LIVE DATA
        </span>
        <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold border border-indigo-100 flex items-center gap-1">
          <BrainCircuit className="w-3 h-3"/> AI PREDICTION
        </span>
        <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold border border-slate-200 flex items-center gap-1">
          <Database className="w-3 h-3"/> HISTORICAL DATA
        </span>
        <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-bold border border-emerald-100 flex items-center gap-1">
          <CheckCircle className="w-3 h-3"/> RECOMMENDATION
        </span>
        <span className="px-3 py-1 bg-red-50 text-red-600 rounded-full text-xs font-bold border border-red-100 flex items-center gap-1">
          <AlertTriangle className="w-3 h-3"/> SAFETY ALERT
        </span>
      </div>

      {/* 1. WHAT CAN IT DO? */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
          <Anchor className="w-6 h-6 text-accent" /> What can it do?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { icon: <Fish className="w-6 h-6 text-indigo-500" />, title: "Fish Availability Prediction", desc: "Predicts the probability of fish availability in different marine zones.", badge: "AI PREDICTION", badgeColor: "bg-indigo-50 text-indigo-600 border-indigo-100" },
            { icon: <Navigation className="w-6 h-6 text-indigo-500" />, title: "Fish Migration Prediction", desc: "Predicts where fish may move based on historical and environmental patterns.", badge: "AI PREDICTION", badgeColor: "bg-indigo-50 text-indigo-600 border-indigo-100" },
            { icon: <CheckCircle className="w-6 h-6 text-emerald-500" />, title: "Smart Zone Recommendation", desc: "Identifies the most promising fishing zones to maximize your catch.", badge: "RECOMMENDATION", badgeColor: "bg-emerald-50 text-emerald-600 border-emerald-100" },
            { icon: <MapIcon className="w-6 h-6 text-sky-500" />, title: "Live Marine Map", desc: "Displays vessels, fishing zones, marine boundaries, and ocean info.", badge: "LIVE DATA", badgeColor: "bg-sky-50 text-sky-600 border-sky-100" },
            { icon: <CloudLightning className="w-6 h-6 text-sky-500" />, title: "Weather & Ocean", desc: "Shows wind speed, wave height, water temperature, and sea conditions.", badge: "LIVE DATA", badgeColor: "bg-sky-50 text-sky-600 border-sky-100" },
            { icon: <TrendingUp className="w-6 h-6 text-indigo-500" />, title: "Catch Prediction", desc: "Estimates the expected catch based on historical and current marine data.", badge: "AI PREDICTION", badgeColor: "bg-indigo-50 text-indigo-600 border-indigo-100" },
            { icon: <Ship className="w-6 h-6 text-slate-500" />, title: "Trip Planning", desc: "Estimates distance, travel time, fuel consumption, and expected catch." },
            { icon: <DollarSign className="w-6 h-6 text-slate-500" />, title: "Market Price Information", desc: "Displays current fish prices and helps fishermen understand price trends." },
            { icon: <ShieldAlert className="w-6 h-6 text-red-500" />, title: "Safety & Boundary Alerts", desc: "Warns about dangerous sea conditions and proximity to restricted areas.", badge: "SAFETY ALERT", badgeColor: "bg-red-50 text-red-600 border-red-100" },
          ].map((feature, idx) => (
            <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md hover:border-accent/30 transition-all group">
              <div className="flex justify-between items-start mb-4">
                <div className="bg-slate-50 p-3 rounded-xl group-hover:bg-sky-50 transition-colors">
                  {feature.icon}
                </div>
                {feature.badge && (
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold border ${feature.badgeColor}`}>
                    {feature.badge}
                  </span>
                )}
              </div>
              <h3 className="text-lg font-bold text-text mb-2">{feature.title}</h3>
              <p className="text-sm text-muted leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 2. HOW DOES IT WORK? */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
          <h2 className="text-2xl font-bold text-primary mb-6 flex items-center gap-2">
            <Activity className="w-6 h-6 text-accent" /> How does it work?
          </h2>
          <div className="space-y-2 relative before:absolute before:inset-0 before:ml-6 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-sky-100 before:via-sky-200 before:to-emerald-200">
            {[
              { title: "Marine Data Collection", desc: "Gathers live and historical info from oceans, satellites, and vessels.", icon: <Database className="w-5 h-5 text-sky-500"/> },
              { title: "Data Processing", desc: "Cleans and organizes the gathered data for analysis.", icon: <Activity className="w-5 h-5 text-sky-500"/> },
              { title: "AI/ML Analysis", desc: "Artificial Intelligence studies patterns and trends.", icon: <BrainCircuit className="w-5 h-5 text-indigo-500"/> },
              { title: "Predictions Generated", desc: "Forecasts fish availability and migration paths.", icon: <TrendingUp className="w-5 h-5 text-indigo-500"/> },
              { title: "Zone Recommendations", desc: "Calculates the best locations to fish today.", icon: <MapPin className="w-5 h-5 text-emerald-500"/> },
              { title: "Weather & Safety Check", desc: "Verifies sea conditions are safe for the trip.", icon: <ShieldAlert className="w-5 h-5 text-red-500"/> },
              { title: "Smart Fishing Decision", desc: "You receive a clear, actionable dashboard recommendation.", icon: <CheckCircle className="w-5 h-5 text-emerald-500"/> },
            ].map((step, idx) => (
              <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                <div className="flex items-center justify-center w-12 h-12 rounded-full border-4 border-white bg-slate-50 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 group-hover:scale-110 transition-transform">
                  {step.icon}
                </div>
                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] p-4 rounded-2xl border border-slate-100 bg-slate-50 group-hover:bg-white group-hover:shadow-sm transition-all">
                  <h3 className="font-bold text-text text-sm mb-1">{step.title}</h3>
                  <p className="text-xs text-muted">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. DATA USED BY OCEANIX & 4. HOW AI HELPS */}
        <div className="space-y-8">
          <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200 shadow-inner">
            <h2 className="text-2xl font-bold text-primary mb-6 flex items-center gap-2">
              <Database className="w-6 h-6 text-accent" /> Data Used By Oceanix
            </h2>
            <div className="grid grid-cols-2 gap-3 mb-6">
              {[
                { name: "Vessel/AIS Data", type: "Live" },
                { name: "Weather Data", type: "Live" },
                { name: "Ocean Temperature", type: "Live" },
                { name: "Wave & Wind Info", type: "Live" },
                { name: "Market Price Data", type: "Live" },
                { name: "Historical Catch", type: "History" },
                { name: "Fish Species Data", type: "History" },
                { name: "Migration Patterns", type: "History" },
                { name: "Fishing Zones", type: "Map" },
                { name: "Marine Boundaries", type: "Map" },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                  {item.type === 'Live' && <Activity className="w-4 h-4 text-sky-500" />}
                  {item.type === 'History' && <Database className="w-4 h-4 text-slate-400" />}
                  {item.type === 'Map' && <MapIcon className="w-4 h-4 text-emerald-500" />}
                  <span className="text-sm font-medium text-text">{item.name}</span>
                </div>
              ))}
            </div>
            <p className="text-sm text-muted leading-relaxed">
              The system combines these diverse data sources to create a comprehensive understanding of the marine environment at any given time.
            </p>
          </div>

          <div className="bg-gradient-to-br from-indigo-50 to-white p-8 rounded-3xl border border-indigo-100 shadow-sm">
            <h2 className="text-2xl font-bold text-indigo-900 mb-4 flex items-center gap-2">
              <BrainCircuit className="w-6 h-6 text-indigo-600" /> How AI Helps You
            </h2>
            <p className="text-slate-600 mb-6 leading-relaxed">
              AI analyzes historical and real-time marine information to identify patterns that humans cannot see, generating highly accurate predictions.
            </p>
            <div className="bg-white p-4 rounded-2xl border border-indigo-100 mb-6 shadow-sm relative italic text-indigo-900 text-sm">
              "Based on historical catch records, ocean conditions, fish movement patterns, and current marine data, Oceanix predicts that Zone A has high tuna availability during the recommended fishing period."
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-sm font-bold text-indigo-700 bg-indigo-100/50 p-4 rounded-xl">
              <div className="flex flex-col items-center"><Database className="w-5 h-5 mb-1"/> Analysis</div>
              <ArrowRight className="hidden sm:block w-4 h-4 text-indigo-300"/>
              <ArrowDown className="sm:hidden w-4 h-4 text-indigo-300"/>
              <div className="flex flex-col items-center"><BrainCircuit className="w-5 h-5 mb-1"/> Prediction</div>
              <ArrowRight className="hidden sm:block w-4 h-4 text-indigo-300"/>
              <ArrowDown className="sm:hidden w-4 h-4 text-indigo-300"/>
              <div className="flex flex-col items-center"><TrendingUp className="w-5 h-5 mb-1"/> Confidence</div>
              <ArrowRight className="hidden sm:block w-4 h-4 text-indigo-300"/>
              <ArrowDown className="sm:hidden w-4 h-4 text-indigo-300"/>
              <div className="flex flex-col items-center"><CheckCircle className="w-5 h-5 mb-1 text-emerald-600"/> Recommendation</div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. DAILY FISHING DECISION & 6. EXAMPLE RECOMMENDATION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Daily Workflow */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
          <h2 className="text-2xl font-bold text-primary mb-6 flex items-center gap-2">
            <Ship className="w-6 h-6 text-accent" /> Daily Fishing Decision Workflow
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { step: 1, text: "Login to Oceanix" },
              { step: 2, text: "Check today's AI recommendation" },
              { step: 3, text: "Check fish availability map" },
              { step: 4, text: "Check fish migration trends" },
              { step: 5, text: "Select recommended fishing zone" },
              { step: 6, text: "Check weather & sea conditions" },
              { step: 7, text: "Calculate trip & fuel requirements" },
              { step: 8, text: "Go fishing with live monitoring" },
              { step: 9, text: "Receive safety & boundary alerts" },
              { step: 10, text: "Check catch & market information" },
            ].map((item, idx) => (
              <div key={idx} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-accent/30 transition-colors">
                <div className="w-8 h-8 rounded-full bg-accent text-white flex items-center justify-center font-bold shrink-0 text-sm">
                  {item.step}
                </div>
                <span className="text-sm font-medium text-slate-700">{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Example Recommendation */}
        <div className="bg-gradient-to-b from-sky-50 to-white p-8 rounded-3xl shadow-sm border border-sky-100 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-bold text-primary mb-6 flex items-center gap-2">
              <CheckCircle className="w-6 h-6 text-emerald-500" /> Example AI Recommendation
            </h2>
            
            <div className="bg-white rounded-2xl p-5 shadow-md border border-slate-200 mb-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-2 h-full bg-emerald-500"></div>
              <h3 className="font-bold text-lg mb-4">Today's AI Recommendation</h3>
              <p className="text-sm text-slate-600 mb-4 font-medium">High tuna availability predicted in <strong className="text-primary">Zone A</strong>.</p>
              
              <div className="space-y-3 mb-4">
                <div className="flex justify-between items-center text-sm border-b border-slate-50 pb-2">
                  <span className="text-muted flex items-center gap-2"><Clock className="w-4 h-4"/> Time</span>
                  <span className="font-bold text-text">5:00 AM – 10:00 AM</span>
                </div>
                <div className="flex justify-between items-center text-sm border-b border-slate-50 pb-2">
                  <span className="text-muted flex items-center gap-2"><MapPin className="w-4 h-4"/> Distance</span>
                  <span className="font-bold text-text">18 km</span>
                </div>
                <div className="flex justify-between items-center text-sm border-b border-slate-50 pb-2">
                  <span className="text-muted flex items-center gap-2"><Fish className="w-4 h-4"/> Expected Catch</span>
                  <span className="font-bold text-emerald-600">High</span>
                </div>
                <div className="flex justify-between items-center text-sm border-b border-slate-50 pb-2">
                  <span className="text-muted flex items-center gap-2"><Wind className="w-4 h-4"/> Sea Condition</span>
                  <span className="font-bold text-sky-600">Safe</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted flex items-center gap-2"><BrainCircuit className="w-4 h-4"/> AI Confidence</span>
                  <span className="font-bold text-indigo-600">91%</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 flex items-start gap-3">
            <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-800 leading-relaxed font-medium">
              AI recommendations are decision-support information and should be combined with local knowledge and official marine safety advisories.
            </p>
          </div>
        </div>

      </div>

      {/* 7. BENEFITS FOR FISHERMEN */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-accent" /> Benefits for Fishermen
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { title: "Reduce Fuel Use", icon: <Droplet className="w-5 h-5" /> },
            { title: "Find Promising Zones", icon: <MapPin className="w-5 h-5" /> },
            { title: "Improve Planning", icon: <Clock className="w-5 h-5" /> },
            { title: "Track Fish Movement", icon: <Navigation className="w-5 h-5" /> },
            { title: "Monitor Conditions", icon: <CloudLightning className="w-5 h-5" /> },
            { title: "Improve Safety", icon: <ShieldAlert className="w-5 h-5" /> },
            { title: "Reduce Uncertainty", icon: <Activity className="w-5 h-5" /> },
            { title: "Data-Driven Choices", icon: <Database className="w-5 h-5" /> },
            { title: "Improve Efficiency", icon: <TrendingUp className="w-5 h-5" /> },
            { title: "Increase Income", icon: <DollarSign className="w-5 h-5" /> },
          ].map((benefit, idx) => (
            <div key={idx} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center justify-center text-center gap-3 hover:-translate-y-1 transition-transform cursor-default">
              <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                {benefit.icon}
              </div>
              <span className="text-sm font-bold text-slate-700">{benefit.title}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 8. DASHBOARD MODULES */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
        <h2 className="text-2xl font-bold text-primary mb-6 flex items-center gap-2">
          <Layers className="w-6 h-6 text-accent" /> Dashboard Navigation Modules
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { name: "Dashboard", desc: "Your main overview with daily KPI summaries and AI recommendations.", icon: <Activity className="w-5 h-5 text-accent"/> },
            { name: "Live Marine Map", desc: "Interactive 3D map showing vessels, zones, and real-time data.", icon: <MapIcon className="w-5 h-5 text-sky-500"/> },
            { name: "Fish Availability", desc: "AI predictions of where fish are most likely to be found today.", icon: <Fish className="w-5 h-5 text-indigo-500"/> },
            { name: "Fish Migration", desc: "Track how different species are moving across the ocean.", icon: <Navigation className="w-5 h-5 text-indigo-500"/> },
            { name: "Fishing Zones", desc: "Detailed breakdown of designated areas and their current viability.", icon: <Anchor className="w-5 h-5 text-emerald-500"/> },
            { name: "Weather & Ocean", desc: "Live atmospheric and oceanic conditions crucial for safety.", icon: <CloudLightning className="w-5 h-5 text-sky-500"/> },
            { name: "Alerts & Settings", desc: "Manage your safety notifications and application preferences.", icon: <ShieldAlert className="w-5 h-5 text-red-500"/> },
          ].map((module, idx) => (
            <div key={idx} className="flex items-start gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
              <div className="bg-white p-2 rounded-lg shadow-sm border border-slate-100 mt-1">
                {module.icon}
              </div>
              <div>
                <h4 className="font-bold text-text text-md mb-1">{module.name}</h4>
                <p className="text-sm text-muted leading-relaxed">{module.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

// Simple Layers icon since it wasn't imported from lucide-react above
const Layers = (props: any) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polygon points="12 2 2 7 12 12 22 7 12 2" />
    <polyline points="2 12 12 17 22 12" />
    <polyline points="2 17 12 22 22 17" />
  </svg>
)

export default FishermanAbout;
