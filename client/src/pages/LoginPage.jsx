import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import { Mail, Lock, ArrowRight, Sparkles, User, ShieldCheck, Stethoscope, Building2 } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (res.success) {
      if (res.user.role === 'admin') navigate('/admin');
      else navigate('/app/dashboard');
    }
  };

  const handleDemo = async (role) => {
    setLoading(true);
    const res = await demoLogin(role);
    setLoading(false);
    if (res.success) {
      if (role === 'admin') navigate('/admin');
      else navigate('/app/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center items-center p-4 selection:bg-primary-500 selection:text-white">
      <div className="max-w-md w-full space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <Logo size="lg" to="/" />
          </div>
          <h2 className="text-2xl font-bold font-display text-slate-900 dark:text-white">Welcome Back</h2>
          <p className="text-xs text-slate-500">Sign in to access your personal health assistant & family vault.</p>
        </div>

        {/* 1-Click Fast Demo Credentials Box */}
        <div className="p-4 rounded-3xl bg-emerald-50/80 dark:bg-primary-950/40 border border-primary-200 dark:border-primary-800/80 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-primary-800 dark:text-primary-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-primary-500" />
              1-Click Demo Logins
            </span>
            <span className="text-[10px] text-primary-600 dark:text-primary-400 font-semibold">Instant Access</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleDemo('user')}
              className="p-2.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-primary-200 dark:border-slate-700 text-left flex items-center gap-2 shadow-sm transition-all hover:scale-[1.02]"
            >
              <User className="w-4 h-4 text-primary-600 flex-shrink-0" />
              <div className="overflow-hidden">
                <div className="text-xs font-bold text-slate-800 dark:text-white truncate">Rahul (User)</div>
                <div className="text-[10px] text-slate-400">Standard user</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleDemo('admin')}
              className="p-2.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-primary-200 dark:border-slate-700 text-left flex items-center gap-2 shadow-sm transition-all hover:scale-[1.02]"
            >
              <ShieldCheck className="w-4 h-4 text-amber-500 flex-shrink-0" />
              <div className="overflow-hidden">
                <div className="text-xs font-bold text-slate-800 dark:text-white truncate">Admin</div>
                <div className="text-[10px] text-slate-400">KPIs & Financials</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleDemo('doctor')}
              className="p-2.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-primary-200 dark:border-slate-700 text-left flex items-center gap-2 shadow-sm transition-all hover:scale-[1.02]"
            >
              <Stethoscope className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <div className="overflow-hidden">
                <div className="text-xs font-bold text-slate-800 dark:text-white truncate">Dr. Mehta</div>
                <div className="text-[10px] text-slate-400">Cardiologist</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleDemo('org_admin')}
              className="p-2.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-primary-200 dark:border-slate-700 text-left flex items-center gap-2 shadow-sm transition-all hover:scale-[1.02]"
            >
              <Building2 className="w-4 h-4 text-purple-600 flex-shrink-0" />
              <div className="overflow-hidden">
                <div className="text-xs font-bold text-slate-800 dark:text-white truncate">TechCorp HR</div>
                <div className="text-[10px] text-slate-400">Corporate Portal</div>
              </div>
            </button>
          </div>
        </div>

        {/* Standard Email/Password Form */}
        <form onSubmit={handleLogin} className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aditya@wellora.ai"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white font-bold text-xs shadow-md shadow-primary-600/30 transition-all flex items-center justify-center gap-2"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-slate-500">
          Don't have an account yet?{' '}
          <Link to="/signup" className="text-primary-600 dark:text-primary-400 font-bold hover:underline">
            Create Free Account
          </Link>
        </p>
      </div>
    </div>
  );
}
