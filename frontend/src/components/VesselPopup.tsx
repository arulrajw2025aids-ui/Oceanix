import React from 'react';
import { type DataDockedVessel } from '../services/dataDockedService';

interface VesselPopupProps {
  vessel: DataDockedVessel;
  onViewDetails: (vessel: DataDockedVessel) => void;
}

export const VesselPopup: React.FC<VesselPopupProps> = ({ vessel, onViewDetails }) => {
  return (
    <div className="w-64 text-sm font-sans">
      <div className="border-b border-slate-200 pb-2 mb-3 font-bold tracking-wider text-xs text-muted uppercase">
        VESSEL DETAILS
      </div>
      
      <h3 className="font-bold text-lg text-primary leading-tight mb-4 flex items-start gap-2">
        <span className="text-xl">🚢</span> {vessel.name}
      </h3>
      
      <div className="space-y-3 mb-4 border-t border-b border-slate-100 py-4">
        
        <div className="flex flex-col">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Type</span>
          <span className="font-semibold text-sm text-slate-700">{vessel.shipType || 'N/A'}</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">MMSI</span>
            <span className="font-semibold text-sm text-slate-700">{vessel.mmsi || 'N/A'}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">IMO</span>
            <span className="font-semibold text-sm text-slate-700">{vessel.imo || 'N/A'}</span>
          </div>
        </div>

        <div className="flex flex-col">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Flag</span>
          <span className="font-semibold text-sm text-slate-700">{vessel.flag === 'IN' ? '🇮🇳 India' : vessel.flag || 'N/A'}</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Speed</span>
            <span className="font-semibold text-sm text-slate-700">{vessel.speed ? `${vessel.speed.toFixed(1)} knots` : 'N/A'}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Heading</span>
            <span className="font-semibold text-sm text-slate-700">{vessel.heading != null ? `${Math.round(vessel.heading)}°` : 'N/A'}</span>
          </div>
        </div>

        <div className="flex flex-col">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Position</span>
          <span className="font-mono font-semibold text-xs text-slate-700">
            {vessel.latitude != null ? `${Math.abs(vessel.latitude).toFixed(4)}° ${vessel.latitude >= 0 ? 'N' : 'S'}` : 'N/A'}, 
            {' '}
            {vessel.longitude != null ? `${Math.abs(vessel.longitude).toFixed(4)}° ${vessel.longitude >= 0 ? 'E' : 'W'}` : 'N/A'}
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Region</span>
          <span className="font-semibold text-sm text-slate-700">{(vessel as any).region || 'N/A'}</span>
        </div>

        <div className="flex flex-col">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Source</span>
          <span className="font-semibold text-sm text-slate-700">{(vessel as any).source || 'N/A'}</span>
        </div>

        <div className="flex flex-col">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Status</span>
          <span className="font-semibold text-sm text-slate-700">{(vessel as any).synthetic ? 'SIMULATED VESSEL' : 'LIVE VESSEL'}</span>
        </div>

      </div>

      {(vessel as any).synthetic && (
        <div className="mb-4 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-2 flex items-center justify-center gap-2 shadow-sm tracking-wide">
          <span>🟡</span> DEMO / SIMULATED DATA
        </div>
      )}
      
      <button 
        onClick={() => onViewDetails(vessel)}
        className="w-full bg-slate-100 hover:bg-slate-200 text-primary font-bold text-xs py-3 rounded transition-colors tracking-wide uppercase border border-slate-200 shadow-sm"
      >
        VIEW FULL DETAILS
      </button>
    </div>
  );
};
