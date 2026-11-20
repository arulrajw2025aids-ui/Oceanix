import { useState, useEffect } from 'react';
import { 
  AlertTriangle, ShieldAlert, TrendingDown, ThermometerSun, Download, 
  Save, Bell, MapPin, Fish, Calendar as CalendarIcon, Anchor,
  CheckCircle2, Info, Search, FileText, ChevronRight, Activity, Clock
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
  AreaChart, Area, BarChart, Bar, ReferenceArea, Legend
} from 'recharts';

// Types
interface MonthData {
  month: string;
  availability: number;
  pressure: number;
  spawning: number;
  stock: number;
  conservation_score: number;
}

interface Alternative {
  period: string;
  duration: number;
  availability: number;
  recovery: string;
  confidence: number;
  score: number;
}

interface AnalysisResult {
  recommended_start: string;
  recommended_end: string;
  duration_days: number;
  average_availability: number;
  fishing_pressure: string;
  spawning_risk: string;
  stock_level: string;
  conservation_score: number;
  confidence: number;
  reason: string;
  monthly_data: MonthData[];
  alternatives: Alternative[];
  is_fallback: boolean;
}

interface AIReport {
  executiveSummary: string;
  marineStatus: { overallStatus: string, riskLevel: string, summary: string };
  fishForecast: { summary: string, trends: { species: string, status: string }[] };
  topFishingZones: { name: string, reason: string }[];
  oceanConditions: { summary: string, riskLevel: string };
  vesselActivity: { summary: string, fishingPressure: string };
  tripAnalysis: { summary: string, riskLevel: string };
  marketAnalysis: { summary: string, trends: { species: string, trend: string }[] };
  prohibitionAnalysis: { recommendedStart: string, recommendedEnd: string, durationDays: number, reason: string, confidence: number };
  keyInsights: string[];
  fishermanRecommendations: string[];
}

const calendarMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function ProhibitionDecider() {
  const [region, setRegion] = useState('Kerala Coast');
  const [species, setSpecies] = useState('Sardine');
  const [year, setYear] = useState('2027');
  const [method, setMethod] = useState('Gillnet');
  
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  
  // Report State
  const [generatingReport, setGeneratingReport] = useState(false);
  const [reportSteps, setReportSteps] = useState(0);
  const [report, setReport] = useState<AIReport | null>(null);

  const performAnalysis = async (currentRegion = region, currentSpecies = species, currentYear = year, currentMethod = method) => {
    try {
      const res = await fetch('http://localhost:8000/api/prohibition/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ region: currentRegion, species: currentSpecies, year: currentYear, method: currentMethod })
      });
      if (res.ok) {
        const data = await res.json();
        return data;
      }
      return null;
    } catch (e) {
      console.error(e);
      return null;
    }
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    setResult(null);
    setReport(null); // Clear previous report to enforce single source of truth sync
    
    const data = await performAnalysis(region, species, year, method);
    if (data) {
      setResult(data);
    }
    
    setAnalyzing(false);
  };

  const handleGenerateReport = async () => {
    let currentResult = result;
    
    // If no result exists yet (or user changed params without analyzing), force run analysis first
    if (!currentResult) {
      setAnalyzing(true);
      currentResult = await performAnalysis(region, species, year, method);
      setResult(currentResult);
      setAnalyzing(false);
    }
    
    if (!currentResult) {
      alert("Failed to analyze data. Cannot generate report.");
      return;
    }

    setGeneratingReport(true);
    setReportSteps(0);
    setReport(null);
    
    // Simulate multi-step progress UI
    for (let i = 1; i <= 5; i++) {
      await new Promise(r => setTimeout(r, 800));
      setReportSteps(i);
    }

    try {
      const res = await fetch('http://localhost:8000/api/prohibition/generate-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          region, species, year, method,
          prohibition_analysis: currentResult, // Passing the single source of truth!
          dashboard_data: { 
            active_vessels: 42, 
            avg_sst: 27.8,
            fishing_zones: 3,
            pressure: currentResult.fishing_pressure || 'HIGH',
            availability: currentResult.average_availability || 45
          } 
        })
      });
      
      if (res.ok) {
        const data = await res.json();
        setReport(data.report);
        setReportSteps(6);
        setTimeout(() => {
          window.print();
        }, 800);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setGeneratingReport(false);
    }
  };

  const handleSave = () => {
    if (!result) {
      alert('Run an analysis first to save the results.');
      return;
    }
    const data = { region, species, year, method, result, report, date: new Date().toISOString() };
    localStorage.setItem('oceanix_prohibition_save', JSON.stringify(data));
    alert('Analysis saved successfully! ✓');
  };

  useEffect(() => {
    const saved = localStorage.getItem('oceanix_prohibition_save');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setRegion(parsed.region);
        setSpecies(parsed.species);
        setYear(parsed.year);
        setMethod(parsed.method);
        setResult(parsed.result);
        setReport(parsed.report);
      } catch (e) {}
    } else {
      handleAnalyze();
    }
  }, []);

  const getMonthStatus = (m: string) => {
    if (!result) return { label: 'Unknown', color: 'bg-slate-200' };
    
    // Check if in prohibition period
    const st_idx = calendarMonths.findIndex(c => result.recommended_start.includes(c));
    const en_idx = calendarMonths.findIndex(c => result.recommended_end.includes(c));
    const cur_idx = calendarMonths.indexOf(m);
    
    let isProhibition = false;
    if (st_idx !== -1 && en_idx !== -1) {
      if (en_idx >= st_idx) isProhibition = (cur_idx >= st_idx && cur_idx <= en_idx);
      else isProhibition = (cur_idx >= st_idx || cur_idx <= en_idx);
    }

    if (isProhibition) return { label: 'Recommended Prohibition', color: 'bg-rose-500 border-rose-600 shadow-md scale-110' };
    
    // Check monthly score
    const monthData = result.monthly_data.find(d => d.month === m);
    if (monthData) {
      if (monthData.conservation_score > 75) return { label: 'Caution', color: 'bg-amber-400' };
    }
    return { label: 'Open', color: 'bg-emerald-500' };
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-primary">Prohibition & AI Reporting</h1>
          <p className="text-muted text-sm mt-1">2-Month Closure analysis and Comprehensive Marine Intelligence</p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 font-bold text-sm shadow-sm hover:bg-slate-50">
            <Save className="w-4 h-4"/> Save Analysis
          </button>
          <button onClick={handleGenerateReport} disabled={generatingReport || analyzing} className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-xl font-bold text-sm shadow-sm hover:bg-accent/90 disabled:opacity-70">
            {generatingReport ? <RefreshIcon className="w-4 h-4 animate-spin"/> : <FileText className="w-4 h-4"/>} 
            Generate AI Report
          </button>
        </div>
      </div>

      {/* Top Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 no-print">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-sm font-bold text-muted uppercase flex items-center gap-2"><CalendarIcon className="w-4 h-4" /> Recommended Closure</h3>
          <p className="text-lg font-bold text-accent mt-2 leading-tight">
            {analyzing ? 'Analyzing...' : result ? `${result.recommended_start.toUpperCase()} – ${result.recommended_end.toUpperCase()}` : 'Pending'}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-sm font-bold text-muted uppercase flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> AI Confidence</h3>
          <p className="text-2xl font-bold text-primary mt-2">
            {analyzing ? '--' : result ? `${result.confidence}%` : '--'}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-sm font-bold text-muted uppercase flex items-center gap-2"><Fish className="w-4 h-4" /> Average Availability</h3>
          <p className="text-2xl font-bold text-orange-600 mt-2">
            {analyzing ? '--' : result ? `${result.average_availability}%` : '--'}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-sm font-bold text-muted uppercase flex items-center gap-2"><Anchor className="w-4 h-4" /> Fishing Pressure</h3>
          <p className="text-2xl font-bold text-rose-600 mt-2">
            {analyzing ? '--' : result ? result.fishing_pressure : '--'}
          </p>
        </div>
      </div>

      {/* Main Analysis Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 no-print">
        
        {/* Left: Input & Result Card */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-primary mb-4">Analysis Parameters</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Region</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <select className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none" value={region} onChange={e => { setRegion(e.target.value); setResult(null); setReport(null); }}>
                    <option>Kerala Coast</option>
                    <option>Tamil Nadu Coast</option>
                    <option>Andhra Coast</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Target Species</label>
                <div className="relative">
                  <Fish className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <select className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none" value={species} onChange={e => { setSpecies(e.target.value); setResult(null); setReport(null); }}>
                    <option>Sardine</option>
                    <option>Tuna</option>
                    <option>Mackerel</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Analysis Year</label>
                  <select className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none" value={year} onChange={e => { setYear(e.target.value); setResult(null); setReport(null); }}>
                    <option>2026</option>
                    <option>2027</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Method</label>
                  <select className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none" value={method} onChange={e => { setMethod(e.target.value); setResult(null); setReport(null); }}>
                    <option>Trawl</option>
                    <option>Gillnet</option>
                  </select>
                </div>
              </div>
              <button onClick={handleAnalyze} disabled={analyzing} className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 px-4 rounded-xl mt-2 flex items-center justify-center gap-2">
                {analyzing ? <RefreshIcon className="w-4 h-4 animate-spin"/> : <Search className="w-4 h-4" />} Analyze Prohibition
              </button>
            </div>
          </div>

          {result && !analyzing && (
            <div className={`bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-md border border-slate-700 p-6 text-white relative overflow-hidden`}>
              {result.is_fallback && (
                <div className="absolute top-0 right-0 bg-amber-500 text-black text-[10px] font-black px-2 py-1 rounded-bl-lg">
                  FALLBACK ENGINE
                </div>
              )}
              <h2 className="text-xs font-bold text-accent uppercase tracking-wider mb-2">AI RECOMMENDED CLOSURE</h2>
              <p className="text-3xl font-black">{result.recommended_start.toUpperCase()} – {result.recommended_end.toUpperCase()}</p>
              
              <div className="grid grid-cols-2 gap-4 mt-6">
                <div><p className="text-slate-400 text-xs font-bold uppercase">Duration</p><p className="font-bold">~{result.duration_days} Days (2 Months)</p></div>
                <div><p className="text-slate-400 text-xs font-bold uppercase">Fish Avail.</p><p className="font-bold text-amber-400">LOW ({result.average_availability}%)</p></div>
                <div><p className="text-slate-400 text-xs font-bold uppercase">Consrv. Score</p><p className="font-bold text-emerald-400">{result.conservation_score}/100</p></div>
                <div><p className="text-slate-400 text-xs font-bold uppercase">Spawning Risk</p><p className="font-bold text-rose-400">{result.spawning_risk}</p></div>
              </div>
              
              <div className="mt-6 pt-5 border-t border-slate-700">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2"><Info className="w-4 h-4"/> AI Reasoning</h4>
                <p className="text-sm text-slate-300 leading-relaxed italic">"{result.reason}"</p>
              </div>
              <p className="text-[10px] text-slate-500 mt-4 leading-tight">AI recommendations are decision-support insights and do not independently establish legal fishing restrictions.</p>
            </div>
          )}
        </div>

        {/* Right: Charts & Calendar */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h3 className="font-bold text-primary mb-4 flex items-center gap-2"><CalendarIcon className="w-5 h-5 text-accent"/> 12-Month Conservation Calendar</h3>
            <div className="grid grid-cols-6 md:grid-cols-12 gap-2">
              {calendarMonths.map(m => {
                const status = getMonthStatus(m);
                return (
                  <div key={m} className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${status.color.includes('rose') ? 'border-rose-200 bg-rose-50' : 'border-slate-100 bg-slate-50'}`}>
                    <span className={`text-xs font-bold mb-2 ${status.color.includes('rose') ? 'text-rose-700' : 'text-slate-500'}`}>{m}</span>
                    <div className={`w-3 h-3 rounded-full ${status.color.split(' ')[0]}`}></div>
                  </div>
                )
              })}
            </div>
            <div className="flex gap-5 mt-5 text-xs font-bold text-slate-500 justify-center">
              <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div> Open Fishing</span>
              <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-amber-400"></div> Caution (High Score)</span>
              <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-rose-500"></div> 2-Month AI Prohibition</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h3 className="font-bold text-primary mb-6">Conservation Scoring & Availability</h3>
            {result ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={result.monthly_data}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis yAxisId="left" domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} width={30} />
                    <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Legend verticalAlign="top" height={36}/>
                    <ReferenceArea yAxisId="left" x1={result.recommended_start.split(' ')[1]} x2={result.recommended_end.split(' ')[1]} fill="#fee2e2" fillOpacity={0.5} strokeOpacity={0}/>
                    <Area yAxisId="left" type="monotone" dataKey="availability" name="Fish Avail (%)" stroke="#0ea5e9" fill="#e0f2fe" strokeWidth={3} />
                    <Area yAxisId="left" type="monotone" dataKey="conservation_score" name="Conserv. Score" stroke="#f43f5e" fill="transparent" strokeWidth={2} strokeDasharray="4 4" />
                    <Area yAxisId="left" type="monotone" dataKey="pressure" name="Fishing Pressure" stroke="#eab308" fill="transparent" strokeWidth={2} strokeDasharray="2 2" />
                    <Area yAxisId="left" type="monotone" dataKey="spawning" name="Spawning Prob" stroke="#8b5cf6" fill="transparent" strokeWidth={2} strokeDasharray="6 6" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center bg-slate-50 rounded-xl text-slate-400 font-bold">Run Analysis to view chart</div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h3 className="font-bold text-primary mb-4">Alternative 2-Month Windows</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-3">Period</th>
                    <th className="px-3 py-3 text-right">Avail.</th>
                    <th className="px-3 py-3 text-right">Consrv. Score</th>
                    <th className="px-3 py-3 text-right">Conf.</th>
                  </tr>
                </thead>
                <tbody>
                  {result ? result.alternatives.map((alt, i) => (
                    <tr key={i} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="px-3 py-3 font-bold text-slate-700">{alt.period}</td>
                      <td className="px-3 py-3 text-right text-slate-500">{alt.availability}%</td>
                      <td className="px-3 py-3 text-right font-bold text-emerald-600">{alt.score}/100</td>
                      <td className="px-3 py-3 text-right font-bold text-slate-600">{alt.confidence}%</td>
                    </tr>
                  )) : (
                    <tr><td colSpan={4} className="p-4 text-center text-slate-400 font-bold">No alternatives available</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Generating Stepper */}
      {generatingReport && !report && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full">
            <h2 className="text-xl font-black text-primary mb-6 flex items-center gap-2"><FileText className="w-6 h-6 text-accent"/> GENERATING REPORT</h2>
            <div className="space-y-4">
              {['Collecting marine data', 'Analyzing fish availability', 'Analyzing fishing pressure', 'Analyzing ocean conditions', 'Finding optimal closure window', 'Generating AI report text'].map((step, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  {reportSteps > idx ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : reportSteps === idx ? <RefreshIcon className="w-5 h-5 text-accent animate-spin" /> : <div className="w-5 h-5 border-2 border-slate-200 rounded-full"/>}
                  <span className={`font-bold text-sm ${reportSteps > idx ? 'text-slate-800' : reportSteps === idx ? 'text-accent' : 'text-slate-400'}`}>Step {idx+1}: {step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MASSIVE AI REPORT UI */}
      {report && (
        <div className="mt-12 bg-white rounded-3xl shadow-xl border-t-4 border-accent overflow-hidden" id="oceanix-report">
          <div className="bg-slate-900 p-8 text-white flex justify-between items-end">
            <div>
              <h1 className="text-3xl font-black tracking-tight text-white mb-2">OCEANIX AI MARINE INTELLIGENCE REPORT</h1>
              <div className="flex gap-4 text-sm font-bold text-slate-400">
                <span>REGION: <span className="text-white">{region}</span></span>
                <span>SPECIES: <span className="text-white">{species}</span></span>
                <span>YEAR: <span className="text-white">{year}</span></span>
                <span>METHOD: <span className="text-white">{method}</span></span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Generated</p>
              <p className="font-bold">{new Date().toLocaleString()}</p>
            </div>
          </div>
          
          <div className="p-8 space-y-10">
            
            <section>
              <h2 className="text-lg font-black text-slate-800 uppercase tracking-wider mb-3 border-b-2 border-slate-100 pb-2">Executive Summary</h2>
              <p className="text-slate-700 leading-relaxed font-medium">{report.executiveSummary}</p>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <section>
                <h2 className="text-lg font-black text-slate-800 uppercase tracking-wider mb-3 border-b-2 border-slate-100 pb-2">Marine Status</h2>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p className="text-sm text-slate-500 font-bold mb-1">Overall Status: <span className="text-slate-800">{report.marineStatus.overallStatus}</span></p>
                  <p className="text-sm text-slate-500 font-bold mb-2">Risk Level: <span className="text-slate-800">{report.marineStatus.riskLevel}</span></p>
                  <p className="text-sm text-slate-700 italic">{report.marineStatus.summary}</p>
                </div>
              </section>

              <section>
                <h2 className="text-lg font-black text-slate-800 uppercase tracking-wider mb-3 border-b-2 border-slate-100 pb-2">Prohibition Recommendation</h2>
                <div className="bg-rose-50 p-4 rounded-xl border border-rose-100">
                  <p className="text-sm text-rose-500 font-bold mb-1">Recommended Period: <span className="text-rose-700">{report.prohibitionAnalysis.recommendedStart} – {report.prohibitionAnalysis.recommendedEnd}</span></p>
                  <p className="text-sm text-slate-600 font-medium mb-1">Conservation Score: <span className="font-bold">{result?.conservation_score}/100</span> | AI Confidence: <span className="font-bold">{report.prohibitionAnalysis.confidence}%</span></p>
                  <p className="text-sm text-rose-700 italic mt-2">{report.prohibitionAnalysis.reason}</p>
                </div>
              </section>

              <section>
                <h2 className="text-lg font-black text-slate-800 uppercase tracking-wider mb-3 border-b-2 border-slate-100 pb-2">Vessel & Fishing Pressure</h2>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p className="text-sm text-slate-500 font-bold mb-2">Fishing Pressure: <span className="text-slate-800">{report.vesselActivity.fishingPressure}</span></p>
                  <p className="text-sm text-slate-700 italic">{report.vesselActivity.summary}</p>
                </div>
              </section>

              <section>
                <h2 className="text-lg font-black text-slate-800 uppercase tracking-wider mb-3 border-b-2 border-slate-100 pb-2">Ocean Conditions</h2>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p className="text-sm text-slate-500 font-bold mb-2">Environmental Risk: <span className="text-slate-800">{report.oceanConditions.riskLevel}</span></p>
                  <p className="text-sm text-slate-700 italic">{report.oceanConditions.summary}</p>
                </div>
              </section>
            </div>

            <section>
              <h2 className="text-lg font-black text-slate-800 uppercase tracking-wider mb-3 border-b-2 border-slate-100 pb-2">Key Insights</h2>
              <ul className="space-y-2">
                {report.keyInsights.map((ki, i) => (
                  <li key={i} className="flex gap-2 text-slate-700 font-medium">
                    <ChevronRight className="w-5 h-5 text-accent shrink-0"/> {ki}
                  </li>
                ))}
              </ul>
            </section>
            
            <section>
              <h2 className="text-lg font-black text-slate-800 uppercase tracking-wider mb-3 border-b-2 border-slate-100 pb-2">Recommendations for Fishermen</h2>
              <ul className="space-y-2">
                {report.fishermanRecommendations.map((rec, i) => (
                  <li key={i} className="flex gap-2 text-slate-700 font-medium">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0"/> {rec}
                  </li>
                ))}
              </ul>
            </section>
            
          </div>
          <div className="bg-slate-100 p-4 text-center">
            <button onClick={() => window.print()} className="px-6 py-2 bg-slate-800 text-white font-bold rounded-lg text-sm shadow-md hover:bg-slate-700">Export Report as PDF</button>
          </div>
        </div>
      )}
    </div>
  );
}

function RefreshIcon(props: any) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
}
