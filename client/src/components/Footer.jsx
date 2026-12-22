import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import { Heart, Send, CheckCircle2, Shield, Lock, FileText, Mail, Phone, MapPin, Globe } from 'lucide-react';
import { useNotification } from '../context/NotificationContext';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const { addToast } = useNotification();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    addToast({
      title: 'Subscribed!',
      message: 'Thank you for subscribing to Wellora AI Weekly Health Insights.',
      type: 'success'
    });
  };

  const slogans = [
    "Smarter Health, Happier Tomorrows",
    "Better Habits, Brighter Tomorrows",
    "Healthier Individuals, Happier Families",
    "Healthy People, Stronger Communities",
    "Good Health Creates Greater Possibilities"
  ];

  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Slogans Banner Strip */}
        <div className="mb-14 pb-8 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-primary-400 animate-pulse"></span>
            <span className="text-xs uppercase tracking-wider text-primary-400 font-bold">Wellora Guiding Philosophy:</span>
          </div>
          <p className="text-slogan text-xl sm:text-2xl text-primary-300 italic">
            "{slogans[0]}"
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <Logo size="lg" to="/" />
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              <strong className="text-white">Your Health, Our Priority</strong>. Wellora AI is the next-generation intelligent health companion engineered to track vitals, remind medications, detect early risk anomalies, and empower families together.
            </p>
            <div className="pt-1 text-xs text-primary-400 font-semibold tracking-wider">
              TRACK · REMIND · CARE · TOGETHER
            </div>

            {/* App Store Badges */}
            <div className="pt-3 flex flex-wrap items-center gap-3">
              <a
                href="#download"
                className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 text-xs transition-colors"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.75 1.04-1.8 0.92-2.85-.9.04-2 .6-2.65 1.36-.58.67-1.09 1.74-.95 2.77.99.08 2.05-.53 2.68-1.28z"/>
                </svg>
                <div className="text-left leading-tight">
                  <div className="text-[9px] text-slate-400">Download on the</div>
                  <div className="font-bold text-xs">App Store</div>
                </div>
              </a>

              <a
                href="#download"
                className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 text-xs transition-colors"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.53,12.9 20.18,13.18L17.89,14.5L15.39,12L17.89,9.5L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z"/>
                </svg>
                <div className="text-left leading-tight">
                  <div className="text-[9px] text-slate-400">GET IT ON</div>
                  <div className="font-bold text-xs">Google Play</div>
                </div>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase">Platform</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/#features" className="hover:text-primary-400 transition-colors">Core Features</a></li>
              <li><a href="/#how-it-works" className="hover:text-primary-400 transition-colors">How It Works</a></li>
              <li><a href="/#segments" className="hover:text-primary-400 transition-colors">Customer Segments</a></li>
              <li><a href="/#partners" className="hover:text-primary-400 transition-colors">Hospital & Lab Partners</a></li>
              <li><a href="/#pricing" className="hover:text-primary-400 transition-colors">Pricing & Plans</a></li>
              <li><Link to="/app/dashboard" className="hover:text-primary-400 transition-colors">Live Health Dashboard</Link></li>
            </ul>
          </div>

          {/* Legal & Security */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase">Trust & Legal</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/security" className="hover:text-primary-400 transition-colors flex items-center gap-1.5"><Shield className="w-3.5 h-3.5 text-emerald-400" /> Data Security & Compliance</Link></li>
              <li><Link to="/privacy" className="hover:text-primary-400 transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-primary-400 transition-colors">Terms of Service</Link></li>
              <li><Link to="/about" className="hover:text-primary-400 transition-colors">About Wellora Medical Board</Link></li>
              <li><Link to="/contact" className="hover:text-primary-400 transition-colors">Help Center & Support</Link></li>
              <li><Link to="/admin" className="hover:text-amber-400 transition-colors text-xs text-slate-400">Admin Portal</Link></li>
            </ul>
          </div>

          {/* Newsletter Form */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase">Stay Informed</h4>
            <p className="text-xs text-slate-400">
              Get weekly science-backed wellness protocols and product updates.
            </p>
            {subscribed ? (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs">
                <CheckCircle2 className="w-4 h-4" />
                <span>You're subscribed!</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-400 focus:outline-none focus:border-primary-500"
                  />
                  <button
                    type="submit"
                    className="absolute right-1 top-1 bottom-1 px-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            )}
            <div className="pt-2 text-[11px] text-slate-500 flex items-center gap-1.5">
              <Lock className="w-3 h-3" />
              <span>Zero spam. 256-bit AES encrypted.</span>
            </div>
          </div>
        </div>

        {/* Medical Disclaimer & Copyright */}
        <div className="mt-12 pt-8 border-t border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p className="max-w-2xl text-center md:text-left text-slate-400">
            <strong>Medical Disclaimer:</strong> Wellora AI provides general wellness information and is not a substitute for professional medical advice, diagnosis, or clinical treatment. Always seek the advice of your physician for any medical conditions.
          </p>
          <div className="text-center md:text-right">
            <p>© 2026 Wellora AI Inc. All rights reserved.</p>
            <p className="text-slate-400 mt-0.5">Designed with precision for better health.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
