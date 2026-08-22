import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Truck, Lock, Mail, ArrowRight, Shield, User, Navigation, Sparkles, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, quickDemoLogin } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === 'ADMIN') navigate('/admin');
      else if (user.role === 'AGENT') navigate('/agent');
      else navigate('/customer');
    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data?.detail || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (role) => {
    setError('');
    setLoading(true);
    try {
      const user = await quickDemoLogin(role);
      if (user.role === 'ADMIN') navigate('/admin');
      else if (user.role === 'AGENT') navigate('/agent');
      else navigate('/customer');
    } catch (err) {
      console.error('Quick login error:', err);
      setError('Quick login failed. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-md space-y-6">
        
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-500 text-white shadow-xl shadow-brand-500/25 mb-4">
            <Truck className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Sign in to Last-Mile Express</h1>
          <p className="text-xs text-slate-400 mt-1">
            Access your customer shipments, delivery driver queue, or administration dashboard.
          </p>
        </div>

        {/* 1-Click Persona Login Cards for Instant Evaluation */}
        <div className="glass-panel p-4 rounded-2xl border border-slate-800 space-y-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>1-Click Evaluator Demo Logins</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickLogin('admin')}
              className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:border-purple-500/50 hover:bg-purple-950/20 text-center transition group"
            >
              <Shield className="w-4 h-4 text-purple-400 mx-auto group-hover:scale-110 transition" />
              <p className="text-xs font-bold text-slate-200 mt-1">Admin</p>
              <p className="text-[9px] text-slate-400">HQ Control</p>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('agent')}
              className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:border-amber-500/50 hover:bg-amber-950/20 text-center transition group"
            >
              <Navigation className="w-4 h-4 text-amber-400 mx-auto group-hover:scale-110 transition" />
              <p className="text-xs font-bold text-slate-200 mt-1">Agent</p>
              <p className="text-[9px] text-slate-400">GPS & Drops</p>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('customer')}
              className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:border-brand-500/50 hover:bg-brand-950/20 text-center transition group"
            >
              <User className="w-4 h-4 text-brand-400 mx-auto group-hover:scale-110 transition" />
              <p className="text-xs font-bold text-slate-200 mt-1">Customer</p>
              <p className="text-[9px] text-slate-400">Aditi Sharma</p>
            </button>
          </div>
        </div>

        {/* Credentials Form */}
        <div className="glass-card p-6 sm:p-8 rounded-2xl border border-slate-800 shadow-2xl">
          {error && (
            <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-brand-500/25 flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-5 text-center text-xs text-slate-400 pt-4 border-t border-slate-800">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-brand-400 hover:underline">
              Create an account
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
