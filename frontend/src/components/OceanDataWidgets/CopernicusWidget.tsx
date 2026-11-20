import React, { useEffect, useState } from 'react';
import { Compass, Navigation } from 'lucide-react';
import { fetchCopernicusData } from '../../services/oceanDataService';

export const CopernicusWidget = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const result = await fetchCopernicusData();
      setData(result);
      setLoading(false);
    };
    loadData();
  }, []);

  if (loading) return <div className="p-4 bg-gray-800/50 rounded-xl animate-pulse h-32 w-full"></div>;
  if (!data || !data.data) return <div className="p-4 bg-gray-800/50 rounded-xl text-red-400">Failed to load Copernicus data</div>;

  const { waves, currents, sea_level } = data.data;

  return (
    <div className="bg-gradient-to-br from-emerald-900/80 to-teal-900/80 rounded-xl p-5 border border-emerald-700/50 shadow-xl relative overflow-hidden group hover:border-emerald-400/50 transition-colors">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <Compass size={100} className="text-emerald-400" />
      </div>
      
      <div className="relative z-10">
        <h3 className="text-lg font-semibold text-gray-100 flex items-center gap-2 mb-4">
          <Compass className="text-emerald-400" size={20} />
          Copernicus Marine Data
        </h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-black/20 p-3 rounded-lg border border-emerald-800/50">
            <div className="text-emerald-400 text-xs mb-1">Wave Height</div>
            <div className="text-xl font-bold text-white">{waves?.VHM0} <span className="text-sm font-normal text-gray-400">{waves?.unit}</span></div>
          </div>
          
          <div className="bg-black/20 p-3 rounded-lg border border-emerald-800/50">
            <div className="text-emerald-400 text-xs mb-1">Sea Level</div>
            <div className="text-xl font-bold text-white">{sea_level?.zos} <span className="text-sm font-normal text-gray-400">{sea_level?.unit}</span></div>
          </div>
          
          <div className="bg-black/20 p-3 rounded-lg border border-emerald-800/50 col-span-2 flex justify-between items-center">
            <div>
              <div className="text-emerald-400 text-xs mb-1">Surface Currents</div>
              <div className="text-xl font-bold text-white">
                U: {currents?.uo} | V: {currents?.vo} <span className="text-sm font-normal text-gray-400">{currents?.unit}</span>
              </div>
            </div>
            <Navigation className="text-emerald-500 opacity-50" size={24} style={{ transform: `rotate(${Math.atan2(currents?.vo || 0, currents?.uo || 0) * (180/Math.PI)}deg)` }} />
          </div>
        </div>
      </div>
    </div>
  );
};
