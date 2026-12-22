import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 space-y-8 flex-1">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold font-display">Privacy Policy</h1>
          <p className="text-xs text-slate-500">Effective Date: October 2026 · Version 2.4</p>
        </div>

        <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">1. Information We Collect</h2>
            <p>
              Wellora AI collects personal health details provided voluntarily by the user: name, age, biological gender, vitals (blood pressure, blood glucose, heart rate, weight), medication schedules, and uploaded health records.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">2. How We Use Health Data</h2>
            <p>
              Your data is exclusively utilized to power your personal dashboard, generate early risk assessments, schedule medication alarms, and provide personalized AI health assistant replies. We do not sell or monetize personal health data for advertising.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">3. Granular User Consent & Deletion</h2>
            <p>
              You can download a complete copy of all stored records via the Settings panel or request immediate permanent deletion of your account and all associated records at any time.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">4. Third-Party Integrations</h2>
            <p>
              When you book a diagnostic test or order medications through verified partners (Apollo Pharmacy, Tata 1mg), only necessary delivery and order metadata is transmitted to fulfill your specific service request.
            </p>
          </section>
        </div>
      </div>

      <Footer />
    </div>
  );
}
