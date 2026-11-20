import { 
  Trash2, 
  Droplet, 
  VolumeX, 
  AlertTriangle,
  Map as MapIcon,
  Activity,
  Fish
} from 'lucide-react';
import { MapContainer, TileLayer, Circle, Popup } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';

const PollutionMonitoring = () => {
  const navigate = useNavigate();
  const pollutionZones = [
    { zone: 'Great Pacific Garbage Patch', type: 'Microplastics', level: 'Critical', concentration: '1.2M pcs/km²', lat: 35.0, lng: -140.0, radius: 900000, color: '#ef4444' },
    { zone: 'Gulf of Mexico (Dead Zone)', type: 'Chemical Runoff', level: 'Severe', concentration: 'Hypoxic', lat: 26.0, lng: -90.0, radius: 400000, color: '#f59e0b' },
    { zone: 'Mediterranean Sea', type: 'Mixed (Plastic/Chemical)', level: 'High', concentration: '850K pcs/km²', lat: 35.0, lng: 18.0, radius: 600000, color: '#a855f7' },
    { zone: 'Strait of Malacca', type: 'Acoustic / Oil', level: 'High', concentration: '115 dB (Avg)', lat: 4.0, lng: 100.0, radius: 250000, color: '#3b82f6' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-primary">Global Pollution Monitoring</h1>
        <p className="text-muted text-sm mt-1">Tracking marine debris, chemical spills, and acoustic interference</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Pollution Type Cards */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-red-50 p-2 rounded-lg"><Trash2 className="w-5 h-5 text-red-600" /></div>
            <div>
              <h3 className="text-sm font-bold text-muted uppercase">Microplastics</h3>
            </div>
          </div>
          <div>
            <p className="text-3xl font-bold text-text">14.2M <span className="text-sm font-normal text-slate-500">Tons</span></p>
            <p className="text-sm text-red-500 font-medium flex items-center gap-1 mt-1">Est. total surface volume</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-amber-50 p-2 rounded-lg"><Droplet className="w-5 h-5 text-amber-600" /></div>
            <div>
              <h3 className="text-sm font-bold text-muted uppercase">Chemical Runoff</h3>
            </div>
          </div>
          <div>
            <p className="text-3xl font-bold text-text">412 <span className="text-sm font-normal text-slate-500">Active Zones</span></p>
            <p className="text-sm text-red-500 font-medium flex items-center gap-1 mt-1">Hypoxic "Dead Zones"</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-indigo-50 p-2 rounded-lg"><VolumeX className="w-5 h-5 text-indigo-600" /></div>
            <div>
              <h3 className="text-sm font-bold text-muted uppercase">Acoustic Pollution</h3>
            </div>
          </div>
          <div>
            <p className="text-3xl font-bold text-text">+3.2 <span className="text-sm font-normal text-slate-500">dB</span></p>
            <p className="text-sm text-red-500 font-medium flex items-center gap-1 mt-1">Avg increase since 2010</p>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Pollution Hotspots Map */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col min-h-[450px]">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <MapIcon className="w-5 h-5 text-accent" /> Global Pollution Hotspots
            </h2>
            <div className="flex gap-2">
              <span className="flex items-center gap-1 text-xs text-slate-500"><div className="w-3 h-3 rounded-full bg-red-500/50"></div> Plastic</span>
              <span className="flex items-center gap-1 text-xs text-slate-500"><div className="w-3 h-3 rounded-full bg-amber-500/50"></div> Chemical</span>
              <span className="flex items-center gap-1 text-xs text-slate-500"><div className="w-3 h-3 rounded-full bg-purple-500/50"></div> Mixed</span>
              <span className="flex items-center gap-1 text-xs text-slate-500"><div className="w-3 h-3 rounded-full bg-blue-500/50"></div> Acoustic</span>
            </div>
          </div>
          
          <div className="flex-1 relative flex flex-col z-0">
            <MapContainer 
              center={[20, -10]} 
              zoom={2} 
              scrollWheelZoom={true}
              className="w-full h-full flex-1 z-0"
              style={{ minHeight: '400px' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              
              {pollutionZones.map((zone, idx) => (
                <Circle 
                  key={idx}
                  center={[zone.lat, zone.lng]} 
                  pathOptions={{ color: zone.color, fillColor: zone.color, fillOpacity: 0.4 }} 
                  radius={zone.radius}
                  eventHandlers={{
                    dblclick: (e) => {
                      e.originalEvent.preventDefault();
                      navigate('/dashboard/researcher/3d-map', {
                        state: { lat: zone.lat, lon: zone.lng, species: { name: `Pollution: ${zone.type}`, depth: 0, temp: 20, confidence: 95 } }
                      });
                    }
                  }}
                >
                  <Popup>
                    <div className="font-sans">
                      <h4 className="font-bold text-slate-800">{zone.zone}</h4>
                      <p className="text-xs text-slate-600 mt-1 font-medium">{zone.type}</p>
                      <div className="text-[11px] mt-2 space-y-1">
                        <p>Status: <span className="font-bold text-red-600">{zone.level}</span></p>
                        <p>Concentration: {zone.concentration}</p>
                      </div>
                    </div>
                  </Popup>
                </Circle>
              ))}
            </MapContainer>
          </div>
        </div>

        {/* Impact Analysis & Hotspots List */}
        <div className="space-y-6">
          
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-100">
              <h2 className="text-lg font-bold text-primary flex items-center gap-2">
                <Fish className="w-5 h-5 text-red-500" /> Marine Life Impact
              </h2>
            </div>
            <div className="p-5 space-y-4">
              
              <div className="bg-red-50 p-4 rounded-xl border border-red-100">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
                  <div>
                    <h4 className="font-bold text-red-900 text-sm">Microplastic Ingestion</h4>
                    <p className="text-xs text-red-700 mt-1">Recent samples show 78% of examined commercial pelagic fish contained measurable microplastic polymers in digestive tracts.</p>
                  </div>
                </div>
              </div>

              <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
                <div className="flex items-start gap-3">
                  <Activity className="w-5 h-5 text-amber-600 shrink-0" />
                  <div>
                    <h4 className="font-bold text-amber-900 text-sm">Acoustic Disruption</h4>
                    <p className="text-xs text-amber-700 mt-1">Shipping noise in the North Atlantic correlates with a 40% reduction in successful Cetacean foraging behavior.</p>
                  </div>
                </div>
              </div>

            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-100">
              <h2 className="text-sm font-bold text-primary uppercase tracking-wider">Critical Zones</h2>
            </div>
            <div className="p-0">
              {pollutionZones.map((zone, i) => (
                <div key={i} className="p-4 border-b border-slate-50 last:border-0 hover:bg-slate-50">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-sm text-slate-800">{zone.zone}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                      zone.level === 'Critical' ? 'bg-red-100 text-red-700' :
                      zone.level === 'Severe' ? 'bg-orange-100 text-orange-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {zone.level}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs mt-2">
                    <span className="text-slate-500">{zone.type}</span>
                    <span className="font-medium text-slate-700">{zone.concentration}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default PollutionMonitoring;
