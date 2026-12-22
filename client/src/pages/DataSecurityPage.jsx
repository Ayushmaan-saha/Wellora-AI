import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ShieldCheck, Lock, Key, FileCheck, Database, RefreshCw } from 'lucide-react';

export default function DataSecurityPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 space-y-12 flex-1">
        <div className="text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 mx-auto flex items-center justify-center font-bold">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-4xl font-extrabold font-display text-slate-900 dark:text-white">
            Data Security & Compliance
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-sm max-w-2xl mx-auto">
            How Wellora AI protects your sensitive health data, prescriptions, vitals, and diagnostic reports with clinical security standards.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <Lock className="w-6 h-6 text-primary-500" />
            <h3 className="font-bold text-base text-slate-900 dark:text-white">End-to-End Encryption</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              All stored records in your Health Vault are encrypted using AES-256 standards. All network communications are secured using TLS 1.3 cryptographic protocols.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <Key className="w-6 h-6 text-secondary-500" />
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Granular Consent Architecture</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              You maintain 100% sovereignty over your data. You can toggle data-sharing permissions for research, doctor reviews, or insurance discounts under Settings anytime.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <FileCheck className="w-6 h-6 text-emerald-500" />
            <h3 className="font-bold text-base text-slate-900 dark:text-white">HIPAA & GDPR Alignment</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Our infrastructure strictly adheres to the Privacy Rule, Security Rule, and international digital health data protection acts.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <Database className="w-6 h-6 text-purple-500" />
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Full Data Portability</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Export all your vitals logs, medications, and appointment records in raw JSON format or formatted PDF Doctor summaries with one single click.
            </p>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 text-white space-y-3 text-xs">
          <div className="font-bold text-primary-400 text-sm">Security Incident & Bug Bounty Disclosure</div>
          <p className="text-slate-300 leading-relaxed">
            Wellora AI works alongside independent medical cybersecurity auditors. If you identify any vulnerability, please report it directly to <strong className="text-white">security@wellora.ai</strong> for immediate review and bounty acknowledgment.
          </p>
        </div>
      </div>

      <Footer />
    </div>
  );
}
