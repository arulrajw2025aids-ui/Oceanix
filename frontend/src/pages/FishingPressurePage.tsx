import { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertTriangle, Shield, Activity, Map, RefreshCw, Eye, Anchor } from 'lucide-react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  BarChart,
  Bar,
  Legend,
  RadialBarChart,
  RadialBar,
} from 'recharts';

const severityColor: Record<string, string> = {
  Critical: '#F87171',
  High: '#FBBF24',
  Moderate: '#818CF8',
  Low: '#4ADE80',
};

const FishingPressurePage = () => {
  const [zones, setZones] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedZone, setSelectedZone] = useState<any>(null);

  const fetchData = async () => {
    const token = localStorage.getItem('oceanix_token');
    setLoading(true);
    try {
      const [zonesRes, statsRes, alertsRes] = await Promise.all([
        axios.get('http://localhost:8000/api/pressure/zones', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get('http://localhost:8000/api/pressure/stats', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get('http://localhost:8000/api/pressure/alerts', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      setZones(zonesRes.data);
      setStats(statsRes.data);
      setAlerts(alertsRes.data);
    } catch {
      // Simulated fallback
      const simZones = Array.from({ length: 48 }, (_, i) => {
        const pressure = Math.random() * 90 + 5;
        return {
          cell_id: `GRID-${i}`,
          latitude: 8 + (i % 8) * 1.2,
          longitude: 72 + Math.floor(i / 8) * 1.2,
          species: ['Tuna', 'Sardine', 'Mackerel', 'Anchovy', 'Seer Fish'][i % 5],
          availability_index: Math.round(Math.max(5, 90 - pressure + (Math.random() - 0.5) * 15)),
          fishing_pressure: Math.round(pressure),
          sea_temperature: +(25 + Math.random() * 5).toFixed(1),
          chlorophyll: +(Math.random() * 5).toFixed(2),
          depth: Math.round(20 + Math.random() * 1980),
          pressure_level: pressure > 70 ? 'High' : pressure > 40 ? 'Moderate' : 'Low',
        };
      });
      setZones(simZones);
      setStats({
        total_zones_monitored: 64,
        high_pressure_zones: 14,
        moderate_pressure_zones: 22,
        low_pressure_zones: 28,
        active_fishing_vessels: 47,
        avg_pressure_index: 51.3,
        most_stressed_species: 'Sardine',
        most_stressed_zone: 'Zone A (Arabian Sea - NW)',
        alert_count: 3,
      });
      setAlerts([
        { id: 1, zone: 'Zone A - NW Arabian Sea', latitude: 10.0, longitude: 65.0, pressure_index: 88.4, species_at_risk: 'Sardine', vessel_density: 24, recommendation: 'Restrict new vessels from entering this zone for 7 days.', severity: 'Critical' },
        { id: 2, zone: 'Zone D - Bay of Bengal', latitude: 14.5, longitude: 82.0, pressure_index: 74.1, species_at_risk: 'Mackerel', vessel_density: 18, recommendation: 'Issue advisory — fishing pressure above sustainable threshold.', severity: 'High' },
        { id: 3, zone: 'Zone B - Kerala Coast', latitude: 9.5, longitude: 76.5, pressure_index: 61.8, species_at_risk: 'Tuna', vessel_density: 12, recommendation: 'Monitor closely. Pressure near sustainable limit.', severity: 'Moderate' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const radialData = stats
    ? [
        { name: 'High', value: stats.high_pressure_zones, fill: '#F87171' },
        { name: 'Moderate', value: stats.moderate_pressure_zones, fill: '#FBBF24' },
        { name: 'Low', value: stats.low_pressure_zones, fill: '#4ADE80' },
      ]
    : [];

  const speciesBarData = ['Tuna', 'Sardine', 'Mackerel', 'Anchovy', 'Seer Fish'].map((sp) => {
    const spZones = zones.filter((z) => z.species === sp);
    return {
      species: sp,
      avgPressure: spZones.length
        ? Math.round(spZones.reduce((a, z) => a + z.fishing_pressure, 0) / spZones.length)
        : 0,
      avgAvailability: spZones.length
        ? Math.round(spZones.reduce((a, z) => a + z.availability_index, 0) / spZones.length)
        : 0,
    };
  });

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <AlertTriangle className="text-warning w-6 h-6" />
            Fishing Pressure Monitor
          </h1>
          <p className="text-muted text-sm mt-1">
            Real-time spatiotemporal fishing pressure analysis and conservation alerts
          </p>
        </div>
        <button
          onClick={fetchData}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-white/10 text-muted hover:text-text transition-colors text-sm"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Data
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5 border-t-2 border-t-danger">
          <div className="flex justify-between items-start mb-3">
            <div className="p-2 bg-danger/20 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-danger" />
            </div>
            {stats?.alert_count > 0 && (
              <span className="w-2 h-2 rounded-full bg-danger animate-pulse mt-1" />
            )}
          </div>
          <p className="text-muted text-xs font-medium uppercase tracking-wide">High Pressure Zones</p>
          <h3 className="text-3xl font-bold mt-1 text-danger">{loading ? '...' : stats?.high_pressure_zones ?? '--'}</h3>
        </div>

        <div className="glass-panel p-5 border-t-2 border-t-warning">
          <div className="flex justify-between items-start mb-3">
            <div className="p-2 bg-warning/20 rounded-lg">
              <Activity className="w-5 h-5 text-warning" />
            </div>
          </div>
          <p className="text-muted text-xs font-medium uppercase tracking-wide">Moderate Pressure</p>
          <h3 className="text-3xl font-bold mt-1 text-warning">{loading ? '...' : stats?.moderate_pressure_zones ?? '--'}</h3>
        </div>

        <div className="glass-panel p-5 border-t-2 border-t-success">
          <div className="flex justify-between items-start mb-3">
            <div className="p-2 bg-success/20 rounded-lg">
              <Shield className="w-5 h-5 text-success" />
            </div>
          </div>
          <p className="text-muted text-xs font-medium uppercase tracking-wide">Sustainable Zones</p>
          <h3 className="text-3xl font-bold mt-1 text-success">{loading ? '...' : stats?.low_pressure_zones ?? '--'}</h3>
        </div>

        <div className="glass-panel p-5">
          <div className="flex justify-between items-start mb-3">
            <div className="p-2 bg-primary/20 rounded-lg">
              <Anchor className="w-5 h-5 text-primary" />
            </div>
          </div>
          <p className="text-muted text-xs font-medium uppercase tracking-wide">Vessels Fishing Now</p>
          <h3 className="text-3xl font-bold mt-1">{loading ? '...' : stats?.active_fishing_vessels ?? '--'}</h3>
        </div>
      </div>

      {/* Active Alerts */}
      <div className="glass-panel p-5">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-danger" />
          Active Conservation Alerts
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className="bg-surface/50 p-4 rounded-lg border transition-all cursor-pointer hover:-translate-y-0.5"
              style={{ borderColor: severityColor[alert.severity] + '40' }}
            >
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-semibold text-sm">{alert.zone}</h4>
                <span
                  className="text-xs px-2 py-0.5 rounded-full font-medium border"
                  style={{
                    color: severityColor[alert.severity],
                    backgroundColor: severityColor[alert.severity] + '15',
                    borderColor: severityColor[alert.severity] + '40',
                  }}
                >
                  {alert.severity}
                </span>
              </div>
              <div className="text-xs text-muted mb-2">
                Species at risk:{' '}
                <span className="text-text font-medium">{alert.species_at_risk}</span>
              </div>
              <div className="flex gap-4 text-xs text-muted mb-3">
                <span>Pressure: <span className="text-text">{alert.pressure_index}</span></span>
                <span>Vessels: <span className="text-text">{alert.vessel_density}</span></span>
              </div>
              <p className="text-xs text-muted/80 border-t border-white/5 pt-3 leading-relaxed">{alert.recommendation}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Zone Scatter Plot */}
        <div className="glass-panel p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-semibold flex items-center gap-2">
              <Map className="w-4 h-4 text-muted" />
              Zone Pressure vs. Availability Scatter
            </h3>
            <span className="text-xs text-muted">Click a zone to inspect</span>
          </div>
          <p className="text-xs text-muted mb-4">Each point is a marine grid cell. Color = pressure level.</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis
                  dataKey="fishing_pressure"
                  name="Fishing Pressure"
                  stroke="#94A3B8"
                  fontSize={11}
                  label={{ value: 'Fishing Pressure', position: 'insideBottom', offset: -2, fill: '#94A3B8', fontSize: 11 }}
                />
                <YAxis
                  dataKey="availability_index"
                  name="Availability Index"
                  stroke="#94A3B8"
                  fontSize={11}
                  label={{ value: 'Availability', angle: -90, position: 'insideLeft', fill: '#94A3B8', fontSize: 11 }}
                />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{ backgroundColor: '#151E32', borderColor: '#ffffff20', color: '#fff', fontSize: 12 }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const d = payload[0].payload;
                      return (
                        <div className="bg-surface border border-white/20 p-3 rounded-lg text-xs">
                          <p className="font-semibold mb-1">{d.cell_id}</p>
                          <p>Pressure: <b>{d.fishing_pressure}</b></p>
                          <p>Availability: <b>{d.availability_index}</b></p>
                          <p>Species: {d.species}</p>
                          <p className="mt-1" style={{ color: severityColor[d.pressure_level] || '#94A3B8' }}>{d.pressure_level} pressure</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Scatter data={zones} onClick={setSelectedZone}>
                  {zones.map((entry, i) => (
                    <Cell
                      key={i}
                      fill={severityColor[entry.pressure_level] || '#4ADE80'}
                      opacity={0.8}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          {selectedZone && (
            <div className="mt-3 p-3 bg-surface/50 rounded-lg border border-white/10 text-xs flex flex-wrap gap-4">
              <span className="font-semibold text-text">{selectedZone.cell_id}</span>
              <span>Lat: {selectedZone.latitude}°N</span>
              <span>Lon: {selectedZone.longitude}°E</span>
              <span>Temp: {selectedZone.sea_temperature}°C</span>
              <span>Depth: {selectedZone.depth}m</span>
              <span>Chlorophyll: {selectedZone.chlorophyll}</span>
              <button className="ml-auto text-muted hover:text-text" onClick={() => setSelectedZone(null)}>
                <Eye className="w-3 h-3 inline mr-1" />Dismiss
              </button>
            </div>
          )}
        </div>

        {/* Zone Distribution Radial */}
        <div className="glass-panel p-5">
          <h3 className="font-semibold mb-4">Zone Pressure Distribution</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                innerRadius="30%"
                outerRadius="100%"
                data={radialData}
                startAngle={180}
                endAngle={0}
              >
                <RadialBar dataKey="value" background={{ fill: '#ffffff08' }} cornerRadius={6} />
                <Legend
                  iconSize={10}
                  layout="horizontal"
                  verticalAlign="bottom"
                  wrapperStyle={{ fontSize: 11, color: '#94A3B8' }}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#151E32', borderColor: '#ffffff20', color: '#fff', fontSize: 12 }}
                />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-2 text-xs">
            <div className="flex justify-between items-center p-2 bg-surface/50 rounded-lg">
              <span className="text-muted">Avg Pressure Index</span>
              <span className="font-semibold text-warning">{stats?.avg_pressure_index ?? '--'}</span>
            </div>
            <div className="flex justify-between items-center p-2 bg-surface/50 rounded-lg">
              <span className="text-muted">Most Stressed Species</span>
              <span className="font-semibold text-danger">{stats?.most_stressed_species ?? '--'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Species Pressure Bar Chart */}
      <div className="glass-panel p-5">
        <h3 className="font-semibold mb-4">Pressure vs. Availability by Species</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={speciesBarData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis dataKey="species" stroke="#94A3B8" fontSize={11} />
              <YAxis stroke="#94A3B8" fontSize={11} domain={[0, 100]} />
              <Tooltip
                contentStyle={{ backgroundColor: '#151E32', borderColor: '#ffffff20', color: '#fff' }}
              />
              <Legend wrapperStyle={{ color: '#94A3B8', fontSize: 12 }} />
              <Bar dataKey="avgPressure" name="Avg Fishing Pressure" fill="#F87171" radius={[4, 4, 0, 0]} />
              <Bar dataKey="avgAvailability" name="Avg Availability" fill="#38BDF8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default FishingPressurePage;
