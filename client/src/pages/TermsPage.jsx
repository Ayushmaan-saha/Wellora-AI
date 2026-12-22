import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 space-y-8 flex-1">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold font-display">Terms of Service</h1>
          <p className="text-xs text-slate-500">Last Revised: October 2026</p>
        </div>

        <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">1. Nature of the Service & Medical Disclaimer</h2>
            <p className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs font-medium">
              Wellora AI provides general health tracking, medication reminders, and wellness guidance. It is not an emergency response provider or diagnostic medical device. Never disregard professional clinical advice or delay seeking care because of something you have read on the platform.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">2. User Accounts & Responsibilities</h2>
            <p>
              You agree to provide accurate health information to ensure algorithmic insights are clinically meaningful. You are responsible for safeguarding your login credentials.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">3. Subscriptions & Payments</h2>
            <p>
              Premium individual and family subscriptions are billed on a recurring monthly or annual basis. You may cancel renewal at any time through the Billing settings without penalty.
            </p>
          </section>
        </div>
      </div>

      <Footer />
    </div>
  );
}
