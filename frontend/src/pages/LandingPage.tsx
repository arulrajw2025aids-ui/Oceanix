import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Anchor, Waves, Map, TrendingUp, Ship, Fish, ArrowRight, ShieldCheck, Zap, Globe, 
  Menu, X, Activity, Database, Navigation, Compass, AlertTriangle, Target, CheckCircle2, ChevronRight, ChevronDown
} from 'lucide-react';
import { useVideo } from '../context/VideoContext';
import VideoToggle from '../components/VideoToggle';
import LanguageSelector from '../components/LanguageSelector';

// --- Custom Hook for Scroll Reveal ---
function useIntersectionObserver(options = {}) {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsIntersecting(true);
        if (ref.current) observer.unobserve(ref.current);
      }
    }, { threshold: 0.1, ...options });

    if (ref.current) observer.observe(ref.current);
    return () => {
      if (ref.current) observer.unobserve(ref.current);
    };
  }, []);

  return [ref, isIntersecting] as const;
}

const Reveal = ({ children, delay = 0, className = "" }: { children: React.ReactNode, delay?: number, className?: string }) => {
  const [ref, isVisible] = useIntersectionObserver();
  return (
    <div 
      ref={ref} 
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'} ${className}`}
    >
      {children}
    </div>
  );
};

const LandingPage = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [stats, setStats] = useState<any[]>([
    { label: 'Live Vessels', value: '127', trend: '+12 Active', color: 'text-white' },
    { label: 'Tuna Forecast', value: '84%', trend: 'High Probability', color: 'text-emerald-400' },
    { label: 'Market Rate', value: '₹412', suffix: '/kg', trend: '+₹18 Today', color: 'text-sky-300' },
    { label: 'Pressure Zones', value: '3', trend: 'Conservation Alert', color: 'text-rose-400' },
  ]);
  const { isVideoEnabled } = useVideo();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/demo/landing-stats');
        if (Array.isArray(res.data)) {
          setStats(res.data);
        }
      } catch (err) {
        console.error("Failed to fetch landing stats", err);
      }
    };
    fetchStats();
  }, []);

  const textHeading = isVideoEnabled ? 'text-white' : 'text-[#0B1527]';
  const textBody = isVideoEnabled ? 'text-slate-300' : 'text-slate-500';
  const textLabel = isVideoEnabled ? 'text-white' : 'text-slate-700';

  const navText = isScrolled || !isVideoEnabled ? 'text-slate-600' : 'text-white drop-shadow-md';
  const navLogoText = isScrolled || !isVideoEnabled ? 'text-[#0B1527]' : 'text-white drop-shadow-md';
  const navIconBg = isScrolled || !isVideoEnabled ? 'bg-[#0B1527] shadow-md' : 'bg-white shadow-lg';
  const navIconColor = isScrolled || !isVideoEnabled ? 'text-white' : 'text-[#0B1527]';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen text-slate-800 font-sans selection:bg-sky-200 selection:text-sky-900 overflow-x-hidden relative">
      
      {/* ── Fixed Video Background for the entire page ───────── */}
      <div className={`fixed inset-0 z-[-1] overflow-hidden ${isVideoEnabled ? 'bg-[#0B1527]' : 'bg-slate-50'}`}>
        {isVideoEnabled && (
          <video
            src="/video1.mp4"
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover"
          />
        )}
        {isVideoEnabled && <div className="absolute inset-0 bg-[#0B1527]/50" />}
      </div>

      {/* ── NAVIGATION ────────────────────────────────────────────── */}
      <nav className={`fixed w-full z-50 transition-all duration-300 ${isScrolled || !isVideoEnabled ? 'bg-white/90 backdrop-blur-lg border-b border-slate-200 shadow-sm py-4' : 'bg-transparent py-6'}`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${navIconBg}`}>
              <Anchor className={`w-5 h-5 ${navIconColor}`} />
            </div>
            <span className={`text-2xl font-extrabold tracking-widest ${navLogoText}`}>OCEANIX</span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-bold">
            <a href="#features" className={`hover:text-sky-400 transition-colors relative group ${navText}`}>
              Features
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-sky-500 transition-all group-hover:w-full"></span>
            </a>
            <a href="#roles" className={`hover:text-sky-400 transition-colors relative group ${navText}`}>
              Who It's For
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-sky-500 transition-all group-hover:w-full"></span>
            </a>
            <a href="#platform" className={`hover:text-sky-400 transition-colors relative group ${navText}`}>
              Platform
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-sky-500 transition-all group-hover:w-full"></span>
            </a>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <LanguageSelector />
            <Link to="/login" className={`px-5 py-2.5 text-[15px] font-bold hover:text-sky-400 transition-colors ${navText}`}>
              Login
            </Link>
            <Link to="/login" className={`px-5 py-2.5 rounded-xl font-bold text-[15px] transition-all shadow-md ${isScrolled || !isVideoEnabled ? 'bg-[#0B1527] text-white hover:bg-sky-700 shadow-slate-300' : 'bg-white text-[#0B1527] hover:bg-slate-100 shadow-black/20'}`}>
              Launch Dashboard
            </Link>
          </div>

          <button className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className={`w-6 h-6 ${navLogoText}`} /> : <Menu className={`w-6 h-6 ${navLogoText}`} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="absolute top-full left-0 w-full bg-white border-b border-slate-200 p-6 flex flex-col gap-4 shadow-xl md:hidden">
            <a href="#features" className="text-lg font-bold text-slate-700 py-2 border-b border-slate-100" onClick={() => setMobileMenuOpen(false)}>Features</a>
            <a href="#roles" className="text-lg font-bold text-slate-700 py-2 border-b border-slate-100" onClick={() => setMobileMenuOpen(false)}>Who It's For</a>
            <a href="#platform" className="text-lg font-bold text-slate-700 py-2 border-b border-slate-100" onClick={() => setMobileMenuOpen(false)}>Platform</a>
            <Link to="/login" className="text-lg font-bold text-slate-700 py-2 border-b border-slate-100">Login</Link>
            <Link to="/login" className="mt-4 px-5 py-4 rounded-xl bg-[#0B1527] text-white font-bold text-center">Launch Dashboard</Link>
          </div>
        )}
      </nav>

      {/* ── HERO SECTION ──────────────────────────────────────────── */}
      <section className="relative pt-28 pb-20 lg:pt-32 lg:pb-32 px-6 overflow-hidden">
        {/* Abstract Background Shapes */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-sky-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 -z-10" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 -z-10" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          <Reveal className="max-w-2xl z-10">
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full ${isVideoEnabled ? 'bg-white/10 border-white/20 text-white' : 'bg-slate-100 border-slate-200 text-slate-700'} backdrop-blur-sm border text-xs font-bold mb-8 shadow-sm`}>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live marine intelligence • Built for India's coastal ecosystem
            </div>
            
            <h1 className={`text-5xl md:text-6xl lg:text-[72px] font-extrabold leading-[1.1] tracking-tight ${textHeading} mb-8 drop-shadow-lg`}>
              Navigate the Ocean <br />
              with <span className="text-sky-400">AI Precision</span>
            </h1>
            
            <p className={`text-lg ${isVideoEnabled ? 'text-sky-100' : 'text-slate-600'} mb-10 leading-relaxed font-medium max-w-xl drop-shadow-md`}>
              Turn complex marine data into clear decisions. OCEANIX brings vessel intelligence, fish forecasting, marine analytics and market insights together in one connected platform.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/login" className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-sky-600 text-white font-bold text-lg hover:bg-sky-500 transition-all shadow-xl shadow-sky-900/30 group">
                Launch Dashboard
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a href="#features" className={`flex items-center justify-center gap-2 px-8 py-4 rounded-xl ${isVideoEnabled ? 'bg-white/10 border-white/30 text-white hover:bg-white/20' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'} backdrop-blur-md border font-bold text-lg transition-all shadow-sm`}>
                Explore Platform
              </a>
            </div>
          </Reveal>

          {/* Interactive Hero Visual */}
          <Reveal delay={200} className={`relative z-10 w-full h-[500px] lg:h-[600px] ${isVideoEnabled ? 'bg-white/10 border-white/20 shadow-black/20' : 'bg-white border-slate-200 shadow-slate-200/50'} backdrop-blur-md rounded-3xl border shadow-2xl overflow-hidden flex flex-col`}>
            <div className="absolute top-6 right-6 flex gap-2 z-20">
              <div className="w-3 h-3 rounded-full bg-rose-400/80 border border-rose-400 shadow-sm" />
              <div className="w-3 h-3 rounded-full bg-amber-400/80 border border-amber-400 shadow-sm" />
              <div className="w-3 h-3 rounded-full bg-emerald-400/80 border border-emerald-400 shadow-sm" />
            </div>
            
            <div className="flex-1 relative flex flex-col justify-center p-8 lg:p-10 text-left z-10">
              <div className="grid grid-cols-2 gap-6">
                {stats.map((item) => (
                  <div key={item.label} className={`rounded-2xl p-6 border shadow-sm backdrop-blur-sm hover:-translate-y-1 transition-all duration-300 group ${isVideoEnabled ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-100'}`}>
                    <div className={`text-xs font-bold mb-3 tracking-widest uppercase ${isVideoEnabled ? 'text-sky-100/80' : 'text-slate-500'}`}>{item.label}</div>
                    <div className={`text-4xl lg:text-5xl font-black ${item.color === 'text-white' && !isVideoEnabled ? 'text-slate-800' : item.color} mb-3 flex items-end`}>
                      {item.value}
                      {item.suffix && <span className={`text-lg font-bold ml-1 mb-1 ${isVideoEnabled ? 'text-slate-300' : 'text-slate-500'}`}>{item.suffix}</span>}
                    </div>
                    <div className={`text-[10px] font-bold inline-block px-2.5 py-1 rounded-md border transition-colors uppercase tracking-wider ${isVideoEnabled ? 'text-white/90 bg-white/10 border-white/10 group-hover:bg-white/20' : 'text-slate-600 bg-slate-200/50 border-slate-200 group-hover:bg-slate-200'}`}>{item.trend}</div>
                  </div>
                ))}
              </div>
              
              <div className={`mt-8 h-24 rounded-2xl border flex items-center justify-center gap-4 shadow-inner backdrop-blur-md relative overflow-hidden ${isVideoEnabled ? 'bg-[#0B1527]/40 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
                <div className={`absolute inset-0 bg-gradient-to-r ${isVideoEnabled ? 'from-transparent via-white/5 to-transparent' : 'from-transparent via-slate-200/50 to-transparent'} -translate-x-full animate-[shimmer_3s_infinite]`} />
                <Globe className="w-8 h-8 text-sky-400 animate-spin" style={{ animationDuration: '12s' }} />
                <span className={`text-sm font-bold tracking-wide ${isVideoEnabled ? 'text-white' : 'text-slate-700'}`}>Live marine data streaming from AIS transponders...</span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_12px_rgba(52,211,153,1)]" />
              </div>
            </div>
            
            {/* Ambient glows behind the cards */}
            <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-sky-500/20 blur-[100px] rounded-full pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-emerald-500/10 blur-[100px] rounded-full pointer-events-none" />
          </Reveal>
        </div>
      </section>

      {/* ── S1: MARINE INTELLIGENCE AT A GLANCE ──────────────────────── */}
      <section className="py-24 bg-transparent border-y border-white/20 px-6">
        <Reveal className="max-w-7xl mx-auto text-center">
          <h2 className={`text-3xl md:text-4xl font-extrabold ${textHeading} mb-4`}>One Ocean. Multiple Intelligence Layers.</h2>
          <p className={`text-lg ${textBody} mb-16 max-w-2xl mx-auto font-medium`}>
            OCEANIX connects real-time marine signals, predictive models and market intelligence into a single decision platform.
          </p>

          <div className="flex flex-col md:flex-row justify-between items-center gap-6 relative">
            {/* Connecting Line */}
            <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-slate-100 -translate-y-1/2 z-0" />
            
            {[
              { icon: <Ship />, label: "Vessels" },
              { icon: <Waves />, label: "Ocean Conditions" },
              { icon: <Fish />, label: "Fish Distribution" },
              { icon: <Target />, label: "Fishing Pressure" },
              { icon: <TrendingUp />, label: "Market Intelligence" }
            ].map((layer, i) => (
              <div key={i} className="relative z-10 flex flex-col items-center group cursor-default">
                <div className="w-16 h-16 bg-white border-2 border-slate-100 rounded-2xl flex items-center justify-center text-sky-600 group-hover:border-sky-400 group-hover:-translate-y-1 group-hover:shadow-lg transition-all duration-300">
                  {React.cloneElement(layer.icon as React.ReactElement, { className: "w-7 h-7" } as any)}
                </div>
                <div className={`mt-4 text-sm font-bold ${textLabel}`}>{layer.label}</div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>


      {/* ── S3: HOW OCEANIX WORKS ──────────────────────────────────── */}
      <section className="py-24 bg-transparent px-6 border-t border-white/20">
        <Reveal className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className={`text-3xl md:text-4xl font-extrabold ${textHeading} mb-4`}>From Ocean Data to Better Decisions</h2>
            <p className={`${textBody} font-medium max-w-2xl mx-auto`}>A seamless pipeline turning raw geospatial signals into actionable intelligence.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: '01', title: 'COLLECT', desc: 'AIS, Weather, Oceanographic, Satellite, Fisheries, Market data' },
              { step: '02', title: 'ANALYZE', desc: 'Data processing, Geospatial analytics, Pattern detection' },
              { step: '03', title: 'PREDICT', desc: 'Fish availability, Migration, Market rates, Fishing pressure' },
              { step: '04', title: 'DECIDE', desc: 'Fisherman recommendations, Research insights, Market planning' },
            ].map((item, i) => (
              <div key={i} className="relative group">
                <div className={`text-5xl font-black absolute -top-4 -left-2 z-0 transition-colors ${isVideoEnabled ? 'text-slate-100/20 group-hover:text-sky-500/30' : 'text-slate-100 group-hover:text-sky-50'}`}>{item.step}</div>
                <div className="relative z-10 pt-4">
                  <h3 className={`text-lg font-bold ${textHeading} mb-2`}>{item.title}</h3>
                  <p className={`text-sm ${textBody} font-medium leading-relaxed`}>{item.desc}</p>
                </div>
                {i < 3 && <ChevronRight className="hidden md:block absolute top-8 -right-6 text-slate-300 w-6 h-6" />}
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ── S4: AI INTELLIGENCE ────────────────────────────────────── */}
      <section id="features" className="py-24 bg-[#0B1527] px-6 text-white relative overflow-hidden">
        {/* Decorative Grid */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        
        <Reveal className="max-w-7xl mx-auto relative z-10">
          <div className="mb-16">
            <h2 className="text-3xl md:text-5xl font-extrabold mb-4">AI That Understands the Ocean</h2>
            <p className="text-sky-200 text-lg max-w-2xl font-medium">Predictive modeling built on years of historical data and real-time environmental observations.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: <Fish className="w-8 h-8 text-sky-400" />,
                title: 'Fish Availability Prediction',
                desc: 'Predict where and when target fish species are likely to be available using Sea temperature, Chlorophyll, historical catch data, and seasonal patterns.'
              },
              {
                icon: <Navigation className="w-8 h-8 text-emerald-400" />,
                title: 'Fish Migration Intelligence',
                desc: 'Analyze environmental patterns and historical observations to estimate migration paths across changing ocean zones.'
              },
              {
                icon: <TrendingUp className="w-8 h-8 text-violet-400" />,
                title: 'Market Forecasting',
                desc: 'Forecast fish market prices using historical market trends, seasonal demand, and supply chain disruptions.'
              }
            ].map((card, i) => (
              <div key={i} className="bg-white/5 border border-white/10 p-8 rounded-3xl hover:bg-white/10 transition-colors backdrop-blur-sm">
                <div className="mb-6">{card.icon}</div>
                <div className="inline-block px-2.5 py-1 bg-sky-500/20 text-sky-300 text-[10px] font-bold rounded mb-4 border border-sky-400/20">AI MODEL</div>
                <h3 className="text-xl font-bold mb-3">{card.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ── S5: INTERACTIVE MARINE MAP ─────────────────────────────── */}
  

      {/* ── S6: ROLE-BASED INTELLIGENCE ────────────────────────────── */}
      <section id="roles" className="py-24 bg-transparent px-6 border-t border-white/20">
        <Reveal className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className={`text-3xl md:text-5xl font-extrabold ${textHeading} mb-4`}>Built for Everyone on the Coast</h2>
            <p className={`text-lg ${textBody} font-medium max-w-2xl mx-auto`}>Connected intelligence customized for your specific operational needs.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                role: 'Fisherman',
                quote: 'Know where to fish. Know what to expect.',
                features: ['Fish availability forecast', 'Migration intelligence', 'Fishing zone recommendations', 'Weather/ocean conditions', 'Vessel awareness'],
                btn: 'Explore Fisherman Dashboard',
                icon: <Anchor className="w-8 h-8 text-sky-600" />
              },
              {
                role: 'Exporter',
                quote: 'Understand the market before you move.',
                features: ['Market price trends', 'Price forecasting', 'Export intelligence', 'Harbor-wise comparison', 'Demand insights'],
                btn: 'Explore Exporter Dashboard',
                icon: <TrendingUp className="w-8 h-8 text-indigo-600" />
              },
              {
                role: 'Researcher',
                quote: 'Turn marine data into scientific insight.',
                features: ['Marine datasets', 'Species distribution', 'Migration analysis', 'Environmental monitoring', 'Pollution intelligence'],
                btn: 'Explore Researcher Dashboard',
                icon: <Database className="w-8 h-8 text-emerald-600" />
              }
            ].map((r, i) => (
              <div key={i} className="flex flex-col bg-slate-50 border border-slate-200 rounded-3xl p-8 hover:shadow-xl hover:border-sky-200 transition-all">
                <div className="w-14 h-14 bg-white border border-slate-200 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                  {r.icon}
                </div>
                <h3 className="text-2xl font-black text-[#0B1527] mb-2">{r.role}</h3>
                <p className="text-sm font-bold text-sky-600 mb-8">"{r.quote}"</p>
                
                <ul className="space-y-3 mb-8 flex-1">
                  {r.features.map((f, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-slate-600 font-medium">
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
                
                <Link to="/login" className="w-full py-3 bg-white border-2 border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-100 transition-colors text-center text-sm">
                  {r.btn}
                </Link>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ── S7: MARINE ENVIRONMENT ─────────────────────────────────── */}

      {/* ── S8: FISH SPECIES INTELLIGENCE ──────────────────────────── */}
      <section className="py-24 bg-transparent px-6">
        <Reveal className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className={`text-3xl md:text-5xl font-extrabold ${textHeading} mb-4`}>Know the Species. Understand the Pattern.</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {['Tuna', 'Sardine', 'Mackerel', 'Pomfret', 'Anchovy'].map((fish) => (
              <div key={fish} className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center hover:bg-sky-50 hover:border-sky-200 transition-colors cursor-pointer group">
                <Fish className="w-8 h-8 mx-auto mb-3 text-slate-400 group-hover:text-sky-500 transition-colors" />
                <h4 className="font-bold text-slate-700">{fish}</h4>
                <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-wider">Simulated Data</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ── S9: DATA SOURCES ───────────────────────────────────────── */}
      <section className="py-24 bg-transparent border-t border-white/20 px-6 text-center">
        <Reveal className="max-w-5xl mx-auto">
          <h2 className={`text-3xl font-extrabold ${textHeading} mb-12`}>Powered by Multiple Marine Data Sources</h2>
          
          <div className="flex flex-wrap justify-center gap-3 mb-10">
            {['AIS', 'Satellite Data', 'Oceanographic Data', 'Weather Data', 'Fisheries Data', 'Market Data'].map(src => (
              <span key={src} className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-600 shadow-sm">{src}</span>
            ))}
          </div>
          
          <div className="flex justify-center mb-10 text-slate-400">
            <ArrowRight className="w-6 h-6 rotate-90" />
          </div>

          <div className="inline-block bg-[#0B1527] text-white px-8 py-4 rounded-xl font-black text-xl shadow-lg border border-slate-800">
            OCEANIX INTELLIGENCE ENGINE
          </div>
        </Reveal>
      </section>

      {/* ── S10: PLATFORM STATISTICS ───────────────────────────────── */}

      {/* ── S11: WHY OCEANIX ───────────────────────────────────────── */}
  

      {/* ── S12: RESEARCH & TECHNOLOGY ─────────────────────────────── */}

      {/* ── S13: FINAL CTA ─────────────────────────────────────────── */}

      {/* ── Cinematic Video 2 ────────────────────────────────── */}
      <section 
        className={`relative w-full h-[50vh] overflow-hidden ${isVideoEnabled ? 'bg-[#0B1527]' : 'bg-slate-900'}`}
        style={{ maskImage: 'linear-gradient(to bottom, transparent, black 15%, black 85%, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 15%, black 85%, transparent)' }}
      >
        {isVideoEnabled && (
          <video
            src="/video2.mp4"
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover absolute inset-0"
          />
        )}
        <div className="absolute inset-0 bg-[#0B1527]/70" />
        <div className="absolute inset-0 flex flex-col items-center justify-center pb-16 text-center px-6 pointer-events-none">
          <Anchor className="w-12 h-12 text-white/90 mb-4 animate-pulse drop-shadow-lg" />
          <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-4 tracking-tight drop-shadow-lg">
            A Sustainable Future for Our Oceans
          </h2>
        </div>
      </section>

      <VideoToggle />
    </div>
  );
};

export default LandingPage;
