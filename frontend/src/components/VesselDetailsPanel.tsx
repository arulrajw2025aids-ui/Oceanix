import React from 'react';
import { type DataDockedVessel } from '../services/dataDockedService';
import { Ship, X, Navigation, Compass, AlertCircle, Clock } from 'lucide-react';

interface VesselDetailsPanelProps {
  vessel: DataDockedVessel | null;
  onClose: () => void;
}

export const VesselDetailsPanel: React.FC<VesselDetailsPanelProps> = ({ vessel, onClose }) => {
  return (
    <div className={`w-80 bg-surface border-l border-slate-200 transition-all duration-300 transform flex flex-col h-full ${vessel ? 'translate-x-0' : 'translate-x-full hidden'}`}>
      {vessel && (
        <div className="p-5 h-full flex flex-col overflow-y-auto">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-lg text-primary flex items-center gap-2">
              <Ship className="w-5 h-5 text-accent" /> Vessel Details
            </h3>
            <button onClick={onClose} className="text-muted hover:text-danger transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4 flex-1">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 shadow-sm">
              <h2 className="text-xl font-bold text-primary mb-1">{vessel.name}</h2>
              {(vessel as any).synthetic && (
                <div className="mb-3 text-[10px] uppercase font-bold text-amber-700 bg-amber-100 border border-amber-300 rounded px-2 py-0.5 inline-flex items-center gap-1 shadow-sm">
                  <span>⚠</span> DEMO / SIMULATED DATA
                </div>
              )}
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2 py-0.5 bg-accent/10 text-accent text-xs font-bold rounded">
                  {vessel.shipType || 'Unknown Type'}
                </span>
                {vessel.navigationalStatus && (
                  <span className="text-xs text-muted flex items-center gap-1">
                    <span className={`w-2 h-2 rounded-full ${vessel.speed > 0 ? 'bg-success' : 'bg-warning'}`}></span>
                    {vessel.navigationalStatus}
                  </span>
                )}
              </div>
              
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <div className="text-xs text-muted">IMO</div>
                  <div className="font-semibold">{vessel.imo || '-'}</div>
                </div>
                <div>
                  <div className="text-xs text-muted">MMSI</div>
                  <div className="font-semibold">{vessel.mmsi || '-'}</div>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 shadow-sm">
              <h4 className="font-semibold text-sm mb-3 flex items-center gap-2"><Navigation className="w-4 h-4 text-muted" /> Navigation</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-xs text-muted">Speed</div>
                  <div className="font-bold text-primary">{vessel.speed} <span className="text-xs font-normal">knots</span></div>
                </div>
                <div>
                  <div className="text-xs text-muted">Heading</div>
                  <div className="font-bold text-primary">{vessel.heading}°</div>
                </div>
                <div>
                  <div className="text-xs text-muted">Course</div>
                  <div className="font-bold text-primary">{vessel.course}°</div>
                </div>
                <div>
                  <div className="text-xs text-muted">Coordinates</div>
                  <div className="font-mono text-xs">{vessel.latitude.toFixed(4)}, {vessel.longitude.toFixed(4)}</div>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 shadow-sm">
              <h4 className="font-semibold text-sm mb-3 flex items-center gap-2"><Compass className="w-4 h-4 text-muted" /> Voyage</h4>
              <div className="space-y-3 text-sm">
                <div>
                  <div className="text-xs text-muted">Destination</div>
                  <div className="font-semibold truncate" title={vessel.destination}>{vessel.destination || '-'}</div>
                </div>
                <div>
                  <div className="text-xs text-muted">Last Port</div>
                  <div className="font-semibold truncate" title={vessel.lastPort}>{vessel.lastPort || '-'}</div>
                </div>
              </div>
            </div>
            
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 shadow-sm">
              <h4 className="font-semibold text-sm mb-3 flex items-center gap-2"><AlertCircle className="w-4 h-4 text-muted" /> Telemetry</h4>
              <div className="space-y-3 text-sm">
                <div>
                  <div className="text-xs text-muted">Data Source</div>
                  <div className="font-medium text-accent">{vessel.dataSource || '-'}</div>
                </div>
                <div>
                  <div className="text-xs text-muted flex items-center gap-1"><Clock className="w-3 h-3"/> Last Updated</div>
                  <div className="font-medium text-muted">{(vessel as any).timestamp || vessel.updateTime || vessel.positionReceived || '-'}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
