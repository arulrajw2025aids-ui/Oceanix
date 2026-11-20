import React from 'react';
import { X, MapPin, Anchor, Fish, Thermometer, Info, Navigation, Activity } from 'lucide-react';
import type { MarineDataPoint } from '../types/marine';

interface MarineDetailsPanelProps {
  feature: MarineDataPoint | any;
  onClose: () => void;
  onZoom: (observation: MarineDataPoint | any) => void;
}

export const MarineDetailsPanel: React.FC<MarineDetailsPanelProps> = ({ feature, onClose, onZoom }) => {
  if (!feature) return null;

  // We handle both our new MarineDataPoint and potentially legacy feature types
  const type = feature.layer || feature.type || feature.platform_type;

  const renderIcon = () => {
    switch (type) {
      case 'port': return <Anchor className="w-5 h-5 text-blue-600" />;
      case 'fishing_zone': return <Navigation className="w-5 h-5 text-emerald-600" />;
      case 'marine_life': 
      case 'species': 
      case 'American Plaice': return <Fish className="w-5 h-5 text-indigo-600" />;
      case 'availability_heatmap': return <Activity className="w-5 h-5 text-pink-600" />;
      case 'environment': return <Thermometer className="w-5 h-5 text-rose-600" />;
      default: return <Info className="w-5 h-5 text-slate-600" />;
    }
  };

  const renderTitle = () => {
    switch (type) {
      case 'port': return 'PORT DETAILS';
      case 'fishing_zone': return 'FISHING ZONE';
      case 'marine_life':
      case 'species': return 'MARINE OBSERVATION';
      case 'availability_heatmap': return 'HEATMAP CELL';
      case 'environment': return 'ENVIRONMENT OBSERVATION';
      default: return 'DETAILS';
    }
  };

  const formatNumber = (num: number | null | undefined, suffix = '') => {
    if (num === null || num === undefined) return 'N/A';
    return `${num}${suffix}`;
  };

  // Normalize depth property for UI
  const depthDisplay = feature.depthM ?? feature.depth;
  const tempDisplay = feature.temperatureC ?? feature.temperature;
  const availDisplay = feature.availabilityPercent ?? feature.availability_index;

  return (
    <div className="flex flex-col h-full bg-white relative">
      <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
        <div className="flex items-center gap-2">
          {renderIcon()}
          <span className="font-black text-slate-800 tracking-wider text-sm">{renderTitle()}</span>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded-full transition-colors">
          <X className="w-5 h-5 text-slate-500" />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-5">
        <div className="mb-6">
          <h3 className="text-lg font-bold text-slate-800">
            {feature.name || feature.species || feature.common_name || feature.platform_id || 'Unknown Location'}
          </h3>
          <p className="text-sm text-slate-500 flex items-center gap-1 mt-1">
            <MapPin className="w-3 h-3"/> 
            {Number(feature.latitude).toFixed(4)}° N, {Number(feature.longitude).toFixed(4)}° E
          </p>
        </div>

        <div className="space-y-3 mb-6">
          {availDisplay != null && (
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 flex justify-between items-center">
              <span className="text-xs uppercase font-bold text-slate-500">Availability</span>
              <span className="font-bold text-sm text-emerald-600">{availDisplay}%</span>
            </div>
          )}
          {tempDisplay != null && (
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 flex justify-between items-center">
              <span className="text-xs uppercase font-bold text-slate-500">Ocean Temperature</span>
              <span className="font-bold text-sm text-rose-600">{tempDisplay}°C</span>
            </div>
          )}
          {depthDisplay != null && (
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 flex justify-between items-center">
              <span className="text-xs uppercase font-bold text-slate-500">Depth</span>
              <span className="font-bold text-sm text-sky-600">{depthDisplay} m</span>
            </div>
          )}
          {feature.waveHeightM != null && (
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 flex justify-between items-center">
              <span className="text-xs uppercase font-bold text-slate-500">Wave Height</span>
              <span className="font-bold text-sm text-blue-600">{feature.waveHeightM} m</span>
            </div>
          )}
          {feature.fishingPressure != null && (
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 flex justify-between items-center">
              <span className="text-xs uppercase font-bold text-slate-500">Fishing Pressure</span>
              <span className="font-bold text-sm text-orange-600">
                {(feature.fishingPressure * 100).toFixed(0)}%
              </span>
            </div>
          )}
          {feature.suitabilityIndex != null && (
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 flex justify-between items-center">
              <span className="text-xs uppercase font-bold text-slate-500">Suitability</span>
              <span className="font-bold text-sm text-indigo-600">
                {(feature.suitabilityIndex * 100).toFixed(0)}%
              </span>
            </div>
          )}
          {(feature.status || feature.platform_status) && (
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 flex justify-between items-center">
              <span className="text-xs uppercase font-bold text-slate-500">Status</span>
              <span className="font-bold text-sm text-slate-700 bg-slate-200 px-2 py-0.5 rounded">
                {feature.status || feature.platform_status || 'Normal'}
              </span>
            </div>
          )}
        </div>

        <button 
          onClick={() => onZoom(feature)}
          className="w-full py-2 bg-accent hover:bg-accent/90 text-white rounded-lg font-bold text-sm transition-colors mb-4 shadow-sm"
        >
          Zoom to Observation
        </button>

        <div className="pt-4 border-t border-slate-100">
          <p className="text-[10px] uppercase font-bold text-slate-400 mb-1 flex items-center gap-1">
            <Info className="w-3 h-3"/> DATA SOURCE
          </p>
          <p className="text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-1 rounded inline-block border border-amber-100">
            {feature.source || (type === 'port' ? 'Global Port Authority' : 'Demo Network')}
          </p>
        </div>
      </div>
    </div>
  );
};