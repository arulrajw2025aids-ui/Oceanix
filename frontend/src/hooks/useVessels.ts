import { useState, useEffect, useRef } from 'react';
import { fetchVesselsByArea, type DataDockedVessel } from '../services/dataDockedService';

export const useVessels = () => {
  const [vessels, setVessels] = useState<DataDockedVessel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const fetchLiveVessels = async (isBackground = false) => {
      if (!isBackground) setLoading(true);
      try {
        // South Indian ocean coordinates matching MapDashboard
        const data = await fetchVesselsByArea(8.08, 77.54, 50);
        setVessels(data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch live vessels');
      } finally {
        if (!isBackground) setLoading(false);
      }
    };

    fetchLiveVessels();

    // Refresh every 60 seconds
    intervalRef.current = setInterval(() => fetchLiveVessels(true), 60000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return { vessels, loading, error };
};
