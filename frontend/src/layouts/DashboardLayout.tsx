import { useState, useContext } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import AuthContext from '../auth/AuthContext';
import { 
  Anchor, 
  Map as MapIcon, 
  Compass, 
  TrendingUp, 
  Fish, 
  AlertTriangle, 
  Settings, 
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  CloudLightning,
  Navigation,
  DollarSign,
  Package,
  Activity,
  Box,
  Truck,
  Globe,
  Wind,
  Droplet,
  Database,
  Info,
  Ship,
  BrainCircuit,
  ShieldCheck
} from 'lucide-react';
import BlueMindChat from '../components/BlueMindChat';
import LanguageSelector from '../components/LanguageSelector';

const DashboardLayout = () => {
  const { user, logout } = useContext(AuthContext);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const getNavLinks = () => {
    if (user?.user_type === 'Fisherman') {
      return [
        { name: 'Dashboard', path: '/dashboard/fisherman/overview', icon: <Compass className="w-5 h-5" /> },
        { name: 'Fish Forecast', path: '/dashboard/fisherman/availability', icon: <Fish className="w-5 h-5" /> },
        { name: 'Fishing Zones', path: '/dashboard/fisherman/zones', icon: <Anchor className="w-5 h-5" /> },
        { name: 'Ocean Conditions', path: '/dashboard/fisherman/weather', icon: <CloudLightning className="w-5 h-5" /> },
        { name: 'Live Marine Map', path: '/dashboard/fisherman/live-map', icon: <MapIcon className="w-5 h-5" /> },
        { name: 'Prohibition Decider', path: '/dashboard/fisherman/prohibition', icon: <AlertTriangle className="w-5 h-5" /> },
      ];
    } else if (user?.user_type === 'Exporter') {
      return [
        { name: 'Dashboard', path: '/dashboard/exporter/overview', icon: <Compass className="w-5 h-5" /> },
        { name: 'Market Intelligence', path: '/dashboard/exporter/market-intelligence', icon: <Activity className="w-5 h-5" /> },
        { name: 'Price Forecast', path: '/dashboard/exporter/price-forecast', icon: <TrendingUp className="w-5 h-5" /> },
        { name: 'Supplier Network', path: '/dashboard/exporter/supplier-network', icon: <Package className="w-5 h-5" /> },
      ];
    } else {
      // Researcher or Admin fallback
      return [
        { name: 'Dashboard', path: '/dashboard/researcher/overview', icon: <Compass className="w-5 h-5" /> },
        { name: 'Species Intelligence', path: '/dashboard/researcher/species', icon: <Fish className="w-5 h-5" /> },
        { name: '3D Ocean Map', path: '/dashboard/researcher/3d-map', icon: <Box className="w-5 h-5" /> },
        { name: 'Migration Analytics', path: '/dashboard/researcher/migration-analytics', icon: <Activity className="w-5 h-5" /> },
      ];
    }
  };
  return (
    <div className="flex h-screen overflow-hidden relative">
      {/* Dashboard Background Video */}
      <video 
        src="/video4.mp4" 
        autoPlay 
        loop 
        muted 
        playsInline 
        preload="auto" 
        className="absolute inset-0 w-full h-full object-cover -z-30 opacity-80"
      />
      {/* Subtle overlay to soften the video for dashboard content */}
      <div className="absolute inset-0 bg-sky-50/60 backdrop-blur-[2px] -z-20" />
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-sky-900/30 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-white/70 backdrop-blur-xl border-r border-slate-200/50 shadow-sm transform transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-auto flex flex-col ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        <div className="h-16 flex items-center px-6 border-b border-slate-200 justify-between lg:justify-center">
          <div className="flex items-center gap-2 text-primary font-bold tracking-widest text-xl">
            <Anchor className="w-6 h-6 text-accent" /> OCEANIX
          </div>
          <button className="lg:hidden text-muted hover:text-text" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-4 space-y-3">
          {getNavLinks().map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              end={link.path === '/dashboard'}
              className={({ isActive }) => 
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                  isActive 
                    ? 'bg-accent text-white font-medium shadow-sm' 
                    : 'text-muted hover:bg-slate-200 hover:text-primary'
                }`
              }
            >
              {link.icon}
              {link.name}
            </NavLink>
          ))}
        </div>

        <div className="p-4 border-t border-slate-200">
          <button 
            onClick={logout}
            className="flex items-center gap-3 px-3 py-2 text-danger hover:bg-red-50 rounded-xl transition-colors w-full mt-1"
          >
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* Topbar */}
        <header className="h-16 bg-white/60 backdrop-blur-xl border-b border-slate-200/50 shadow-sm flex items-center justify-between px-4 lg:px-8 z-10">
          <div className="flex items-center gap-4">
            <button className="lg:hidden text-muted hover:text-text" onClick={() => setSidebarOpen(true)}>
              <Menu className="w-6 h-6" />
            </button>
          </div>
          
          <div className="flex items-center gap-4">
            <LanguageSelector />
            <div className="h-8 w-px bg-slate-200 hidden md:block"></div>
            <div className="flex items-center gap-3 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200 cursor-pointer hover:border-accent/50 transition-colors">
              <div className="text-right hidden md:block">
                <div className="text-sm font-medium text-primary">{user?.user_type || 'User'}</div>
                <div className="text-xs text-muted">Active</div>
              </div>
              <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white font-bold">
                {user?.user_type ? user.user_type.charAt(0) : 'U'}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-transparent p-4 lg:p-8 relative">
           <Outlet />
        </main>
      </div>

      {/* Global AI Chatbot */}
      <BlueMindChat />
    </div>
  );
};

export default DashboardLayout;
