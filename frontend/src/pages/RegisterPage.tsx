import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Anchor, Mail, Lock, User, Ship, Microscope, PlaneTakeoff, ArrowRight, ArrowLeft } from 'lucide-react';
import LanguageSelector from '../components/LanguageSelector';

const RegisterPage = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    confirm_password: '',
    user_type: 'Fisherman'
  });
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRoleSelect = (role: string) => {
    setFormData({ ...formData, user_type: role });
    setStep(2);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (formData.password !== formData.confirm_password) {
      return setError('Passwords do not match');
    }
    
    setLoading(true);
    try {
      await axios.post('http://localhost:8000/api/auth/register', {
        full_name: formData.full_name,
        email: formData.email,
        password: formData.password,
        user_type: formData.user_type
      });
      
      // Navigate to login after successful registration
      navigate('/login');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    { id: 'Fisherman', icon: Ship, title: 'Fisherman', desc: 'Access weather, market prices, and live marine maps.' },
    { id: 'Researcher', icon: Microscope, title: 'Researcher', desc: 'Analyze species, biodiversity, and ocean data.' },
    { id: 'Exporter', icon: PlaneTakeoff, title: 'Exporter', desc: 'Monitor market intelligence and supplier networks.' }
  ];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6 relative overflow-hidden py-12">
      <div className="absolute top-6 right-6 z-50">
        <LanguageSelector />
      </div>
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-secondary/20 blur-[100px] rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[100px] rounded-full" />
      
      <div className="glass-panel w-full max-w-2xl p-8 relative z-10 transition-all duration-500">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20 mb-4 shadow-[0_0_15px_rgba(0,180,216,0.3)]">
            <Anchor className="text-primary w-7 h-7" />
          </div>
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">Create Account</h2>
          <p className="text-muted text-sm mt-2">Join the OCEANIX platform</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-danger/10 border border-danger/30 text-danger rounded-lg text-sm text-center">
            {error}
          </div>
        )}

        {step === 1 ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-xl font-medium text-center mb-6">Select your role</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {roles.map((role) => {
                const Icon = role.icon;
                const isSelected = formData.user_type === role.id;
                return (
                  <div 
                    key={role.id}
                    onClick={() => handleRoleSelect(role.id)}
                    className={`cursor-pointer rounded-xl p-5 border transition-all duration-300 flex flex-col items-center text-center group
                      ${isSelected 
                        ? 'border-primary bg-primary/10 shadow-[0_0_20px_rgba(0,180,216,0.2)] transform scale-105' 
                        : 'border-white/10 bg-surface hover:border-primary/50 hover:bg-surface/80'
                      }`}
                  >
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-4 transition-colors
                      ${isSelected ? 'bg-primary text-background' : 'bg-background text-primary group-hover:bg-primary/20'}`}>
                      <Icon className="w-7 h-7" />
                    </div>
                    <h4 className="text-lg font-bold mb-2">{role.title}</h4>
                    <p className="text-xs text-muted leading-relaxed">{role.desc}</p>
                  </div>
                )
              })}
            </div>
            
            <button
              onClick={() => setStep(2)}
              className="btn-primary w-full py-3 flex justify-center items-center gap-2 group shadow-[0_0_15px_rgba(0,180,216,0.3)] hover:shadow-[0_0_25px_rgba(0,180,216,0.5)] transition-all"
            >
              Continue <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-right-8 duration-500 max-w-md mx-auto">
            <button 
              onClick={() => setStep(1)}
              className="text-muted hover:text-text text-sm flex items-center gap-1 mb-6 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back to roles
            </button>
            
            <div className="flex items-center gap-3 mb-6 p-3 bg-primary/10 border border-primary/20 rounded-lg justify-center">
              <span className="text-sm text-muted">Selected Role:</span>
              <span className="font-bold text-primary flex items-center gap-1">
                {formData.user_type === 'Fisherman' && <Ship className="w-4 h-4"/>}
                {formData.user_type === 'Researcher' && <Microscope className="w-4 h-4"/>}
                {formData.user_type === 'Exporter' && <PlaneTakeoff className="w-4 h-4"/>}
                {formData.user_type}
              </span>
            </div>

            <form onSubmit={handleRegister} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-muted mb-1">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-muted" />
                  </div>
                  <input
                    type="text"
                    name="full_name"
                    required
                    className="w-full bg-surface border border-white/10 rounded-lg pl-10 pr-4 py-3 text-text focus:outline-none focus:border-primary/50 transition-colors"
                    placeholder="John Doe"
                    value={formData.full_name}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-muted mb-1">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-muted" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    required
                    className="w-full bg-surface border border-white/10 rounded-lg pl-10 pr-4 py-3 text-text focus:outline-none focus:border-primary/50 transition-colors"
                    placeholder="john@example.com"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-muted mb-1">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-muted" />
                  </div>
                  <input
                    type="password"
                    name="password"
                    required
                    className="w-full bg-surface border border-white/10 rounded-lg pl-10 pr-4 py-3 text-text focus:outline-none focus:border-primary/50 transition-colors"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-muted mb-1">Confirm Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-muted" />
                  </div>
                  <input
                    type="password"
                    name="confirm_password"
                    required
                    className="w-full bg-surface border border-white/10 rounded-lg pl-10 pr-4 py-3 text-text focus:outline-none focus:border-primary/50 transition-colors"
                    placeholder="••••••••"
                    value={formData.confirm_password}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3 mt-4 flex justify-center items-center font-medium shadow-[0_0_15px_rgba(0,180,216,0.3)] hover:shadow-[0_0_25px_rgba(0,180,216,0.5)] transition-all"
              >
                {loading ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : 'Create Account'}
              </button>
            </form>
          </div>
        )}

        <div className="mt-8 text-center text-sm text-muted">
          Already have an account? <Link to="/login" className="text-primary hover:underline font-medium">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
