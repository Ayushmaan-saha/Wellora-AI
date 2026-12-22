import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ShieldCheck, Award, Heart, Stethoscope, Users, Sparkles } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 space-y-16 flex-1">
        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-primary-950/60 border border-primary-200 dark:border-primary-800 text-primary-700 dark:text-primary-300 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Our Mission & Clinical Vision</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold font-display text-slate-900 dark:text-white">
            About Wellora AI
          </h1>
          <p className="text-slogan text-2xl text-primary-600 dark:text-primary-400">
            "Smarter Health, Happier Tomorrows · Good Health Creates Greater Possibilities"
          </p>
          <p className="text-slate-600 dark:text-slate-300 text-base leading-relaxed">
            Wellora AI was founded on a simple yet transformative conviction: healthcare shouldn't just be reactive sick-care. By uniting proactive artificial intelligence, real-time biomarker tracking, and family connectivity, we empower people to take charge of their health journey before symptoms become crises.
          </p>
        </div>

        {/* Guiding Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center font-bold">
              <Heart className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Patient-First Ethics</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              We never monetize user medical records or sell health data. Our AI algorithms are governed strictly by evidence-based medicine and clinical transparency.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-950 text-blue-600 flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Family Centered Care</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Health outcomes thrive when families support one another. From elderly parents to newborns, our platform bridges generations with smart caregiver alerts.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-600 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Bank-Grade Privacy</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Every prescription, scan, and vital is encrypted with AES-256 standards, aligning with international HIPAA and GDPR compliance directives.
            </p>
          </div>
        </div>

        {/* Medical Advisory Board */}
        <div className="space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-display">Medical Advisory Board</h2>
            <p className="text-xs text-slate-500">Board-certified clinicians guiding Wellora's AI medical accuracy protocols.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { name: 'Dr. Ananya Mehta', role: 'Head of Clinical Cardiology', org: 'MD Cardiology, FACC', img: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200' },
              { name: 'Dr. Vikram Sethi', role: 'Director of Preventive Medicine', org: 'MD, DNB (Internal Medicine)', img: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=200' },
              { name: 'Dr. Neha Kapoor', role: 'Chief of Mental Well-Being', org: 'MD Psychiatry', img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200' }
            ].map((doc, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
                <img src={doc.img} alt={doc.name} className="w-20 h-20 rounded-2xl mx-auto object-cover shadow" />
                <div>
                  <div className="font-bold text-sm text-slate-900 dark:text-white">{doc.name}</div>
                  <div className="text-xs text-primary-600 font-semibold">{doc.role}</div>
                  <div className="text-[11px] text-slate-400">{doc.org}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
