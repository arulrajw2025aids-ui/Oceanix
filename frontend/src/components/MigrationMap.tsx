import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import axios from 'axios';

// Fix for default marker icons in Leaflet with Webpack/Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icons for predictions
const currentIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const predictedIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

interface Forecast {
  days_ahead: number;
  lat: number;
  lon: number;
  expected_temp: number;
  predicted_zone: string;
}

interface MigrationData {
  species_id: string;
  common_name: string;
  current_location: {
    lat: number;
    lon: number;
    temp: number;
    zone: string;
  };
  forecast: Forecast[];
}

interface MigrationMapProps {
  speciesId?: string;
  commonName?: string;
  forecastDays?: number;
}

const MigrationMap: React.FC<MigrationMapProps> = ({ 
  speciesId = 'SP001', 
  commonName, 
  forecastDays = 14 
}) => {
  const [data, setData] = useState<MigrationData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMigrationData = async () => {
      try {
        setLoading(true);
        // Build query string based on provided props
        let url = `http://localhost:8000/api/v1/migration/predict?forecast_days=${forecastDays}`;
        if (speciesId) url += `&species_id=${speciesId}`;
        else if (commonName) url += `&common_name=${commonName}`;

        const response = await axios.get(url);
        setData(response.data);
        setError(null);
      } catch (err: any) {
        setError(err.response?.data?.detail || 'Failed to fetch migration data');
      } finally {
        setLoading(false);
      }
    };

    fetchMigrationData();
  }, [speciesId, commonName, forecastDays]);

  if (loading) return <div className="p-4 text-center">Loading migration data...</div>;
  if (error) return <div className="p-4 text-center text-red-500">{error}</div>;
  if (!data) return null;

  const currentPoint = [data.current_location.lat, data.current_location.lon] as [number, number];
  const forecastPoints = data.forecast.map(f => [f.lat, f.lon] as [number, number]);
  const polylinePositions = [currentPoint, ...forecastPoints];

  return (
    <div className="w-full h-[500px] rounded-lg overflow-hidden shadow-lg border border-gray-200">
      <MapContainer 
        center={currentPoint} 
        zoom={6} 
        scrollWheelZoom={true} 
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Current Location Marker */}
        <Marker position={currentPoint} icon={currentIcon}>
          <Popup>
            <div className="font-sans">
              <h3 className="font-bold text-lg">{data.common_name} (Current)</h3>
              <p><strong>Species ID:</strong> {data.species_id}</p>
              <p><strong>Zone:</strong> {data.current_location.zone}</p>
              <p><strong>Sea Temp:</strong> {data.current_location.temp}°C</p>
            </div>
          </Popup>
        </Marker>

        {/* Predicted Location Markers */}
        {data.forecast.map((f, idx) => (
          <Marker key={idx} position={[f.lat, f.lon]} icon={predictedIcon}>
            <Popup>
              <div className="font-sans">
                <h3 className="font-bold text-lg">{data.common_name} (+{f.days_ahead} Days)</h3>
                <p><strong>Predicted Zone:</strong> {f.predicted_zone}</p>
                <p><strong>Expected Temp:</strong> {f.expected_temp}°C</p>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Connecting Polyline to show migration path */}
        <Polyline 
          positions={polylinePositions} 
          pathOptions={{ color: '#ef4444', weight: 3, dashArray: '5, 10' }} 
        />
      </MapContainer>
    </div>
  );
};

export default MigrationMap;
