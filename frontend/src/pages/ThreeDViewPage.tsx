import React from 'react';
import { Compass, Navigation, Play, Pause, AlertTriangle, Info, Map as MapIcon } from 'lucide-react';

const ThreeDViewPage = () => {
  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] relative rounded-2xl overflow-hidden border border-slate-700 bg-secondary shadow-2xl">
      
      {/* 1. Viewport Canvas (Pseudo-3D Ocean Cutaway View) */}
      <div className="absolute inset-0 perspective-[1000px] overflow-hidden bg-gradient-to-b from-sky-300 via-[#0a2540] to-[#040f1a]">
        
        {/* Ocean Layers */}
        <div className="absolute inset-0 flex flex-col justify-between opacity-80 pointer-events-none">
          {/* Sunlight Zone */}
          <div className="flex-1 border-b border-white/10 relative">
            <div className="absolute bottom-2 right-4 text-xs font-bold text-white/50">Sunlight Zone (0 - 200m)</div>
            {/* Flow Path */}
            <svg className="absolute inset-0 w-full h-full">
              <path d="M 0 100 Q 200 50 400 120 T 800 80" fill="none" stroke="#06b6d4" strokeWidth="3" className="animate-pulse drop-shadow-[0_0_8px_#06b6d4]" strokeDasharray="10 5" />
            </svg>
          </div>
          
          {/* Twilight Zone */}
          <div className="flex-1 border-b border-white/10 relative">
            <div className="absolute bottom-2 right-4 text-xs font-bold text-white/50">Twilight Zone (200 - 1000m)</div>
            <svg className="absolute inset-0 w-full h-full">
              <path d="M 200 0 Q 300 100 250 200" fill="none" stroke="#10b981" strokeWidth="2" className="animate-pulse drop-shadow-[0_0_8px_#10b981]" strokeDasharray="8 6" />
            </svg>
          </div>

          {/* Midnight Zone */}
          <div className="flex-1 border-b border-white/10 relative">
            <div className="absolute bottom-2 right-4 text-xs font-bold text-white/30">Midnight Zone (1000 - 4000m)</div>
          </div>

          {/* Hadal Trenches */}
          <div className="flex-1 relative bg-gradient-to-t from-black/80 to-transparent">
            <div className="absolute bottom-6 right-4 text-xs font-bold text-white/20">Hadal Trenches (&gt;6000m)</div>
            {/* Terrain Silhouette */}
            <svg className="absolute bottom-0 w-full h-32 preserve-3d" viewBox="0 0 1000 100" preserveAspectRatio="none">
              <polygon points="0,100 0,60 150,80 300,30 450,90 600,20 800,70 1000,40 1000,100" fill="#020813" />
            </svg>
          </div>
        </div>

        {/* 3D Elements (Fish/Submarines) */}
        <div className="absolute top-[20%] left-[30%] animate-bounce">
          <div className="w-12 h-6 bg-accent/40 rounded-full blur-[2px] shadow-[0_0_15px_#06b6d4]"></div>
          <div className="text-white text-xs mt-1 absolute whitespace-nowrap">Tuna Flow Path</div>
        </div>
        <div className="absolute top-[45%] left-[50%] animate-pulse">
          <div className="w-8 h-8 bg-success/30 rounded-full blur-[4px] shadow-[0_0_20px_#10b981]"></div>
          <div className="text-white/80 text-xs mt-1 absolute whitespace-nowrap">Lanternfish Vertical Migration</div>
        </div>
      </div>

      {/* 2. Floating UI Panels */}
      
      {/* Top Left Navigation Compass Widget */}
      <div className="absolute top-6 left-6 z-10">
        <div className="bg-surface/10 backdrop-blur-md border border-white/20 p-2 rounded-full shadow-lg">
          <Compass className="w-10 h-10 text-white/80" />
        </div>
      </div>

      {/* Top Right Migration Live Feed */}
      <div className="absolute top-6 right-6 z-10 w-80">
        <div className="bg-surface/10 backdrop-blur-md border border-white/20 rounded-xl overflow-hidden shadow-2xl">
          <div className="bg-surface/20 border-b border-white/10 p-3 flex justify-between items-center">
            <h3 className="font-bold text-white flex items-center gap-2 text-sm">
              <Activity className="w-4 h-4 text-accent" /> Migration Live Feed
            </h3>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-danger opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-danger"></span>
            </span>
          </div>
          <div className="p-3 space-y-3">
            <div className="bg-black/20 p-3 rounded-lg border border-white/5 text-sm">
              <div className="flex gap-2 items-start text-white/90">
                <Info className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                <p>1. School of Mackerel moving NE in Sunlight Zone</p>
              </div>
            </div>
            <div className="bg-black/20 p-3 rounded-lg border border-warning/30 text-sm">
              <div className="flex gap-2 items-start text-white/90">
                <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
                <p>2. Deep-sea Anglerfish concentration increase near Hadal Trench</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Bottom Telemetry Bar */}
      <div className="absolute bottom-0 w-full z-10 p-4">
        <div className="bg-surface/10 backdrop-blur-lg border border-white/20 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
          
          <div className="flex gap-6 text-white">
            <div>
              <div className="text-white/50 text-xs font-bold uppercase tracking-wider">Active Corridors</div>
              <div className="text-2xl font-bold text-accent">3</div>
            </div>
            <div className="w-px bg-white/20"></div>
            <div>
              <div className="text-white/50 text-xs font-bold uppercase tracking-wider">Species Tracked</div>
              <div className="text-2xl font-bold text-success">6</div>
            </div>
            <div className="w-px bg-white/20"></div>
            <div>
              <div className="text-white/50 text-xs font-bold uppercase tracking-wider">AI Accuracy</div>
              <div className="text-2xl font-bold text-white">88%</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <select className="bg-black/30 border border-white/20 text-white rounded-lg px-3 py-2 text-sm outline-none focus:border-accent">
              <option>All Depths</option>
              <option>Sunlight (0-200m)</option>
              <option>Twilight (200-1000m)</option>
              <option>Midnight (1000-4000m)</option>
            </select>
            
            <button className="bg-accent hover:bg-accent/80 text-white p-3 rounded-full transition-colors">
              <Pause className="w-5 h-5 fill-current" />
            </button>
          </div>
          
        </div>
      </div>

    </div>
  );
};

// Activity icon missing from lucide import above
import { Activity } from 'lucide-react';

export default ThreeDViewPage;
