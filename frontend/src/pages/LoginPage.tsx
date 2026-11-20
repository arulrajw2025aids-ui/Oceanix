import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Activity, Map, TrendingUp, Brain, ShieldAlert, Navigation } from 'lucide-react';
import axios from 'axios';
import AuthContext from '../auth/AuthContext';
import { useVideo } from '../context/VideoContext';
import VideoToggle from '../components/VideoToggle';
import LanguageSelector from '../components/LanguageSelector';

interface DemoCredential {
  role: "Fisherman" | "Researcher" | "Exporter";
  email: string;
  password: string;
  icon: string;
  demoToken: string;
  redirect: string;
}

const DEMO_CREDENTIALS: DemoCredential[] = [
  { role: "Fisherman", email: "fisherman@oceanix.demo", password: "Fisher@123", icon: "🚤", demoToken: "demo-fisherman", redirect: "/dashboard/fisherman/overview" },
  { role: "Researcher", email: "researcher@oceanix.demo", password: "Research@123", icon: "🔬", demoToken: "demo-researcher", redirect: "/dashboard/researcher/overview" },
  { role: "Exporter", email: "exporter@oceanix.demo", password: "Export@123", icon: "📦", demoToken: "demo-exporter", redirect: "/dashboard/exporter/overview" }
];

const FEATURES = [
  {
    title: "Marine Intelligence",
    description: "AI-powered insights from oceanographic, fisheries and environmental data.",
    icon: <Brain className="w-6 h-6 text-sky-300" />
  },
  {
    title: "Real-Time Monitoring",
    description: "Monitor marine conditions, vessels and changing ocean environments.",
    icon: <Activity className="w-6 h-6 text-sky-300" />
  },
  {
    title: "AI-Powered Prediction",
    description: "Forecast fish availability, marine conditions and important ocean trends.",
    icon: <TrendingUp className="w-6 h-6 text-sky-300" />
  },
  {
    title: "Smart Decision Support",
    description: "Turn complex marine data into clear, actionable information.",
    icon: <Navigation className="w-6 h-6 text-sky-300" />
  }
];

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const { isVideoEnabled } = useVideo();

  const handleDemoFill = (cred: DemoCredential) => {
    setEmail(cred.email);
    setPassword(cred.password);
    setError('');
    setSuccessMessage(`${cred.role} credentials filled`);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setLoading(true);
    
    // Allow animation to show
    await new Promise(r => setTimeout(r, 600));

    // Check for demo credentials
    const demoUser = DEMO_CREDENTIALS.find(u => u.email === email && u.password === password);
    if (demoUser) {
      try {
        await login(demoUser.demoToken);
        navigate(demoUser.redirect);
      } catch (err) {
        setError('Demo login failed. Please try again.');
      } finally {
        setLoading(false);
      }
      return;
    }
    
    // Try real backend login
    try {
      const formData = new URLSearchParams();
      formData.append('username', email);
      formData.append('password', password);

      const response = await axios.post('http://localhost:8000/api/auth/login', formData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      const token = response.data.access_token;
      await login(token);
      
      // Fetch user to know role for redirect
      const userRes = await axios.get('http://localhost:8000/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const role = userRes.data.user_type.toLowerCase();
      navigate(`/dashboard/${role}/overview`);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen w-full flex flex-col md:flex-row relative overflow-hidden ${isVideoEnabled ? 'bg-[#0B1527]' : 'bg-slate-50'}`}>
      <div className="absolute top-6 right-6 z-50">
        <LanguageSelector />
      </div>
      {/* Background Video (Visible everywhere) */}
      {isVideoEnabled && (
        <video 
          src="/video3.mp4" 
          autoPlay 
          loop 
          muted 
          playsInline 
          preload="auto" 
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}
      {/* Subtle overlay for the entire screen to ensure readability */}
      {isVideoEnabled && <div className="absolute inset-0 bg-slate-900/75" />}

      {/* Center: Login Card */}
      <div className="w-full flex-1 min-h-screen flex flex-col justify-center p-6 md:p-12 bg-transparent relative z-10">
        <div className={`max-w-[500px] w-full mx-auto ${isVideoEnabled ? 'bg-[#0B1527]/60 border-white/10' : 'bg-[#0B1527] border-slate-800'} backdrop-blur-xl border p-8 md:p-10 rounded-3xl shadow-2xl`}>
          {/* Logo / Branding */}
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-white">OCEANIX</h1>
            </div>
            <p className="text-xs font-bold tracking-widest text-sky-400 uppercase mb-4">SMART MARINE INTELLIGENCE PLATFORM</p>
            <p className="text-base text-slate-300 leading-relaxed font-medium">
              Real-time marine intelligence, underwater monitoring & AI-powered decision support
            </p>
          </div>

          {/* Login Form */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">Sign in</h2>
            <p className="text-base text-slate-300 mb-6 font-medium">Access the Oceanix Smart Marine Intelligence Platform</p>

            {error && (
              <div className="mb-5 p-4 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl text-base flex items-start gap-2">
                <ShieldAlert className="w-5 h-5 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            
            {successMessage && (
              <div className="mb-5 p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl text-base flex items-start gap-2">
                <Activity className="w-5 h-5 mt-0.5 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-base font-bold text-slate-200 mb-2" htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-5 py-4 text-white text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 transition-all"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-base font-bold text-slate-200 mb-2" htmlFor="password">Password</label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    className="w-full bg-white/10 border border-white/20 rounded-xl pl-5 pr-12 py-4 text-white text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 transition-all"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-5 flex items-center text-slate-400 hover:text-white transition-colors"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 mt-6 bg-sky-600 hover:bg-sky-500 text-white text-lg font-bold rounded-xl transition-all shadow-lg shadow-sky-600/30 flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Sign In'}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-slate-300 text-base">
                Don't have an account?{' '}
                <Link to="/register" className="text-sky-400 hover:text-sky-300 font-bold hover:underline transition-colors">
                  Create Account
                </Link>
              </p>
            </div>
          </div>

          {/* Demo Credentials */}
          <div className="mt-8">
            <div className="flex items-center gap-3 mb-4">
              <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wide">DEMO CREDENTIALS</h3>
              <span className="px-3 py-1 bg-sky-500/20 text-sky-300 text-[10px] font-bold rounded-full border border-sky-400/30">DEMO MODE</span>
            </div>
            <p className="text-sm text-slate-400 mb-6 font-medium leading-relaxed">
              Use any of the credentials below to explore Oceanix without creating an account.
            </p>
            
            <div className="grid grid-cols-3 gap-4">
              {DEMO_CREDENTIALS.map((cred) => (
                <button
                  key={cred.role}
                  type="button"
                  onClick={() => handleDemoFill(cred)}
                  className="flex flex-col items-center justify-center bg-white/5 border border-white/10 hover:bg-white/15 hover:border-white/30 rounded-xl py-4 px-2 transition-all group"
                  aria-label={`Fill ${cred.role} credentials`}
                >
                  <span className="text-3xl mb-2 opacity-90 group-hover:opacity-100 group-hover:scale-110 transition-transform">{cred.icon}</span>
                  <span className="text-sm font-bold text-white">{cred.role}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>



      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          opacity: 0;
          animation: fadeInUp 0.8s ease-out forwards;
        }
      `}</style>
      <VideoToggle />
    </div>
  );
};

export default LoginPage;
