import React, { useEffect, useState } from 'react';
import { Waves, Activity } from 'lucide-react';
import { fetchArgoData } from '../../services/oceanDataService';

export const ArgoProfileWidget = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const result = await fetchArgoData();
      if (result && Array.isArray(result)) {
        setData(result);
      }
      setLoading(false);
    };
    loadData();
  }, []);

  if (loading) return <div className="p-4 bg-gray-800/50 rounded-xl animate-pulse h-32 w-full"></div>;
  if (!data.length) return <div className="p-4 bg-gray-800/50 rounded-xl text-red-400">No Argovis data available</div>;

  const floatCount = data.length;

  return (
    <div className="bg-gradient-to-br from-cyan-900/80 to-blue-900/80 rounded-xl p-5 border border-cyan-700/50 shadow-xl relative overflow-hidden group hover:border-cyan-400/50 transition-colors">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <Activity size={100} className="text-cyan-400" />
      </div>
      
      <div className="relative z-10">
        <h3 className="text-lg font-semibold text-gray-100 flex items-center gap-2 mb-4">
          <Waves className="text-cyan-400" size={20} />
          Active ARGO Floats
        </h3>
        
        <div className="flex items-end gap-3 mb-4">
          <span className="text-4xl font-bold text-white">
            {floatCount}
          </span>
          <span className="text-cyan-300 text-sm mb-1">Floats in Region</span>
        </div>
        
        <div className="text-sm text-gray-300 space-y-2">
          {data.slice(0, 2).map((float, idx) => (
            <div key={idx} className="flex justify-between items-center bg-black/20 p-2 rounded">
              <span className="font-mono text-xs">{float._id || 'Unknown'}</span>
              <span className="text-xs text-cyan-400">
                {float.geolocation?.coordinates?.[1]?.toFixed(1)}°, {float.geolocation?.coordinates?.[0]?.toFixed(1)}°
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
