import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { renderToString } from 'react-dom/server';
import { MapPin, Fish, Anchor } from 'lucide-react';
import type { FishMigrationRecord } from '../types/fishMigration';

// Fix Leaflet's default icon path issues
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

const createIcon = (IconComponent: any, colorClass: string, bgColorClass: string, borderColor: string, isPulse: boolean = false) => {
  const iconHtml = renderToString(
    <div className={`p-1.5 rounded-full shadow-md border ${borderColor} ${bgColorClass} flex items-center justify-center relative`} style={{ width: '32px', height: '32px' }}>
      <IconComponent className={`w-5 h-5 ${colorClass}`} />
      {isPulse && <span className="absolute top-0 right-0 flex h-3 w-3 -mt-1 -mr-1">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
        <span className="relative inline-flex rounded-full h-3 w-3 bg-accent"></span>
      </span>}
    </div>
  );
  return L.divIcon({
    html: iconHtml,
    className: 'custom-leaflet-icon bg-transparent border-none',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });
};

const startIcon = createIcon(Anchor, 'text-slate-500', 'bg-slate-100', 'border-slate-300');
const endIcon = createIcon(MapPin, 'text-sky-500', 'bg-sky-50', 'border-sky-300');
const predictionEndIcon = createIcon(Fish, 'text-white', 'bg-accent', 'border-accent', true);
const waypointIcon = createIcon(MapPin, 'text-slate-400', 'bg-white', 'border-slate-200');

const MapUpdater = ({ center }: { center: [number, number] }) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, 4, { animate: true, duration: 1.5 });
  }, [center, map]);
  return null;
};

interface FishMigrationMapProps {
  currentRecord: FishMigrationRecord | null;
  compareRecord: FishMigrationRecord | null;
  isPredictionMode: boolean;
}

export const FishMigrationMap = ({ currentRecord, compareRecord, isPredictionMode }: FishMigrationMapProps) => {
  if (!currentRecord) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-50 text-slate-400">
        <p>No migration data available to display</p>
      </div>
    );
  }

  const startPos: [number, number] = [currentRecord.start_lat, currentRecord.start_lon];
  const endPos: [number, number] = [currentRecord.end_lat, currentRecord.end_lon];
  const waypoints = currentRecord.waypoints || [];
  
  const path: [number, number][] = [
    startPos,
    ...waypoints,
    endPos
  ];

  // Compare mode (Historical vs Prediction)
  let comparePath: [number, number][] = [];
  if (compareRecord) {
    comparePath = [
      [compareRecord.start_lat, compareRecord.start_lon],
      ...(compareRecord.waypoints || []),
      [compareRecord.end_lat, compareRecord.end_lon]
    ];
  }

  // Calculate center of the primary path to focus the map
  const centerLat = (startPos[0] + endPos[0]) / 2;
  const centerLon = (startPos[1] + endPos[1]) / 2;
  const center: [number, number] = [centerLat, centerLon];

  return (
    <MapContainer 
      center={center} 
      zoom={4} 
      scrollWheelZoom={true} 
      className="w-full h-full z-0"
    >
      <MapUpdater center={center} />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Primary Route */}
      <Polyline 
        positions={path} 
        color={isPredictionMode ? "#0ea5e9" : "#64748b"} 
        weight={4} 
        dashArray={isPredictionMode ? undefined : "8, 8"} 
        opacity={0.8} 
      />

      {/* Compare Route (Historical baseline) */}
      {compareRecord && (
        <>
          <Polyline 
            positions={comparePath} 
            color="#cbd5e1" 
            weight={4} 
            dashArray="4, 4" 
            opacity={0.6} 
          />
          <Marker position={[compareRecord.end_lat, compareRecord.end_lon]} icon={startIcon}>
            <Popup>
              <div className="font-bold text-slate-700">Historical Destination (2024)</div>
            </Popup>
          </Marker>
        </>
      )}

      {/* Start Marker */}
      <Marker position={startPos} icon={startIcon}>
        <Popup>
          <div className="font-bold text-slate-700">Origin / Spawning Ground</div>
          <div className="text-xs text-slate-500">Lat: {startPos[0].toFixed(2)}, Lon: {startPos[1].toFixed(2)}</div>
        </Popup>
      </Marker>

      {/* Waypoints */}
      {waypoints.map((wp, idx) => (
        <Marker key={`wp-${idx}`} position={wp as [number, number]} icon={waypointIcon}>
          <Popup>
            <div className="font-bold text-slate-700">Migration Waypoint {idx + 1}</div>
          </Popup>
        </Marker>
      ))}

      {/* Destination Marker */}
      <Marker position={endPos} icon={isPredictionMode ? predictionEndIcon : endIcon}>
        <Popup className="rounded-xl">
          <div className={`font-bold ${isPredictionMode ? 'text-accent' : 'text-primary'}`}>
            {isPredictionMode ? 'AI Predicted Destination' : 'Historical Destination'}
          </div>
          <div className="text-xs text-slate-500">Lat: {endPos[0].toFixed(2)}, Lon: {endPos[1].toFixed(2)}</div>
          <div className="text-xs text-slate-500 mt-1">Avg Depth: {currentRecord.avg_depth_meters}m</div>
          <div className="text-xs text-slate-500">Pref SST: {currentRecord.preferred_sst_celsius}°C</div>
        </Popup>
      </Marker>

    </MapContainer>
  );
};
