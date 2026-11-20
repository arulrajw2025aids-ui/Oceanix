import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardLayout from './layouts/DashboardLayout';
import AuthContext, { AuthProvider } from './auth/AuthContext';
import { VideoProvider } from './context/VideoContext';
import { useContext } from 'react';

// Fisherman Pages
import FishermanOverview from './pages/fisherman/FishermanOverview';
import LiveMarineMap from './pages/fisherman/LiveMarineMap';
import FishAvailability from './pages/fisherman/FishAvailability';
import ProhibitionDecider from './pages/fisherman/ProhibitionDecider';
import FishingZones from './pages/fisherman/FishingZones';
import WeatherConditions from './pages/fisherman/WeatherConditions';
import TripPlanner from './pages/fisherman/TripPlanner';
import MarketPrices from './pages/fisherman/MarketPrices';
import FishermanAbout from './pages/fisherman/FishermanAbout';

// Exporter Pages
import ExporterOverview from './pages/exporter/ExporterOverview';
import MarketIntelligence from './pages/exporter/MarketIntelligence';
import PriceForecast from './pages/exporter/PriceForecast';
import SupplierNetwork from './pages/exporter/SupplierNetwork';
import LogisticsPorts from './pages/exporter/LogisticsPorts';
import ExportInsights from './pages/exporter/ExportInsights';

// Researcher Pages
import ResearcherOverview from './pages/researcher/ResearcherOverview';
import SpeciesIntelligence from './pages/researcher/SpeciesIntelligence';
import OceanGlobe3D from './components/OceanGlobe3D';
import MigrationAnalytics from './pages/researcher/MigrationAnalytics';
import PollutionMonitoring from './pages/researcher/PollutionMonitoring';
import BiodiversityAnalytics from './pages/researcher/BiodiversityAnalytics';
import DataExplorer from './pages/researcher/DataExplorer';

// Protected Route wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return <div className="h-screen w-screen flex items-center justify-center bg-background"><div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Role-based Protected Route wrapper
const RoleProtectedRoute = ({ allowedRole }: { allowedRole: string }) => {
  const { user } = useContext(AuthContext);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.user_type !== allowedRole) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

// Automatic Redirector based on role
const DashboardRedirector = () => {
  const { user } = useContext(AuthContext);

  if (!user) return <Navigate to="/login" />;

  switch (user.user_type) {
    case 'Fisherman':
      return <Navigate to="/dashboard/fisherman/overview" replace />;
    case 'Exporter':
      return <Navigate to="/dashboard/exporter/overview" replace />;
    case 'Researcher':
      return <Navigate to="/dashboard/researcher/overview" replace />;
    default:
      return <Navigate to="/dashboard/researcher/overview" replace />;
  }
};

function App() {
  return (
    <VideoProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }>
              <Route path="/dashboard" element={<DashboardRedirector />} />

              {/* Fisherman Routes */}
              <Route element={<RoleProtectedRoute allowedRole="Fisherman" />}>
                <Route path="/dashboard/fisherman/overview" element={<FishermanOverview />} />
                <Route path="/dashboard/fisherman/live-map" element={<LiveMarineMap />} />
                <Route path="/dashboard/fisherman/availability" element={<FishAvailability />} />
                <Route path="/dashboard/fisherman/prohibition" element={<ProhibitionDecider />} />
                <Route path="/dashboard/fisherman/zones" element={<FishingZones />} />
                <Route path="/dashboard/fisherman/weather" element={<WeatherConditions />} />
                <Route path="/dashboard/fisherman/trip-planner" element={<TripPlanner />} />
                <Route path="/dashboard/fisherman/market-prices" element={<MarketPrices />} />
                <Route path="/dashboard/fisherman/profile" element={<FishermanAbout />} />
              </Route>

              {/* Exporter Routes */}
              <Route element={<RoleProtectedRoute allowedRole="Exporter" />}>
                <Route path="/dashboard/exporter/overview" element={<ExporterOverview />} />
                <Route path="/dashboard/exporter/market-intelligence" element={<MarketIntelligence />} />
                <Route path="/dashboard/exporter/price-forecast" element={<PriceForecast />} />
                <Route path="/dashboard/exporter/supplier-network" element={<SupplierNetwork />} />
                <Route path="/dashboard/exporter/logistics" element={<LogisticsPorts />} />
                <Route path="/dashboard/exporter/export-insights" element={<ExportInsights />} />
              </Route>

              {/* Researcher Routes */}
              <Route element={<RoleProtectedRoute allowedRole="Researcher" />}>
                <Route path="/dashboard/researcher/overview" element={<ResearcherOverview />} />
                <Route path="/dashboard/researcher/species" element={<SpeciesIntelligence />} />
                <Route path="/dashboard/researcher/3d-map" element={<OceanGlobe3D className="w-full h-[calc(100vh-5rem)] overflow-hidden rounded-xl border border-white/10 shadow-2xl bg-black" />} />
                <Route path="/dashboard/researcher/migration-analytics" element={<MigrationAnalytics />} />
                <Route path="/dashboard/researcher/pollution" element={<PollutionMonitoring />} />
                <Route path="/dashboard/researcher/biodiversity" element={<BiodiversityAnalytics />} />
                <Route path="/dashboard/researcher/data-explorer" element={<DataExplorer />} />
              </Route>

            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </VideoProvider>
  );
}

export default App;
