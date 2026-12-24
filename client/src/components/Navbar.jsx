import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';
import { Sun, Moon, Menu, X, ArrowRight, Sparkles, User, ShieldCheck, Stethoscope, Building2 } from 'lucide-react';

export default function Navbar() {
  const { isDark, toggleTheme } = useTheme();
  const { user, demoLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoDropdownOpen, setDemoDropdownOpen] = useState(false);

  const navLinks = [
    { name: 'Features', href: '/#features' },
    { name: 'How It Works', href: '/#how-it-works' },
    { name: 'Who It Is For', href: '/#segments' },
    { name: 'Partners', href: '/#partners' },
    { name: 'Pricing', href: '/#pricing' },
    { name: 'Community', href: '/#community' },
    { name: 'About', href: '/about' },
    { name: 'Contact', href: '/contact' }
  ];

  const handleDemoClick = async (role) => {
    setDemoDropdownOpen(false);
    setMobileMenuOpen(false);
    const res = await demoLogin(role);
    if (res.success) {
      if (role === 'admin') navigate('/admin');
      else navigate('/app/dashboard');
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white dark:bg-[#1C1B29] border-b border-[#ECEFF4] dark:border-white/10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Logo size="md" />

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="px-3 py-2 text-sm font-medium text-slate-500 dark:text-slate-300 hover:text-[#1C1B29] dark:hover:text-white rounded-2xl hover:bg-[#ECEFF4] dark:hover:bg-white/10 transition-colors"
            >
              {link.name}
            </a>
          ))}
        </nav>

        {/* Right Action Buttons */}
        <div className="hidden sm:flex items-center gap-2.5">
          {/* Dark Mode Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-2xl text-slate-500 hover:text-[#1C1B29] dark:text-slate-300 dark:hover:text-white hover:bg-[#ECEFF4] dark:hover:bg-white/10 transition-colors"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="w-5 h-5 text-amber-300" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* 1-Click Demo Login Dropdown */}
          <div className="relative">
            <button
              onClick={() => setDemoDropdownOpen(!demoDropdownOpen)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-semibold bg-[#E6F4F7] text-[#1C1B29] dark:bg-white/10 dark:text-white hover:bg-[#D8EDF1] transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Demo Logins</span>
            </button>

            {demoDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#1C1B29] rounded-2xl shadow-soft-lg border border-[#ECEFF4] dark:border-white/10 py-2 z-50">
                <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Instant Role Logins
                </div>
                <button
                  onClick={() => handleDemoClick('user')}
                  className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#1C1B29] dark:text-slate-200 hover:bg-[#F6F7FB] dark:hover:bg-white/10 flex items-center gap-2.5"
                >
                  <User className="w-4 h-4 text-[#1C1B29] dark:text-[#E6F4F7]" />
                  <div>
                    <div className="font-semibold">Rahul Sharma (User)</div>
                    <div className="text-[10px] text-slate-500">Full Health Dashboard</div>
                  </div>
                </button>
                <button
                  onClick={() => handleDemoClick('doctor')}
                  className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#1C1B29] dark:text-slate-200 hover:bg-[#F6F7FB] dark:hover:bg-white/10 flex items-center gap-2.5"
                >
                  <Stethoscope className="w-4 h-4 text-[#1C1B29] dark:text-[#E6F4F7]" />
                  <div>
                    <div className="font-semibold">Dr. Ananya Mehta</div>
                    <div className="text-[10px] text-slate-500">Cardiologist View</div>
                  </div>
                </button>
                <button
                  onClick={() => handleDemoClick('org_admin')}
                  className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#1C1B29] dark:text-slate-200 hover:bg-[#F6F7FB] dark:hover:bg-white/10 flex items-center gap-2.5"
                >
                  <Building2 className="w-4 h-4 text-[#1C1B29] dark:text-[#EFE6FF]" />
                  <div>
                    <div className="font-semibold">Corporate HR Admin</div>
                    <div className="text-[10px] text-slate-500">TechCorp Wellness</div>
                  </div>
                </button>
                <button
                  onClick={() => handleDemoClick('admin')}
                  className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#1C1B29] dark:text-slate-200 hover:bg-[#F6F7FB] dark:hover:bg-white/10 flex items-center gap-2.5 border-t border-[#ECEFF4] dark:border-white/10"
                >
                  <ShieldCheck className="w-4 h-4 text-[#1C1B29] dark:text-[#FFF2DE]" />
                  <div>
                    <div className="font-semibold">Platform Administrator</div>
                    <div className="text-[10px] text-slate-500">KPIs & Financials</div>
                  </div>
                </button>
              </div>
            )}
          </div>

          {user ? (
            <Link
              to={user.role === 'admin' ? '/admin' : '/app/dashboard'}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-sm font-semibold bg-[#1C1B29] hover:bg-[#2A293D] text-white transition-colors"
            >
              <span>Go to App</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-2 text-sm font-semibold text-[#1C1B29] dark:text-slate-200 rounded-2xl hover:bg-[#ECEFF4] dark:hover:bg-white/10 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-sm font-semibold bg-[#1C1B29] hover:bg-[#2A293D] text-white transition-colors"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-2xl text-slate-500 hover:bg-[#ECEFF4] dark:hover:bg-white/10"
          >
            {isDark ? <Sun className="w-5 h-5 text-amber-300" /> : <Moon className="w-5 h-5" />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-2xl text-[#1C1B29] dark:text-slate-200 hover:bg-[#ECEFF4] dark:hover:bg-white/10"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-[#ECEFF4] dark:border-white/10 bg-white dark:bg-[#1C1B29] px-4 pt-2 pb-6 space-y-3">
          <div className="flex flex-col space-y-1">
            {navLinks.map(link => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 text-sm font-medium text-[#1C1B29] dark:text-slate-200 hover:bg-[#ECEFF4] dark:hover:bg-white/10 rounded-2xl"
              >
                {link.name}
              </a>
            ))}
          </div>

          <div className="pt-3 border-t border-[#ECEFF4] dark:border-white/10 flex flex-col gap-2">
            <button
              onClick={() => handleDemoClick('user')}
              className="w-full py-2.5 px-4 text-xs font-semibold rounded-2xl bg-[#E6F4F7] dark:bg-white/10 text-[#1C1B29] dark:text-white text-center"
            >
              🚀 Instant Demo Login (User)
            </button>
            <button
              onClick={() => handleDemoClick('admin')}
              className="w-full py-2.5 px-4 text-xs font-semibold rounded-2xl bg-[#FFF2DE] dark:bg-white/10 text-[#1C1B29] dark:text-white text-center"
            >
              🛡️ Instant Demo Login (Admin)
            </button>

            {user ? (
              <Link
                to="/app/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2.5 rounded-2xl text-sm font-semibold bg-[#1C1B29] text-white text-center"
              >
                Open Dashboard
              </Link>
            ) : (
              <div className="grid grid-cols-2 gap-2 mt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 rounded-2xl text-sm font-semibold border border-[#ECEFF4] dark:border-white/10 text-center text-[#1C1B29] dark:text-slate-200"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 rounded-2xl text-sm font-semibold bg-[#1C1B29] text-white text-center"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
