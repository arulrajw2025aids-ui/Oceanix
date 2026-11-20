import React, { useEffect, useState } from 'react';
import { CloudRain, Wind, Thermometer, Droplets } from 'lucide-react';
import { fetchWeatherData } from '../../services/oceanDataService';

export const WeatherWidget = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const result = await fetchWeatherData();
      setData(result);
      setLoading(false);
    };
    loadData();
  }, []);

  if (loading) return <div className="p-4 bg-gray-800/50 rounded-xl animate-pulse h-32 w-full"></div>;
  if (!data || data.error) return <div className="p-4 bg-gray-800/50 rounded-xl text-red-400">Failed to load weather</div>;

  return (
    <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-5 border border-gray-700 shadow-xl relative overflow-hidden group hover:border-blue-500/50 transition-colors">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <CloudRain size={100} className="text-blue-400" />
      </div>
      
      <div className="relative z-10">
        <h3 className="text-lg font-semibold text-gray-100 flex items-center gap-2 mb-4">
          <CloudRain className="text-blue-400" size={20} />
          Live Maritime Weather
        </h3>
        
        <div className="flex items-end gap-3 mb-6">
          <span className="text-4xl font-bold text-white">
            {Math.round(data.main?.temp - 273.15)}°C
          </span>
          <span className="text-gray-400 text-sm mb-1">{data.weather?.[0]?.description}</span>
        </div>
        
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div className="flex flex-col gap-1">
            <span className="text-gray-400 flex items-center gap-1"><Wind size={14}/> Wind</span>
            <span className="font-medium text-gray-200">{data.wind?.speed} m/s</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-gray-400 flex items-center gap-1"><Droplets size={14}/> Humidity</span>
            <span className="font-medium text-gray-200">{data.main?.humidity}%</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-gray-400 flex items-center gap-1"><Thermometer size={14}/> Pressure</span>
            <span className="font-medium text-gray-200">{data.main?.pressure} hPa</span>
          </div>
        </div>
      </div>
    </div>
  );
};
