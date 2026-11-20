import React, { useEffect, useState } from 'react';
import { ThermometerSun, MapPin } from 'lucide-react';
import { fetchSSTData } from '../../services/oceanDataService';

export const SSTWidget = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const result = await fetchSSTData();
      setData(result);
      setLoading(false);
    };
    loadData();
  }, []);

  if (loading) return <div className="p-4 bg-gray-800/50 rounded-xl animate-pulse h-32 w-full"></div>;
  if (!data) return <div className="p-4 bg-gray-800/50 rounded-xl text-red-400">Failed to load SST data</div>;

  // Assuming fallback data structure from backend: data.table.rows
  const latestRow = data.table?.rows?.[0] || [];
  const sstValue = latestRow[3] ? latestRow[3].toFixed(2) : '--';
  const lat = latestRow[1] ? latestRow[1].toFixed(2) : '--';
  const lon = latestRow[2] ? latestRow[2].toFixed(2) : '--';

  return (
    <div className="bg-gradient-to-br from-indigo-900/80 to-blue-900/80 rounded-xl p-5 border border-indigo-700/50 shadow-xl relative overflow-hidden group hover:border-indigo-400/50 transition-colors">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <ThermometerSun size={100} className="text-orange-400" />
      </div>
      
      <div className="relative z-10">
        <h3 className="text-lg font-semibold text-gray-100 flex items-center gap-2 mb-4">
          <ThermometerSun className="text-orange-400" size={20} />
          NOAA Sea Surface Temp
        </h3>
        
        <div className="flex items-end gap-3 mb-4">
          <span className="text-4xl font-bold text-white">
            {sstValue}°C
          </span>
          <span className="text-indigo-300 text-sm mb-1">Analysed SST</span>
        </div>
        
        <div className="flex items-center gap-2 text-sm text-gray-300">
          <MapPin size={14} className="text-indigo-400" />
          <span>Lat: {lat}°</span>
          <span className="mx-1">•</span>
          <span>Lon: {lon}°</span>
        </div>
      </div>
    </div>
  );
};
