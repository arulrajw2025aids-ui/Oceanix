import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import DashboardLayout from './layouts/DashboardLayout';
import AuthContext, { AuthProvider } from './auth/AuthContext';
import { VideoProvider } from './context/VideoContext';
import { lazy, Suspense, useContext } from 'react';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const FishermanOverview = lazy(() => import('./pages/fisherman/FishermanOverview'));
const LiveMarineMap = lazy(() => import('./pages/fisherman/LiveMarineMap'));
const FishAvailability = lazy(() => import('./pages/fisherman/FishAvailability'));
const ProhibitionDecider = lazy(() => import('./pages/fisherman/ProhibitionDecider'));
const FishingZones = lazy(() => import('./pages/fisherman/FishingZones'));
const WeatherConditions = lazy(() => import('./pages/fisherman/WeatherConditions'));
const TripPlanner = lazy(() => import('./pages/fisherman/TripPlanner'));
const MarketPrices = lazy(() => import('./pages/fisherman/MarketPrices'));
const FishermanAbout = lazy(() => import('./pages/fisherman/FishermanAbout'));
const ExporterOverview = lazy(() => import('./pages/exporter/ExporterOverview'));
const MarketIntelligence = lazy(() => import('./pages/exporter/MarketIntelligence'));
const PriceForecast = lazy(() => import('./pages/exporter/PriceForecast'));
const SupplierNetwork = lazy(() => import('./pages/exporter/SupplierNetwork'));
const LogisticsPorts = lazy(() => import('./pages/exporter/LogisticsPorts'));
const ExportInsights = lazy(() => import('./pages/exporter/ExportInsights'));
const ResearcherOverview = lazy(() => import('./pages/researcher/ResearcherOverview'));
const SpeciesIntelligence = lazy(() => import('./pages/researcher/SpeciesIntelligence'));
const OceanGlobe3D = lazy(() => import('./components/OceanGlobe3D'));
const MigrationAnalytics = lazy(() => import('./pages/researcher/MigrationAnalytics'));
const PollutionMonitoring = lazy(() => import('./pages/researcher/PollutionMonitoring'));
const BiodiversityAnalytics = lazy(() => import('./pages/researcher/BiodiversityAnalytics'));
const DataExplorer = lazy(() => import('./pages/researcher/DataExplorer'));

const RouteLoading = () => (
  <div role="status" aria-label="Loading page" className="h-screen w-screen flex items-center justify-center bg-background">
    <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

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
          <Suspense fallback={<RouteLoading />}>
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
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </VideoProvider>
  );
}

export default App;
