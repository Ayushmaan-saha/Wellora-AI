import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import {
  Activity, Pill, HeartPulse, ShieldCheck, Users, Sparkles,
  Bot, AlertTriangle, ArrowRight, CheckCircle2, ChevronRight,
  Flame, Award, Layers, Clock, Smartphone, Download, Star,
  TrendingUp, Lock, HelpCircle, ChevronDown, Check, Zap, Play,
  Stethoscope, Trophy
} from 'lucide-react';

export default function LandingPage() {
  const { demoLogin, user } = useAuth();
  const navigate = useNavigate();
  const [faqOpen, setFaqOpen] = useState(null);
  const [billingCycle, setBillingCycle] = useState('annual'); // 'monthly' | 'annual'

  const handleDemo = async (role = 'user') => {
    const res = await demoLogin(role);
    if (res.success) {
      if (role === 'admin') navigate('/admin');
      else navigate('/app/dashboard');
    }
  };

  const toggleFaq = (idx) => {
    setFaqOpen(faqOpen === idx ? null : idx);
  };

  const customerSegments = [
    {
      title: 'Students & Youth',
      subtitle: 'Mental well-being, mood journal & study Pomodoro timers.',
      icon: '🎓',
      color: 'from-blue-500/20 to-indigo-500/20 border-blue-500/30',
      tag: 'Mental Health & Focus',
      points: ['Stress-relief box breathing prompts', 'Study break & posture reminders', 'Exam mood journal tracking']
    },
    {
      title: 'Working Professionals',
      subtitle: 'Ergonomic screen posture, hydration alarms & stress shield.',
      icon: '💼',
      color: 'from-teal-500/20 to-emerald-500/20 border-teal-500/30',
      tag: 'Burnout Prevention',
      points: ['45-min desk stretch notifications', 'Hydration logs with 1-tap tracking', 'Sleep debt & recovery metrics']
    },
    {
      title: 'Elderly & Senior Citizens',
      subtitle: 'High-contrast large UI, voice alerts & caregiver emergency SOS.',
      icon: '👵',
      color: 'from-amber-500/20 to-orange-500/20 border-amber-500/30',
      tag: 'Caregiver Linked',
      points: ['Missed medicine SMS alerts to family', 'Simple 1-tap checkoff screens', 'Emergency SOS one-click dialing']
    },
    {
      title: 'Chronic Disease Patients',
      subtitle: 'Hypertension, diabetes & cardiac biomarker trend diary.',
      icon: '🩺',
      color: 'from-rose-500/20 to-pink-500/20 border-rose-500/30',
      tag: 'Condition Specific',
      points: ['Blood sugar target zone curves', 'Systolic/Diastolic blood pressure charts', 'Doctor-ready summary PDF export']
    },
    {
      title: 'Fitness Enthusiasts',
      subtitle: 'Workout logging, macro calculator, step challenges & rewards.',
      icon: '⚡',
      color: 'from-purple-500/20 to-fuchsia-500/20 border-purple-500/30',
      tag: 'Performance & Habit',
      points: ['Simulated Smartwatch & Band sync', '10K Steps community leaderboards', 'Redeem points for Cult.fit coupons']
    }
  ];

  const features = [
    {
      icon: Bot,
      title: 'AI Clinical Health Assistant',
      desc: 'Multilingual conversational AI (English & Hindi) aware of your profile, vitals, and medications with emergency triage detection.',
      color: 'text-primary-500 bg-primary-50 dark:bg-primary-950/50'
    },
    {
      icon: AlertTriangle,
      title: 'Early Risk & Symptom Engine',
      desc: 'Color-coded risk analysis (Low, Medium, High) flagging subtle biomarker fluctuations before they develop into acute conditions.',
      color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/50'
    },
    {
      icon: Pill,
      title: 'Medicine Vault & Pharmacy Store',
      desc: 'Timed reminders, adherence tracking, auto refill warnings, and 45-min home medicine delivery from Apollo & 1mg.',
      color: 'text-secondary-500 bg-secondary-50 dark:bg-secondary-950/50'
    },
    {
      icon: Users,
      title: 'Family Multi-Profile Hub',
      desc: 'Manage elderly parents, spouse, and children from a single login with caregiver missed-dose alerts.',
      color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/50'
    },
    {
      icon: Stethoscope,
      title: 'Doctor Consultations & Telehealth',
      desc: 'Book verified specialist appointments with simulated video consultation room, digital notes, and doctor articles.',
      color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/50'
    },
    {
      icon: Trophy,
      title: 'Gamification & Partner Rewards',
      desc: 'Earn points for healthy streaks and redeem discounts for pharmacies, fitness passes, smartwatches, and insurance rebates.',
      color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/50'
    }
  ];

  const partners = [
    { name: 'Apollo Pharmacy', category: 'Pharmacy Express', discount: '20% Off', logo: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=100' },
    { name: 'Max Super Specialty', category: 'Hospital Network', discount: 'Top Specialists', logo: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=100' },
    { name: 'Care Health Insurance', category: 'Insurance Partner', discount: 'Up to 20% Rebate', logo: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=100' },
    { name: 'Tata 1mg', category: 'Diagnostics & Labs', discount: 'Free Home Pickup', logo: 'https://images.unsplash.com/photo-1586015555751-63c209930f30?w=100' },
    { name: 'Noise Wearables', category: 'Smart Health Band', discount: '30% Off Device', logo: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=100' },
    { name: 'Cult.fit', category: 'Fitness & Yoga', discount: '1 Mo. Free Pass', logo: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=100' }
  ];

  const faqs = [
    {
      q: 'How does Wellora AI protect my personal medical records?',
      a: 'Wellora AI employs bank-grade 256-bit AES encryption at rest and TLS 1.3 in transit. Your health records are completely private, stored in a secure digital vault, and never shared or sold to third parties without your explicit granular consent.'
    },
    {
      q: 'Can I manage my elderly parents and children with one account?',
      a: 'Yes! Wellora AI features Family Health Management. You can create separate profiles for your parents, children, and spouse, each with their own medicine schedules, vitals logs, and diagnostic lab reports. If an elderly parent misses a scheduled dose, you receive an instant caregiver alert.'
    },
    {
      q: 'How does the AI Assistant provide personalized medical insights?',
      a: 'When you chat with Wellora AI, the assistant securely accesses your uploaded vitals, active prescriptions, and logged symptoms to provide tailored wellness guidance. In cases of acute discomfort or critical keywords, Wellora automatically escalates to emergency SOS protocols.'
    },
    {
      q: 'How does the medicine reminder and pharmacy ordering work?',
      a: 'You can input your medicine timings and stock quantity. Wellora will trigger browser and in-app sound notifications when it is time for your dose. When stock drops below your threshold (e.g. 5 days remaining), you can re-order with 1-click home delivery from Apollo Pharmacy or Tata 1mg.'
    },
    {
      q: 'What is the Government Health Schemes portal?',
      a: 'Wellora provides a free informational hub and eligibility questionnaire for major national initiatives like Ayushman Bharat (PM-JAY) and National Health Mission (NHM), helping families identify if they qualify for ₹5 Lakhs free hospitalization.'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col selection:bg-primary-500 selection:text-white">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-32">
        {/* Subtle Background Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-primary-400/20 via-secondary-400/20 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto space-y-6">
            {/* Tagline Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 dark:bg-primary-950/60 border border-primary-200 dark:border-primary-800/80 text-primary-700 dark:text-primary-300 text-xs font-bold tracking-wide shadow-sm animate-in fade-in slide-in-from-top-4">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Your Health, Our Priority</span>
              <span className="text-primary-300 dark:text-primary-600">·</span>
              <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">TRACK · REMIND · CARE · TOGETHER</span>
            </div>

            {/* Main Headline with Slogan */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold font-display tracking-tight text-slate-900 dark:text-white leading-[1.1]">
              Smarter Health, <br />
              <span className="bg-gradient-to-r from-primary-600 via-primary-500 to-secondary-500 bg-clip-text text-transparent">
                Happier Tomorrows.
              </span>
            </h1>

            {/* Slogan handwritten note */}
            <p className="text-slogan text-2xl sm:text-3xl text-primary-600 dark:text-primary-400">
              "Better Habits, Brighter Tomorrows · Healthier Individuals, Happier Families"
            </p>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
              The all-in-one AI health companion that tracks vitals, alerts medication schedules, detects early risk anomalies, and connects your family with top doctors, pharmacies, and diagnostic labs.
            </p>

            {/* Call to action buttons */}
            <div className="pt-4 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              <Link
                to="/signup"
                className="px-8 py-4 rounded-2xl bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white font-bold text-base shadow-xl shadow-primary-500/25 transition-all hover:scale-105 flex items-center gap-2"
              >
                <span>Get Started Free</span>
                <ArrowRight className="w-5 h-5" />
              </Link>

              <button
                onClick={() => handleDemo('user')}
                className="px-8 py-4 rounded-2xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-white font-bold text-base border border-slate-300 dark:border-slate-700 shadow-md transition-all hover:scale-105 flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-current text-primary-600" />
                <span>Try Live App Demo</span>
              </button>
            </div>

            <div className="pt-2 flex items-center justify-center gap-6 text-xs text-slate-500">
              <div className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> No credit card required</div>
              <div className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-primary-500" /> 256-bit HIPAA compliant</div>
              <div className="flex items-center gap-1.5"><Sparkles className="w-4 h-4 text-amber-500" /> Free forever tier</div>
            </div>
          </div>

          {/* Interactive Animated Dashboard Mockup Preview */}
          <div className="mt-14 relative max-w-5xl mx-auto">
            <div className="p-3 sm:p-5 rounded-3xl bg-gradient-to-b from-slate-200/80 to-slate-300/40 dark:from-slate-800 dark:to-slate-900/60 shadow-2xl border border-slate-200 dark:border-slate-800 backdrop-blur-xl">
              <div className="rounded-2xl bg-white dark:bg-slate-950 p-4 sm:p-6 shadow-inner space-y-6 overflow-hidden">
                {/* Mockup Top Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-950/80 text-primary-600 flex items-center justify-center font-bold">
                      RS
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">Good Morning, Rahul Sharma</h4>
                      <p className="text-xs text-slate-500">Health Score: <strong className="text-emerald-500">86/100 (Optimal)</strong> · Active Mode: Standard</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 text-xs font-bold border border-amber-200 dark:border-amber-800">
                      🔥 7-Day Streak (+480 Pts)
                    </span>
                    <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 text-xs font-bold border border-emerald-200 dark:border-emerald-800">
                      ● Wearable Synced
                    </span>
                  </div>
                </div>

                {/* Mockup Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {/* Card 1: Steps */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/60 dark:border-slate-800">
                    <div className="text-xs text-slate-500 font-semibold">Daily Steps</div>
                    <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">9,850 <span className="text-xs font-normal text-slate-400">/ 10k</span></div>
                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full mt-2 overflow-hidden">
                      <div className="bg-primary-500 h-full rounded-full w-[98.5%]"></div>
                    </div>
                  </div>

                  {/* Card 2: Blood Pressure */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/60 dark:border-slate-800">
                    <div className="text-xs text-slate-500 font-semibold">Blood Pressure</div>
                    <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">120/78 <span className="text-xs font-normal text-slate-400">mmHg</span></div>
                    <div className="text-[11px] text-emerald-600 font-semibold mt-1">✓ Normal & Stabilized</div>
                  </div>

                  {/* Card 3: Today's Meds */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/60 dark:border-slate-800">
                    <div className="text-xs text-slate-500 font-semibold">Today's Medicines</div>
                    <div className="text-2xl font-black text-primary-600 mt-1">2 / 2 Taken</div>
                    <div className="text-[11px] text-slate-500 mt-1">Next: Telmisartan (8:30 AM)</div>
                  </div>

                  {/* Card 4: AI Early Risk */}
                  <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60">
                    <div className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">AI Risk Screening</div>
                    <div className="text-2xl font-black text-emerald-600 mt-1">Low Risk</div>
                    <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1">All vitals in healthy range</div>
                  </div>
                </div>

                {/* Mockup AI Chat Callout */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-primary-600 to-secondary-600 text-white flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white">
                      <Bot className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="font-bold text-sm">Wellora AI Health Assistant</div>
                      <p className="text-xs opacity-90">"Your morning systolic BP improved by 6% after 7 days of 10k brisk walks!"</p>
                    </div>
                  </div>
                  <Link
                    to="/app/ai-assistant"
                    className="px-4 py-2 bg-white text-primary-700 hover:bg-slate-100 rounded-xl font-bold text-xs shadow-md transition-colors"
                  >
                    Open AI Chat
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VALUE PROPOSITIONS & CORE FEATURES GRID */}
      <section id="features" className="py-20 bg-white dark:bg-slate-900/40 border-y border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-xs uppercase font-bold tracking-widest text-primary-600 dark:text-primary-400">
              Comprehensive Health Platform
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900 dark:text-white">
              Everything You Need For Lifelong Wellness
            </h3>
            <p className="text-slate-600 dark:text-slate-300 text-base">
              Built with evidence-based medicine protocols and cutting-edge artificial intelligence to protect individuals and families.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div
                  key={idx}
                  className="p-7 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-primary-400 transition-all hover:-translate-y-1 space-y-4"
                >
                  <div className={`w-12 h-12 rounded-2xl ${feat.color} flex items-center justify-center`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white">{feat.title}</h4>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHO IS IT FOR - CUSTOMER SEGMENTS */}
      <section id="segments" className="py-20 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-xs uppercase font-bold tracking-widest text-secondary-600 dark:text-secondary-400">
              Personalized Experience For Every Lifestyle
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900 dark:text-white">
              Who Is Wellora AI Designed For?
            </h3>
            <p className="text-slogan text-2xl text-primary-600 dark:text-primary-400">
              "Healthy People, Stronger Communities · Good Health Creates Greater Possibilities"
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {customerSegments.map((seg, idx) => (
              <div
                key={idx}
                className={`p-6 rounded-3xl bg-white dark:bg-slate-900 border ${seg.color} shadow-sm space-y-4 flex flex-col justify-between`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-3xl">{seg.icon}</span>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {seg.tag}
                    </span>
                  </div>
                  <h4 className="text-xl font-bold text-slate-900 dark:text-white">{seg.title}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{seg.subtitle}</p>
                </div>

                <ul className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                  {seg.points.map((p, pIdx) => (
                    <li key={pIdx} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS (4 STEPS) */}
      <section id="how-it-works" className="py-20 bg-white dark:bg-slate-900/50 border-y border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-xs uppercase font-bold tracking-widest text-primary-600 dark:text-primary-400">
              Simple 4-Step Journey
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900 dark:text-white">
              How Wellora AI Works
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { step: '01', title: 'Onboard & Sync Vitals', desc: 'Create your profile in 60 seconds or sync your smartwatch data instantly.' },
              { step: '02', title: 'AI Risk Analysis', desc: 'Our clinical engine assesses BP, glucose, sleep, and lifestyle anomalies.' },
              { step: '03', title: 'Smart Timed Alerts', desc: 'Receive precision medication and hydration reminders so you never miss a dose.' },
              { step: '04', title: 'Earn & Thrive Together', desc: 'Earn reward points for healthy streaks and manage all your family members.' }
            ].map((st, idx) => (
              <div key={idx} className="relative p-6 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-3">
                <div className="text-4xl font-black text-primary-600/30 dark:text-primary-400/20 font-display">
                  {st.step}
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">{st.title}</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{st.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* KEY PARTNERS SECTION */}
      <section id="partners" className="py-20 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-xs uppercase font-bold tracking-widest text-secondary-600 dark:text-secondary-400">
              Trusted Ecosystem
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900 dark:text-white">
              Key Partnerships & Verified Networks
            </h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              Integrated with premier pharmacies, diagnostic laboratories, hospital chains, and health insurers.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {partners.map((partner, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm text-center space-y-2 hover:border-primary-400 transition-colors"
              >
                <img src={partner.logo} alt={partner.name} className="w-12 h-12 mx-auto rounded-xl object-cover" />
                <div className="font-bold text-xs text-slate-900 dark:text-white">{partner.name}</div>
                <div className="text-[10px] text-slate-500">{partner.category}</div>
                <div className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 py-0.5 rounded-full">
                  {partner.discount}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING & REVENUE STREAMS */}
      <section id="pricing" className="py-20 bg-white dark:bg-slate-900/50 border-y border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
            <h2 className="text-xs uppercase font-bold tracking-widest text-primary-600 dark:text-primary-400">
              Transparent Plans
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900 dark:text-white">
              Choose the Right Plan For Your Health
            </h3>
            <p className="text-slate-600 dark:text-slate-300 text-sm">
              From free lifelong tracking to full-spectrum family care and corporate wellness.
            </p>

            {/* Monthly / Annual Toggle */}
            <div className="inline-flex items-center gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  billingCycle === 'monthly' ? 'bg-white dark:bg-slate-900 shadow text-slate-900 dark:text-white' : 'text-slate-500'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingCycle('annual')}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  billingCycle === 'annual' ? 'bg-primary-600 text-white shadow' : 'text-slate-500'
                }`}
              >
                <span>Annual</span>
                <span className="px-1.5 py-0.5 rounded-md bg-emerald-400 text-slate-900 text-[10px] font-black">Save 25%</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Freemium */}
            <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="text-xs font-bold uppercase text-slate-500">Freemium</div>
                <h4 className="text-2xl font-bold text-slate-900 dark:text-white">Free Forever</h4>
                <div className="text-3xl font-black text-slate-900 dark:text-white">₹0 <span className="text-xs font-normal text-slate-400">/ forever</span></div>
                <p className="text-xs text-slate-500">Essential vitals tracking and basic medicine reminders for individuals.</p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Vitals tracking (Weight, BP, Steps)</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Basic medicine reminders</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> 5 AI Assistant queries / day</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Standard Health Vault (10 records)</li>
                </ul>
              </div>
              <Link to="/signup" className="w-full py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-center font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                Get Started Free
              </Link>
            </div>

            {/* Individual Pro */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border-2 border-primary-500 shadow-xl relative flex flex-col justify-between space-y-6">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-primary-600 text-white text-[10px] font-black uppercase tracking-wider">
                Most Popular
              </div>
              <div className="space-y-4">
                <div className="text-xs font-bold uppercase text-primary-600">Individual Pro</div>
                <h4 className="text-2xl font-bold text-slate-900 dark:text-white">Smart Care</h4>
                <div className="text-3xl font-black text-slate-900 dark:text-white">
                  {billingCycle === 'annual' ? '₹299' : '₹399'} <span className="text-xs font-normal text-slate-400">/ month</span>
                </div>
                <p className="text-xs text-slate-500">Uncapped AI health assistance, wearable sync & early risk detection.</p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Unlimited AI Health Assistant</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Live Smartwatch & Band sync</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Early Risk Anomaly alerts</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Unlimited Records Vault + PDF Report</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> 20% Pharmacy Discounts</li>
                </ul>
              </div>
              <Link to="/signup" className="w-full py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-center font-bold text-xs shadow-md shadow-primary-600/30 transition-all hover:scale-105">
                Upgrade to Pro
              </Link>
            </div>

            {/* Family Care */}
            <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="text-xs font-bold uppercase text-purple-600">Family Care</div>
                <h4 className="text-2xl font-bold text-slate-900 dark:text-white">Family Shield</h4>
                <div className="text-3xl font-black text-slate-900 dark:text-white">
                  {billingCycle === 'annual' ? '₹599' : '₹799'} <span className="text-xs font-normal text-slate-400">/ month</span>
                </div>
                <p className="text-xs text-slate-500">Up to 6 family members with caregiver missed-dose alerts and shared vault.</p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Up to 6 Family Profiles</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Elderly Caregiver SOS Alerts</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Free Annual Diagnostic Checkup</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Insurance Wellness Rebate (Up to 20%)</li>
                </ul>
              </div>
              <Link to="/signup" className="w-full py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-center font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                Choose Family Plan
              </Link>
            </div>

            {/* Corporate Wellness */}
            <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="text-xs font-bold uppercase text-blue-600">Corporate & Campus</div>
                <h4 className="text-2xl font-bold text-slate-900 dark:text-white">Enterprise</h4>
                <div className="text-3xl font-black text-slate-900 dark:text-white">Custom <span className="text-xs font-normal text-slate-400">/ seat</span></div>
                <p className="text-xs text-slate-500">For companies & universities running employee wellness challenges.</p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> HR Admin Analytics Portal</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Organization Step Challenges</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Anonymized Health Index Insights</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Dedicated Account Physician</li>
                </ul>
              </div>
              <Link to="/contact" className="w-full py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-center font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                Contact Sales
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS CAROUSEL */}
      <section className="py-20 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-xs uppercase font-bold tracking-widest text-primary-600 dark:text-primary-400">
              Real User Stories
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900 dark:text-white">
              Endorsed by Patients & Physicians
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 italic leading-relaxed">
                "Wellora AI caught a subtle evening systolic BP elevation weeks before my doctor appointment. The lifestyle recommendations and salt reduction guidance brought my BP back to 120/78 without increasing dosage!"
              </p>
              <div className="flex items-center gap-3 pt-2">
                <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100" alt="Rahul Sharma" className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <div className="font-bold text-xs text-slate-900 dark:text-white">Rahul Sharma</div>
                  <div className="text-[11px] text-slate-500">Software Architect, Bengaluru</div>
                </div>
              </div>
            </div>

            <div className="p-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 italic leading-relaxed">
                "As a cardiologist, I recommend Wellora AI to all my hypertensive and diabetic patients. The health summary PDF reports they bring to consultations save 15 minutes of discovery and give objective 30-day trends."
              </p>
              <div className="flex items-center gap-3 pt-2">
                <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=100" alt="Dr. Ananya Mehta" className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <div className="font-bold text-xs text-slate-900 dark:text-white">Dr. Ananya Mehta</div>
                  <div className="text-[11px] text-slate-500">Senior Consultant Cardiologist, Max Hospital</div>
                </div>
              </div>
            </div>

            <div className="p-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 italic leading-relaxed">
                "Managing my 68-year-old father's diabetes remotely used to give me anxiety. With Wellora's Elderly Care Mode, I get an immediate ping when he takes his morning Glycomet. His HbA1c is now stable at 6.8%!"
              </p>
              <div className="flex items-center gap-3 pt-2">
                <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100" alt="Kavita Verma" className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <div className="font-bold text-xs text-slate-900 dark:text-white">Kavita Verma</div>
                  <div className="text-[11px] text-slate-500">Product Manager, Mumbai</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ ACCORDION */}
      <section className="py-20 bg-white dark:bg-slate-900/50 border-t border-slate-200/80 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-14">
            <h2 className="text-xs uppercase font-bold tracking-widest text-primary-600 dark:text-primary-400">
              Got Questions?
            </h2>
            <h3 className="text-3xl font-extrabold font-display text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h3>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full text-left p-5 flex items-center justify-between gap-4 font-bold text-sm text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800/60"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${faqOpen === idx ? 'rotate-180 text-primary-500' : ''}`} />
                </button>
                {faqOpen === idx && (
                  <div className="p-5 pt-0 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed bg-slate-50/50 dark:bg-slate-900/50">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
